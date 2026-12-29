import { redirect } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase/server";
import { PortalClient } from "@/components/portal/PortalClient";
import {
  Announcement,
  MatchRecord,
  Profile,
  Tournament,
  UidChangeRequest,
} from "@/lib/club-engine";

export const dynamic = "force-dynamic";

export default async function AppPortalPage() {
  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/");

  const [
    { data: profiles },
    { data: matches },
    { data: announcements },
    { data: tournaments },
    { data: uidRequests },
  ] = await Promise.all([
    supabase.from("profiles").select("*").order("player_name"),
    supabase.from("matches").select("*").order("played_at", { ascending: false }),
    supabase.from("announcements").select("*").order("created_at", { ascending: false }).limit(5),
    supabase.from("tournaments").select("*").order("created_at", { ascending: false }),
    supabase
      .from("uid_change_requests")
      .select("*")
      .eq("player_id", user.id)
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const currentUser = (profiles ?? []).find((p) => p.id === user.id) as Profile | undefined;
  if (!currentUser) redirect("/");

  return (
    <PortalClient
      currentUser={currentUser}
      profiles={(profiles ?? []) as Profile[]}
      matches={(matches ?? []) as MatchRecord[]}
      announcements={(announcements ?? []) as Announcement[]}
      tournaments={(tournaments ?? []) as Tournament[]}
      myUidRequests={(uidRequests ?? []) as UidChangeRequest[]}
    />
  );
}
