import { redirect } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase/server";
import { AdminClient } from "@/components/admin/AdminClient";
import { MatchRecord, Profile, Tournament, UidChangeRequest } from "@/lib/club-engine";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/");

  const { data: me } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (me?.role !== "admin") redirect("/app");

  const [{ data: profiles }, { data: matches }, { data: uidReqs }, { data: tournaments }, { data: logs }] =
    await Promise.all([
      supabase.from("profiles").select("*").order("player_name"),
      supabase.from("matches").select("*").order("created_at", { ascending: false }),
      supabase.from("uid_change_requests").select("*").order("created_at", { ascending: false }),
      supabase.from("tournaments").select("*").order("created_at", { ascending: false }),
      supabase.from("audit_logs").select("*").order("created_at", { ascending: false }).limit(25),
    ]);

  return (
    <AdminClient
      profiles={(profiles ?? []) as Profile[]}
      matches={(matches ?? []) as MatchRecord[]}
      uidRequests={(uidReqs ?? []) as UidChangeRequest[]}
      tournaments={(tournaments ?? []) as Tournament[]}
      auditLogs={logs ?? []}
    />
  );
}
