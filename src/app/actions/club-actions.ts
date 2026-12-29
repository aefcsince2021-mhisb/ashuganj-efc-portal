"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabase } from "@/lib/supabase/server";
import {
  submitMatchSchema,
  updateProfileSchema,
  uidChangeRequestSchema,
  announcementSchema,
  tournamentSchema,
} from "@/lib/security/club-validation";
import { checkRateLimit } from "@/lib/security/rate-limit";

async function requireUser() {
  const supabase = await createServerSupabase();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) throw new Error("Unauthorized");
  return { supabase, user };
}

async function requireAdmin() {
  const { supabase, user } = await requireUser();
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  if (profile?.role !== "admin") throw new Error("Forbidden");
  return { supabase, user };
}

export async function submitMatchAction(raw: unknown) {
  try {
    const { supabase, user } = await requireUser();
    if (!checkRateLimit(`submit_match:${user.id}`, 10, 60_000)) {
      return { ok: false, error: "Too many submissions. Please wait a minute." };
    }

    const parsed = submitMatchSchema.safeParse(raw);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid match data" };
    }

    const { opponent_id, my_goals, opponent_goals, competition, tournament_id } = parsed.data;
    if (opponent_id === user.id) {
      return { ok: false, error: "You cannot submit a match against yourself." };
    }

    const nowIso = new Date().toISOString();

    const { error } = await supabase.from("matches").insert({
      home_player_id: user.id,
      away_player_id: opponent_id,
      home_goals: my_goals,
      away_goals: opponent_goals,
      competition,
      tournament_id: tournament_id || null,
      submitted_by: user.id,
      played_at: nowIso,
      status: "pending",
    });

    if (error) {
      if (error.message.includes("Maximum 5 matches")) {
        return { ok: false, error: "Limit reached: Max 5 matches allowed between two players!" };
      }
      return { ok: false, error: "Could not submit match." };
    }

    revalidatePath("/app");
    revalidatePath("/admin");
    return { ok: true, message: "Match submitted! Waiting for Admin approval.", playedAt: nowIso };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Failed" };
  }
}

export async function updateOwnProfileAction(raw: unknown) {
  try {
    const { supabase, user } = await requireUser();
    const parsed = updateProfileSchema.safeParse(raw);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid profile data" };
    }

    const { error } = await supabase
      .from("profiles")
      .update({
        player_name: parsed.data.player_name,
        device_name: parsed.data.device_name,
      })
      .eq("id", user.id);

    if (error) return { ok: false, error: "Could not update profile." };
    revalidatePath("/app");
    return { ok: true, message: "Profile updated!" };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Failed" };
  }
}

export async function requestUidChangeAction(raw: unknown) {
  try {
    const { supabase, user } = await requireUser();
    if (!checkRateLimit(`uid_req:${user.id}`, 3, 300_000)) {
      return { ok: false, error: "Please wait before sending another UID request." };
    }

    const parsed = uidChangeRequestSchema.safeParse(raw);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid UID" };
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("efootball_user_id")
      .eq("id", user.id)
      .single();

    if (!profile) return { ok: false, error: "Profile not found" };

    const { error } = await supabase.from("uid_change_requests").insert({
      player_id: user.id,
      current_uid: profile.efootball_user_id,
      requested_uid: parsed.data.requested_uid,
      reason: parsed.data.reason,
      status: "pending",
    });

    if (error) return { ok: false, error: "Could not submit UID change request." };
    revalidatePath("/app");
    revalidatePath("/admin");
    return { ok: true, message: "UID change request sent to Admin for approval!" };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Failed" };
  }
}

export async function adminModerateMatchAction(
  matchId: string,
  decision: "approved" | "rejected" | "delete"
) {
  try {
    const { supabase, user } = await requireAdmin();

    if (decision === "delete") {
      const { error } = await supabase.from("matches").delete().eq("id", matchId);
      if (error) return { ok: false, error: "Failed to delete match." };
    } else {
      const { error } = await supabase
        .from("matches")
        .update({ status: decision, approved_by: user.id })
        .eq("id", matchId);
      if (error) return { ok: false, error: "Failed to update match status." };
    }

    await supabase.from("audit_logs").insert({
      actor_id: user.id,
      action: `MATCH_${decision.toUpperCase()}`,
      target_table: "matches",
      target_id: matchId,
      details: { decision },
    });

    revalidatePath("/app");
    revalidatePath("/admin");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Admin action failed" };
  }
}

export async function adminModerateUidAction(
  requestId: string,
  decision: "approved" | "rejected"
) {
  try {
    const { supabase, user } = await requireAdmin();

    const { data: reqRow } = await supabase
      .from("uid_change_requests")
      .select("*")
      .eq("id", requestId)
      .single();

    if (!reqRow) return { ok: false, error: "Request not found" };

    if (decision === "approved") {
      const { error: profErr } = await supabase
        .from("profiles")
        .update({ efootball_user_id: reqRow.requested_uid })
        .eq("id", reqRow.player_id);

      if (profErr) {
        return { ok: false, error: "UID already in use by another player." };
      }
    }

    await supabase
      .from("uid_change_requests")
      .update({ status: decision, reviewed_by: user.id })
      .eq("id", requestId);

    await supabase.from("audit_logs").insert({
      actor_id: user.id,
      action: `UID_CHANGE_${decision.toUpperCase()}`,
      target_table: "uid_change_requests",
      target_id: requestId,
      details: { player_id: reqRow.player_id, requested_uid: reqRow.requested_uid },
    });

    revalidatePath("/app");
    revalidatePath("/admin");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Failed" };
  }
}

export async function adminCreateAnnouncementAction(raw: unknown) {
  try {
    const { supabase, user } = await requireAdmin();
    const parsed = announcementSchema.safeParse(raw);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid announcement" };
    }

    const { error } = await supabase.from("announcements").insert({
      ...parsed.data,
      created_by: user.id,
      is_pinned: true,
    });
    if (error) return { ok: false, error: "Failed to publish announcement." };

    await supabase.from("audit_logs").insert({
      actor_id: user.id,
      action: "CREATE_ANNOUNCEMENT",
      target_table: "announcements",
      details: { title: parsed.data.title },
    });

    revalidatePath("/app");
    revalidatePath("/admin");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Failed" };
  }
}

export async function adminCreateTournamentAction(raw: unknown) {
  try {
    const { supabase, user } = await requireAdmin();
    const parsed = tournamentSchema.safeParse(raw);
    if (!parsed.success) {
      return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid tournament" };
    }

    const { error } = await supabase.from("tournaments").insert({
      ...parsed.data,
      status: "live",
      created_by: user.id,
    });
    if (error) return { ok: false, error: "Failed to create tournament." };

    await supabase.from("audit_logs").insert({
      actor_id: user.id,
      action: "CREATE_TOURNAMENT",
      target_table: "tournaments",
      details: { name: parsed.data.name, format: parsed.data.format },
    });

    revalidatePath("/app");
    revalidatePath("/admin");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Failed" };
  }
}

export async function adminUpdateTournamentStatusAction(
  tournamentId: string,
  status: "upcoming" | "live" | "completed"
) {
  try {
    const { supabase, user } = await requireAdmin();
    const { error } = await supabase
      .from("tournaments")
      .update({ status })
      .eq("id", tournamentId);
    if (error) return { ok: false, error: "Failed to update tournament status." };

    await supabase.from("audit_logs").insert({
      actor_id: user.id,
      action: `TOURNAMENT_${status.toUpperCase()}`,
      target_table: "tournaments",
      target_id: tournamentId,
      details: { status },
    });

    revalidatePath("/app");
    revalidatePath("/admin");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Failed" };
  }
}
