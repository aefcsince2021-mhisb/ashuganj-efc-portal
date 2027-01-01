import { redirect } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase/server";
import { AdminClient } from "@/components/admin/AdminClient";
import { SquadRemovePanel } from "@/components/admin/SquadRemovePanel";
import { MatchRecord, Profile, Tournament, UidChangeRequest } from "@/lib/club-engine";

export const dynamic = "force-dynamic";
export const preferredRegion = "sin1";

export default async function AdminPage() {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/");

  const [
    { data: profiles },
    { data: matches },
    { data: uidReqs },
    { data: tournaments },
    { data: logs },
  ] = await Promise.all([
    supabase.from("profiles").select("*").order("player_name"),
    supabase.from("matches").select("*").order("created_at", { ascending: false }).limit(100),
    supabase.from("uid_change_requests").select("*").order("created_at", { ascending: false }).limit(50),
    supabase.from("tournaments").select("*").order("created_at", { ascending: false }).limit(50),
    supabase.from("audit_logs").select("id, action, target_table, created_at").order("created_at", { ascending: false }).limit(25),
  ]);

  const allProfiles = (profiles ?? []) as Profile[];
  const me = allProfiles.find((p) => p.id === user.id);
  if (me?.role !== "admin") redirect("/app");

  return (
    <>
      <AdminClient
        profiles={allProfiles}
        matches={(matches ?? []) as MatchRecord[]}
        uidRequests={(uidReqs ?? []) as UidChangeRequest[]}
        tournaments={(tournaments ?? []) as Tournament[]}
        auditLogs={logs ?? []}
      />
      <SquadRemovePanel profiles={allProfiles} />
    </>
  );
}
