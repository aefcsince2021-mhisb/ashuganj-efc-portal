"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home,
  Trophy,
  Plus,
  Swords,
  User,
  Shield,
  Flame,
  Megaphone,
  Sparkles,
  LogOut,
  KeyRound,
  Camera,
  Loader2,
  Crown,
  ArrowLeftRight,
  ShieldCheck,
  Search,
  BarChart3,
  BookOpen,
  Info,
  Calendar,
  TrendingUp,
  TrendingDown,
  Radio,
  Menu,
  X,
} from "lucide-react";
import {
  Announcement,
  MatchRecord,
  PlayerStory,
  Profile,
  StandingRow,
  Tournament,
  UidChangeRequest,
  computeBengaliLiveNews,
  computeStandings,
  computeStories,
  countPairMatches,
  formatMatchDateTime,
  getDateGroupLabel,
} from "@/lib/club-engine";
import {
  requestUidChangeAction,
  submitMatchAction,
  updateOwnProfileAction,
} from "@/app/actions/club-actions";
import { signOutAction } from "@/app/actions/auth-actions";
import { createBrowserSupabase } from "@/lib/supabase/client";
import { StadiumBackdrop } from "@/components/ui/StadiumBackdrop";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { PlayerAvatar } from "@/components/ui/PlayerAvatar";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { TeamOfTheMonthPitch } from "@/components/portal/TeamOfTheMonthPitch";
import { PlayerHistoryModal } from "@/components/portal/PlayerHistoryModal";
import { ThrashingPosterModal } from "@/components/posters/ThrashingPosterModal";
import { StoryPosterModal } from "@/components/posters/StoryPosterModal";
import { PotmCardModal } from "@/components/posters/PotmCardModal";
import { SubmitSuccessOverlay } from "@/components/ui/SubmitSuccessOverlay";
import { RulesView } from "@/components/portal/RulesView";
import { AboutAefcView } from "@/components/portal/AboutAefcView";
import { ClubFooter } from "@/components/portal/ClubFooter";
import { TournamentsView } from "@/components/portal/TournamentsView";

type TabId =
  | "home"
  | "leaderboard"
  | "submit"
  | "tournaments"
  | "matches"
  | "h2h"
  | "performance"
  | "rules"
  | "about"
  | "me";

interface Props {
  currentUser: Profile;
  profiles: Profile[];
  matches: MatchRecord[];
  announcements: Announcement[];
  tournaments: Tournament[];
  myUidRequests: UidChangeRequest[];
}

const NEWS_ACCENT_STYLES: Record<string, string> = {
  red: "border-l-[3px] border-l-rose-500 bg-white/80 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.07]",
  green: "border-l-[3px] border-l-emerald-500 bg-white/80 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.07]",
  yellow: "border-l-[3px] border-l-amber-500 bg-white/80 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.07]",
  sky: "border-l-[3px] border-l-sky-500 bg-white/80 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.07]",
  purple: "border-l-[3px] border-l-indigo-500 bg-white/80 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.07]",
  pink: "border-l-[3px] border-l-pink-500 bg-white/80 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.07]",
};

export function PortalClient({
  currentUser,
  profiles,
  matches,
  announcements,
  tournaments,
  myUidRequests,
}: Props) {
  const [tab, setTab] = useState<TabId>("home");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Modals
  const [inspectPlayer, setInspectPlayer] = useState<Profile | null>(null);
  const [posterMatch, setPosterMatch] = useState<MatchRecord | null>(null);
  const [activeStory, setActiveStory] = useState<PlayerStory | null>(null);
  const [potmRow, setPotmRow] = useState<StandingRow | null>(null);

  // Story language & emoji reactions
  const [storyLang, setStoryLang] = useState<"bn" | "en">("en");
  const [reactions, setReactions] = useState<Record<string, { fire: number; clap: number; wow: number }>>({});

  // Submit Match State (Opponent Search Box + Competition Selector + Celebration Overlay)
  const [opponentQuery, setOpponentQuery] = useState("");
  const [opponentId, setOpponentId] = useState("");
  const [myGoals, setMyGoals] = useState("0");
  const [oppGoals, setOppGoals] = useState("0");
  const [selectedTournamentId, setSelectedTournamentId] = useState<string>(""); // "" = Regular Friendly Division
  const [celebration, setCelebration] = useState<{
    open: boolean;
    isWin: boolean;
    scoreline: string;
    competition: string;
  }>({ open: false, isWin: false, scoreline: "", competition: "" });

  // H2H State
  const [h2hA, setH2hA] = useState(currentUser.id);
  const [h2hB, setH2hB] = useState(profiles.find((p) => p.id !== currentUser.id)?.id ?? currentUser.id);

  // Me Profile State
  const [editName, setEditName] = useState(currentUser.player_name);
  const [editDevice, setEditDevice] = useState(currentUser.device_name);
  const [newUid, setNewUid] = useState("");
  const [uidReason, setUidReason] = useState("");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const pMap = useMemo(() => new Map(profiles.map((p) => [p.id, p])), [profiles]);

  // Regular Friendly Division Leaderboard (with Rank Movement Arrows)
  const standings = useMemo(() => computeStandings(profiles, matches, true), [profiles, matches]);
  const stories = useMemo(() => computeStories(standings), [standings]);
  const liveNewsBn = useMemo(
    () => computeBengaliLiveNews(matches, standings, profiles),
    [matches, standings, profiles]
  );

  const approvedMatches = useMemo(
    () =>
      matches
        .filter((m) => m.status === "approved")
        .sort((a, b) => new Date(b.played_at).getTime() - new Date(a.played_at).getTime()),
    [matches]
  );

  const activeTournaments = useMemo(
    () => tournaments.filter((t) => t.status !== "completed"),
    [tournaments]
  );

  const filteredOpponents = useMemo(() => {
    const q = opponentQuery.trim().toLowerCase();
    return profiles
      .filter((p) => p.id !== currentUser.id)
      .filter(
        (p) =>
          !q ||
          p.player_name.toLowerCase().includes(q) ||
          p.efootball_user_id.toLowerCase().includes(q)
      );
  }, [profiles, currentUser.id, opponentQuery]);

  // Matches grouped by auto-calculated date
  const groupedMatches = useMemo(() => {
    const groups: { label: string; items: MatchRecord[] }[] = [];
    const seen = new Map<string, MatchRecord[]>();
    for (const m of approvedMatches) {
      const lbl = getDateGroupLabel(m.played_at);
      if (!seen.has(lbl)) {
        const arr: MatchRecord[] = [];
        seen.set(lbl, arr);
        groups.push({ label: lbl, items: arr });
      }
      seen.get(lbl)!.push(m);
    }
    return groups;
  }, [approvedMatches]);

  // Performance Leaderboards
  const topScorers = useMemo(
    () => [...standings].sort((a, b) => b.gf - a.gf || b.pts - a.pts).slice(0, 6),
    [standings]
  );
  const topCleanSheets = useMemo(
    () => [...standings].sort((a, b) => b.cleanSheets - a.cleanSheets || a.ga - b.ga).slice(0, 6),
    [standings]
  );
  const topWinRates = useMemo(
    () =>
      [...standings]
        .filter((r) => r.played > 0)
        .sort((a, b) => b.winPct - a.winPct || b.won - a.won)
        .slice(0, 6),
    [standings]
  );

  // H2H Data
  const h2hMatches = useMemo(
    () =>
      approvedMatches.filter(
        (m) =>
          (m.home_player_id === h2hA && m.away_player_id === h2hB) ||
          (m.home_player_id === h2hB && m.away_player_id === h2hA)
      ),
    [approvedMatches, h2hA, h2hB]
  );

  const h2hSummary = useMemo(() => {
    let aWins = 0,
      bWins = 0,
      draws = 0,
      aGoals = 0,
      bGoals = 0;
    for (const m of h2hMatches) {
      const aIsHome = m.home_player_id === h2hA;
      const ga = aIsHome ? m.home_goals : m.away_goals;
      const gb = aIsHome ? m.away_goals : m.home_goals;
      aGoals += ga;
      bGoals += gb;
      if (ga > gb) aWins++;
      else if (gb > ga) bWins++;
      else draws++;
    }
    return { aWins, bWins, draws, aGoals, bGoals };
  }, [h2hMatches, h2hA]);

  const myRow = standings.find((r) => r.player.id === currentUser.id);
  const myRank = standings.findIndex((r) => r.player.id === currentUser.id) + 1;
  const pairCount = opponentId ? countPairMatches(matches, currentUser.id, opponentId) : 0;

  function showToast(type: "ok" | "err", text: string) {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  }

  function handleReact(playerId: string, key: "fire" | "clap" | "wow") {
    setReactions((prev) => {
      const cur = prev[playerId] ?? { fire: 3, clap: 2, wow: 1 };
      return { ...prev, [playerId]: { ...cur, [key]: cur[key] + 1 } };
    });
  }

  function handleSubmitMatch(e: React.FormEvent) {
    e.preventDefault();
    if (!opponentId) {
      showToast("err", "Please select an opponent from the search list first.");
      return;
    }
    const g1 = Number(myGoals);
    const g2 = Number(oppGoals);
    const chosenTournament = activeTournaments.find((t) => t.id === selectedTournamentId);
    const competitionName = chosenTournament ? chosenTournament.name : "Club League";
    const oppName = pMap.get(opponentId)?.player_name ?? "Opponent";

    startTransition(async () => {
      const res = await submitMatchAction({
        opponent_id: opponentId,
        my_goals: g1,
        opponent_goals: g2,
        competition: competitionName,
        tournament_id: chosenTournament ? chosenTournament.id : null,
      });
      if (res.ok) {
        setCelebration({
          open: true,
          isWin: g1 > g2,
          scoreline: `${currentUser.player_name} ${g1} - ${g2} ${oppName}`,
          competition: chosenTournament
            ? `🏆 ${chosenTournament.name}`
            : "Regular Friendly Division",
        });
        setMyGoals("0");
        setOppGoals("0");
      } else {
        showToast("err", res.error ?? "Submit failed");
      }
    });
  }

  async function handleAvatarUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast("err", "Image must be under 2MB");
      return;
    }
    setUploadingAvatar(true);
    try {
      const sb = createBrowserSupabase();
      const ext = file.name.split(".").pop() || "jpg";
      const path = `${currentUser.id}/avatar-${Date.now()}.${ext}`;
      const { error: upErr } = await sb.storage.from("avatars").upload(path, file, { upsert: true });
      if (upErr) throw upErr;
      const {
        data: { publicUrl },
      } = sb.storage.from("avatars").getPublicUrl(path);
      const { error: dbErr } = await sb
        .from("profiles")
        .update({ avatar_url: publicUrl })
        .eq("id", currentUser.id);
      if (dbErr) throw dbErr;
      showToast("ok", "Avatar updated! Refreshing...");
      window.location.reload();
    } catch {
      showToast("err", "Avatar upload failed");
    } finally {
      setUploadingAvatar(false);
    }
  }

  function handleNavigate(target: string) {
    if (target === "submit") {
      setMyGoals("0");
      setOppGoals("0");
    }
    setTab(target as TabId);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="relative min-h-screen pb-28 text-slate-900 dark:text-white">
      <StadiumBackdrop />

      {/* TOP GLASS HEADER */}
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#070E1F]/90 backdrop-blur-2xl text-white shadow-[0_8px_30px_rgba(0,0,0,0.28)]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2.5">
          <button
            onClick={() => handleNavigate("home")}
            className="flex items-center gap-2.5 text-left"
          >
            <img
              src="/club-logo.jpg"
              alt="Ashuganj eFC"
              className="h-10 w-10 rounded-xl border-2 border-amber-400 object-cover shadow-md"
            />
            <div>
              <div className="brand-float-glow text-sm font-black tracking-wide text-white">
                ASHUGANJ <span className="text-amber-400">eFC</span>
              </div>
              <div className="text-[10px] font-bold tracking-widest text-sky-300">
                PASSION • POWER • PRIDE
              </div>
            </div>
          </button>

          <div className="flex items-center gap-2">
            {currentUser.role === "admin" && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-[#dc2626] to-[#db2777] px-3 py-1.5 text-xs font-black text-white shadow-md hover:brightness-110"
              >
                <Shield className="h-3.5 w-3.5" /> Admin
              </Link>
            )}
            <ThemeToggle />
            <button
              onClick={() => setDrawerOpen(true)}
              aria-label="Open More Menu"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-xs font-bold text-white border border-white/20 shadow-md transition hover:bg-white/20"
            >
              <Menu className="h-4 w-4 text-amber-300" />
              <span className="hidden sm:inline">More</span>
            </button>
          </div>
        </div>

        {/* LIVE BENGALI NEWS MARQUEE TICKER (ALWAYS ON) */}
        <div className="flex items-center overflow-hidden bg-gradient-to-r from-[#0B162C] via-[#111F3E] to-[#081A24] py-1.5 text-xs font-medium text-slate-100 border-t border-white/[0.07]">
          <div className="z-10 flex shrink-0 items-center gap-1.5 bg-[#0f1b3d] px-3 py-0.5 font-poster text-xs font-bold tracking-wider text-amber-300 shadow-md">
            <Radio className="h-3.5 w-3.5 animate-pulse text-red-400" />
            LIVE NEWS
          </div>
          <div className="ticker-mask relative flex-1 overflow-hidden">
            <div className="font-bangla flex w-max animate-marquee gap-8 whitespace-nowrap pl-4">
              {[...liveNewsBn, ...liveNewsBn].map((n, idx) => (
                <span key={`${n.id}-${idx}`} className="inline-flex items-center gap-2">
                  <span className="rounded bg-amber-400 px-1.5 py-0.5 text-[10px] font-black text-[#0f1b3d]">
                    {n.tag}
                  </span>
                  <span>{n.headlineBn}</span>
                </span>
              ))}
            </div>
          </div>
        </div>

      </header>

      {/* TOAST */}
      {toast && (
        <div
          className={`fixed right-4 top-36 z-50 rounded-2xl px-4 py-3 text-xs font-black text-white shadow-2xl ${
            toast.type === "ok" ? "bg-[#064e3b] border border-amber-400" : "bg-[#dc2626]"
          }`}
        >
          {toast.text}
        </div>
      )}

      {/* MAIN CONTENT CONTAINER */}
      <main className="relative z-10 mx-auto max-w-6xl px-3.5 sm:px-6 pt-5 sm:pt-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
          >
            {/* ==================== HOME TAB ==================== */}
            {tab === "home" && (
              <div className="space-y-6">
                {/* Club Announcement Banner (Navy + Yellow/Gold) */}
                {announcements[0] && (
                  <SpotlightCard className="glossy-shine rounded-3xl bg-gradient-to-br from-[#0B162C] via-[#122347] to-[#0B2B26] p-5 sm:p-6 text-white shadow-xl border border-amber-400/25">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-3 py-0.5 text-[10px] font-black uppercase text-[#0f1b3d]">
                          <Megaphone className="h-3 w-3" /> {announcements[0].badge}
                        </span>
                        <h2 className="mt-2 text-lg font-black">{announcements[0].title}</h2>
                        <p className="mt-1 text-xs leading-relaxed text-sky-100">
                          {announcements[0].body}
                        </p>
                      </div>
                    </div>
                  </SpotlightCard>
                )}

                {/* PROFESSIONAL BENGALI LIVE NEWSROOM (Deep White + Multi-Color Cards) */}
                <section className="liquid-glass rounded-3xl p-4 sm:p-6">
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#dc2626] text-white shadow">
                        <Radio className="h-4 w-4 animate-pulse" />
                      </span>
                      <div>
                        <h2 className="text-xl font-extrabold tracking-wide text-[#0f1b3d] dark:text-white">
                          AEFC LIVE NEWS
                        </h2>
                        <p className="text-[11px] font-semibold text-slate-500 dark:text-sky-300">
                          Instant Bengali matchday headlines, thrashings &amp; ranking alerts
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-red-600 px-2.5 py-1 text-[10px] font-black uppercase text-white">
                      ● LIVE ON
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    {liveNewsBn.slice(0, 6).map((item) => (
                      <div
                        key={item.id}
                        className={`rounded-2xl p-4 shadow-sm transition hover:scale-[1.01] ${
                          NEWS_ACCENT_STYLES[item.accent] || NEWS_ACCENT_STYLES.sky
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-md bg-[#0f1b3d] px-2 py-0.5 text-[10px] font-black text-amber-300">
                            {item.tag}
                          </span>
                          <span className="text-[10px] font-bold text-slate-500 dark:text-slate-300">
                            {item.dateLabel}
                          </span>
                        </div>
                        <h3 className="font-bangla mt-2 text-sm font-bold text-[#0f1b3d] dark:text-white leading-snug">
                          {item.headlineBn}
                        </h3>
                        <p className="font-bangla mt-1 text-xs text-slate-600 dark:text-slate-300">
                          {item.sublineBn}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>

                {/* LATEST STORIES (Purple + Pink Glass Box) */}
                {stories.length > 0 && (
                  <section className="glossy-shine rounded-3xl bg-gradient-to-br from-[#0B162C] via-[#161D3F] to-[#1D1635] p-5 sm:p-6 text-white shadow-xl border border-white/10">
                    <div className="mb-3 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Flame className="h-5 w-5 text-amber-300" />
                        <h2 className="text-base font-black">Club Streak Stories</h2>
                      </div>
                      <div className="flex rounded-full bg-black/25 p-0.5 text-[11px] font-black">
                        <button
                          onClick={() => setStoryLang("bn")}
                          className={`rounded-full px-2.5 py-0.5 ${
                            storyLang === "bn" ? "bg-amber-400 text-[#0f1b3d]" : "text-white"
                          }`}
                        >
                          বাংলা
                        </button>
                        <button
                          onClick={() => setStoryLang("en")}
                          className={`rounded-full px-2.5 py-0.5 ${
                            storyLang === "en" ? "bg-amber-400 text-[#0f1b3d]" : "text-white"
                          }`}
                        >
                          EN
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {stories.map((st) => {
                        const r = reactions[st.player.id] ?? { fire: 3, clap: 2, wow: 1 };
                        return (
                          <div
                            key={st.player.id}
                            className="rounded-2xl bg-black/30 p-4 backdrop-blur-md border border-white/15"
                          >
                            <div className="flex items-center gap-3">
                              <div
                                className={`rounded-full p-0.5 ${
                                  st.type === "monster"
                                    ? "bg-gradient-to-tr from-emerald-400 to-amber-300"
                                    : "bg-gradient-to-tr from-red-500 to-pink-500"
                                }`}
                              >
                                <PlayerAvatar
                                  name={st.player.player_name}
                                  avatarUrl={st.player.avatar_url}
                                  size="md"
                                />
                              </div>
                              <div>
                                <span className="rounded bg-amber-400 px-2 py-0.5 text-[9px] font-black text-[#0f1b3d]">
                                  {st.label}
                                </span>
                                <div className="mt-0.5 text-sm font-black">
                                  {st.player.player_name}
                                </div>
                              </div>
                            </div>
                            <p className="mt-2.5 text-xs leading-relaxed text-white/90">
                              {storyLang === "bn" ? st.headlineBn : st.headlineEn}
                            </p>
                            <div className="mt-3 flex items-center justify-between">
                              <div className="flex gap-1.5">
                                <button
                                  onClick={() => handleReact(st.player.id, "fire")}
                                  className="rounded-lg bg-white/15 px-2 py-1 text-[11px] font-bold hover:bg-white/25"
                                >
                                  🔥 {r.fire}
                                </button>
                                <button
                                  onClick={() => handleReact(st.player.id, "clap")}
                                  className="rounded-lg bg-white/15 px-2 py-1 text-[11px] font-bold hover:bg-white/25"
                                >
                                  👏 {r.clap}
                                </button>
                                <button
                                  onClick={() => handleReact(st.player.id, "wow")}
                                  className="rounded-lg bg-white/15 px-2 py-1 text-[11px] font-bold hover:bg-white/25"
                                >
                                  😮 {r.wow}
                                </button>
                              </div>
                              <button
                                onClick={() => setActiveStory(st)}
                                className="rounded-lg bg-amber-400 px-2.5 py-1 text-[10px] font-black text-[#0f1b3d]"
                              >
                                Poster
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                )}

                {/* TEAM OF THE MONTH 3D PITCH (Deep Green + Gold) */}
                {standings.length > 0 && (
                  <TeamOfTheMonthPitch
                    rows={standings}
                    onSelectPlayer={(p) => setInspectPlayer(p)}
                  />
                )}
              </div>
            )}

            {/* ==================== LEADERBOARD TAB (Renamed from Table, Rank Arrows ▲/▼) ==================== */}
            {tab === "leaderboard" && (
              <div className="space-y-4">
                <div className="glossy-shine rounded-3xl bg-gradient-to-br from-[#0B162C] via-[#0D2238] to-[#083028] p-5 sm:p-6 text-white shadow-xl border border-white/10">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="rounded-full bg-amber-400 px-3 py-0.5 text-[10px] font-black uppercase text-[#0f1b3d]">
                        REGULAR FRIENDLY DIVISION
                      </span>
                      <h2 className="mt-1.5 text-2xl font-black tracking-tight">
                        AEFC Club Leaderboard
                      </h2>
                      <p className="text-xs text-sky-100">
                        Live points, goal difference, last-5 form dots &amp; rank movement arrows (▲ / ▼)
                      </p>
                    </div>
                    {standings[0] && (
                      <button
                        onClick={() => setPotmRow(standings[0])}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-[#0f1b3d] shadow-lg hover:bg-amber-300"
                      >
                        <Crown className="h-4 w-4" /> POTM Gold Card
                      </button>
                    )}
                  </div>
                </div>

                <div className="liquid-glass overflow-hidden rounded-3xl">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs tabular-nums">
                      <thead className="bg-[#0f1b3d] text-[10px] font-black uppercase tracking-wider text-amber-300">
                        <tr className="whitespace-nowrap">
                          <th className="px-3 py-3">#</th>
                          <th className="px-3 py-3">PLAYER</th>
                          <th className="px-2 py-3 text-center">MP</th>
                          <th className="px-2 py-3 text-center">W</th>
                          <th className="px-2 py-3 text-center">D</th>
                          <th className="px-2 py-3 text-center">L</th>
                          <th className="px-2 py-3 text-center">GF</th>
                          <th className="px-2 py-3 text-center">GA</th>
                          <th className="px-2 py-3 text-center">GD</th>
                          <th className="px-2 py-3 text-center">WIN %</th>
                          <th className="px-3 py-3 text-right">PTS</th>
                          <th className="px-3 py-3 text-right">TITLE WIN %</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/80 dark:divide-white/10">
                        {standings.map((row, idx) => (
                          <tr
                            key={row.player.id}
                            onClick={() => setInspectPlayer(row.player)}
                            className="cursor-pointer transition hover:bg-emerald-50/70 dark:hover:bg-white/5"
                          >
                            {/* Rank + Green ▲ / Red ▼ Movement Arrow */}
                            <td className="px-3 py-3">
                              <div className="flex items-center gap-1.5">
                                <span
                                  className={`flex h-6 w-6 items-center justify-center rounded-lg text-xs font-black ${
                                    idx === 0
                                      ? "bg-amber-400 text-[#0f1b3d]"
                                      : idx === 1
                                      ? "bg-slate-300 text-[#0f1b3d]"
                                      : idx === 2
                                      ? "bg-[#78350f] text-amber-200"
                                      : "bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200"
                                  }`}
                                >
                                  {idx + 1}
                                </span>
                                {row.rankDelta > 0 && (
                                  <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-black text-emerald-600 dark:text-emerald-400">
                                    <TrendingUp className="h-3 w-3" />▲{row.rankDelta}
                                  </span>
                                )}
                                {row.rankDelta < 0 && (
                                  <span className="inline-flex items-center gap-0.5 rounded-full bg-red-500/15 px-1.5 py-0.5 text-[10px] font-black text-red-600 dark:text-red-400">
                                    <TrendingDown className="h-3 w-3" />▼{Math.abs(row.rankDelta)}
                                  </span>
                                )}
                              </div>
                            </td>

                            {/* Player Name + UID + Tiny Last-5 Form Dots directly underneath */}
                            <td className="px-3 py-3">
                              <div className="flex items-center gap-2.5">
                                <PlayerAvatar
                                  name={row.player.player_name}
                                  avatarUrl={row.player.avatar_url}
                                  size="sm"
                                />
                                <div>
                                  <div className="font-black text-[#0f1b3d] dark:text-white">
                                    {row.player.player_name}
                                  </div>
                                  <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                                    {row.player.efootball_user_id}
                                  </div>
                                  <div className="mt-1 flex items-center gap-1">
                                    {row.form.length === 0 ? (
                                      <span className="text-[9px] text-slate-400">—</span>
                                    ) : (
                                      row.form.map((f, fi) => (
                                        <span
                                          key={fi}
                                          title={f === "W" ? "Win" : f === "D" ? "Draw" : "Loss"}
                                          className={`h-2 w-2 rounded-full ${
                                            f === "W"
                                              ? "bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.7)]"
                                              : f === "L"
                                              ? "bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.7)]"
                                              : "bg-white border border-slate-400"
                                          }`}
                                        />
                                      ))
                                    )}
                                  </div>
                                </div>
                              </div>
                            </td>

                            <td className="px-2 py-3 text-center font-bold whitespace-nowrap">{row.played}</td>
                            <td className="px-2 py-3 text-center font-bold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                              {row.won}
                            </td>
                            <td className="px-2 py-3 text-center text-slate-500 whitespace-nowrap">{row.drawn}</td>
                            <td className="px-2 py-3 text-center text-red-500 whitespace-nowrap">{row.lost}</td>
                            <td className="px-2 py-3 text-center font-semibold whitespace-nowrap">{row.gf}</td>
                            <td className="px-2 py-3 text-center font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap">
                              {row.ga}
                            </td>
                            <td className="px-2 py-3 text-center font-bold whitespace-nowrap">
                              {row.gd >= 0 ? `+${row.gd}` : row.gd}
                            </td>
                            <td className="px-2 py-3 text-center font-bold text-sky-600 dark:text-sky-400 whitespace-nowrap">
                              {row.played > 0 ? `${row.winPct}%` : "0%"}
                            </td>
                            <td className="px-3 py-3 text-right text-sm font-black text-[#0f1b3d] dark:text-amber-300 whitespace-nowrap">
                              {row.pts}
                            </td>
                            <td className="px-3 py-3 text-right whitespace-nowrap">
                              <span
                                className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-black ${
                                  row.titleProb >= 50
                                    ? "bg-amber-400/20 text-amber-500 dark:text-amber-300"
                                    : row.titleProb > 0
                                    ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                                    : "bg-slate-200/60 dark:bg-white/10 text-slate-400"
                                }`}
                              >
                                {row.titleProb}%
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* ==================== PERFORMANCE TAB (Individual Option!) ==================== */}
            {tab === "performance" && (
              <div className="space-y-5">
                {/* Top 3 Podium Cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {standings.slice(0, 3).map((row, idx) => {
                    const styles = [
                      "from-[#eab308] via-[#b45309] to-[#78350f] text-white border-amber-300",
                      "from-[#0284c7] via-[#1d4ed8] to-[#0f1b3d] text-white border-sky-300",
                      "from-[#db2777] via-[#7c3aed] to-[#0f1b3d] text-white border-pink-300",
                    ][idx];
                    return (
                      <div
                        key={row.player.id}
                        onClick={() => setInspectPlayer(row.player)}
                        className={`cursor-pointer rounded-3xl bg-gradient-to-br ${styles} p-5 shadow-xl border-2 transition hover:-translate-y-1`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="rounded-full bg-black/25 px-2.5 py-0.5 text-[10px] font-black uppercase">
                            #{idx + 1} PODIUM
                          </span>
                          <span className="text-lg font-black">OVR {row.ovr}</span>
                        </div>
                        <div className="mt-3 flex items-center gap-3">
                          <PlayerAvatar
                            name={row.player.player_name}
                            avatarUrl={row.player.avatar_url}
                            size="md"
                          />
                          <div>
                            <div className="text-base font-black">{row.player.player_name}</div>
                            <div className="text-xs text-white/85">
                              {row.pts} PTS • {row.gf} Goals • {row.winPct}% Win
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* 3 Color-Coded Performance Boxes */}
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                  {/* Golden Boot (Red + Pink) */}
                  <div className="liquid-glass rounded-3xl p-5 border-t-[3px] border-t-rose-500">
                    <h3 className="flex items-center gap-2 text-sm font-extrabold tracking-tight text-rose-600 dark:text-rose-400">
                      <Flame className="h-4 w-4" /> Top Scorers (Golden Boot)
                    </h3>
                    <div className="mt-3 space-y-2">
                      {topScorers.map((r, i) => (
                        <div
                          key={r.player.id}
                          onClick={() => setInspectPlayer(r.player)}
                          className="flex cursor-pointer items-center justify-between rounded-xl bg-slate-100/80 dark:bg-white/[0.05] px-3 py-2.5 text-xs text-slate-800 dark:text-slate-100 transition hover:bg-slate-200/70 dark:hover:bg-white/10"
                        >
                          <span className="font-bold">
                            {i + 1}. {r.player.player_name}
                          </span>
                          <span className="rounded-lg bg-amber-400 px-2 py-0.5 font-black text-[#0f1b3d]">
                            {r.gf} G
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Golden Glove (Deep Green + Sky) */}
                  <div className="liquid-glass rounded-3xl p-5 border-t-[3px] border-t-emerald-500">
                    <h3 className="flex items-center gap-2 text-sm font-extrabold tracking-tight text-emerald-600 dark:text-emerald-400">
                      <ShieldCheck className="h-4 w-4" /> Top Clean Sheets (Golden Glove)
                    </h3>
                    <div className="mt-3 space-y-2">
                      {topCleanSheets.map((r, i) => (
                        <div
                          key={r.player.id}
                          onClick={() => setInspectPlayer(r.player)}
                          className="flex cursor-pointer items-center justify-between rounded-xl bg-slate-100/80 dark:bg-white/[0.05] px-3 py-2.5 text-xs text-slate-800 dark:text-slate-100 transition hover:bg-slate-200/70 dark:hover:bg-white/10"
                        >
                          <span className="font-bold">
                            {i + 1}. {r.player.player_name}
                          </span>
                          <span className="rounded-lg bg-emerald-400 px-2 py-0.5 font-black text-[#0f1b3d]">
                            {r.cleanSheets} CS
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Highest Win Rate (Purple + Brown) */}
                  <div className="liquid-glass rounded-3xl p-5 border-t-[3px] border-t-indigo-500">
                    <h3 className="flex items-center gap-2 text-sm font-extrabold tracking-tight text-indigo-600 dark:text-indigo-400">
                      <BarChart3 className="h-4 w-4" /> Top Win Rate (%)
                    </h3>
                    <div className="mt-3 space-y-2">
                      {topWinRates.map((r, i) => (
                        <div
                          key={r.player.id}
                          onClick={() => setInspectPlayer(r.player)}
                          className="flex cursor-pointer items-center justify-between rounded-xl bg-slate-100/80 dark:bg-white/[0.05] px-3 py-2.5 text-xs text-slate-800 dark:text-slate-100 transition hover:bg-slate-200/70 dark:hover:bg-white/10"
                        >
                          <span className="font-bold">
                            {i + 1}. {r.player.player_name}
                          </span>
                          <span className="rounded-lg bg-sky-300 px-2 py-0.5 font-black text-[#0f1b3d]">
                            {r.winPct}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ==================== H2H TAB (Individual Option!) ==================== */}
            {tab === "h2h" && (
              <div className="space-y-5">
                <div className="glossy-shine rounded-3xl bg-gradient-to-br from-[#0B162C] via-[#102344] to-[#161B3E] p-5 sm:p-6 text-white shadow-xl border border-white/10">
                  <h2 className="text-xl font-black">Head-to-Head (H2H) Arena</h2>
                  <p className="text-xs text-sky-100">
                    Compare any two AEFC players across Friendly Division &amp; Tournament matches
                  </p>

                  <div className="mt-4 grid grid-cols-1 items-center gap-3 sm:grid-cols-11">
                    <select
                      value={h2hA}
                      onChange={(e) => setH2hA(e.target.value)}
                      className="sm:col-span-5 rounded-xl bg-white px-3 py-2.5 text-xs font-black text-[#0f1b3d]"
                    >
                      {profiles.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.player_name} ({p.efootball_user_id})
                        </option>
                      ))}
                    </select>

                    <button
                      onClick={() => {
                        setH2hA(h2hB);
                        setH2hB(h2hA);
                      }}
                      className="sm:col-span-1 mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-amber-400 text-[#0f1b3d] shadow-lg transition hover:rotate-180"
                      title="Swap Players"
                    >
                      <ArrowLeftRight className="h-4 w-4" />
                    </button>

                    <select
                      value={h2hB}
                      onChange={(e) => setH2hB(e.target.value)}
                      className="sm:col-span-5 rounded-xl bg-white px-3 py-2.5 text-xs font-black text-[#0f1b3d]"
                    >
                      {profiles.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.player_name} ({p.efootball_user_id})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="mt-5 grid grid-cols-3 gap-3 text-center">
                    <div className="rounded-2xl bg-[#064e3b] p-3">
                      <div className="text-2xl font-black text-amber-300">{h2hSummary.aWins}</div>
                      <div className="text-[10px] font-bold uppercase">
                        {pMap.get(h2hA)?.player_name} Wins
                      </div>
                    </div>
                    <div className="rounded-2xl bg-white/15 p-3">
                      <div className="text-2xl font-black">{h2hSummary.draws}</div>
                      <div className="text-[10px] font-bold uppercase">Draws</div>
                    </div>
                    <div className="rounded-2xl bg-[#dc2626] p-3">
                      <div className="text-2xl font-black text-amber-200">{h2hSummary.bWins}</div>
                      <div className="text-[10px] font-bold uppercase">
                        {pMap.get(h2hB)?.player_name} Wins
                      </div>
                    </div>
                  </div>
                </div>

                <div className="liquid-glass rounded-3xl p-5 space-y-2.5">
                  <h3 className="text-xs font-black uppercase tracking-wider text-[#0f1b3d] dark:text-amber-300">
                    H2H Match History ({h2hMatches.length})
                  </h3>
                  {h2hMatches.length === 0 ? (
                    <p className="text-xs text-slate-500">No approved matches between these two players yet.</p>
                  ) : (
                    h2hMatches.map((m) => (
                      <div
                        key={m.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white dark:bg-white/5 px-4 py-3 text-xs shadow-sm border border-slate-200 dark:border-white/10"
                      >
                        <span className="font-black">
                          {pMap.get(m.home_player_id)?.player_name} {m.home_goals} – {m.away_goals}{" "}
                          {pMap.get(m.away_player_id)?.player_name}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-500 dark:text-sky-300">
                          {m.competition} • {formatMatchDateTime(m.played_at)}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* ==================== TOURNAMENTS TAB (Individual Option!) ==================== */}
            {tab === "tournaments" && (
              <TournamentsView
                tournaments={tournaments}
                matches={matches}
                profiles={profiles}
                onQuickSubmitTournament={(tid) => {
                  setSelectedTournamentId(tid);
                  handleNavigate("submit");
                }}
              />
            )}

            {/* ==================== SUBMIT SCORE TAB (Opponent Search Box + Tournament Selector + Celebration) ==================== */}
            {tab === "submit" && (
              <form
                onSubmit={handleSubmitMatch}
                className="mx-auto max-w-xl rounded-3xl bg-white dark:bg-[#0f1b3d]/95 p-6 shadow-2xl border-2 border-[#064e3b]/50 space-y-5"
              >
                <div className="rounded-2xl bg-gradient-to-r from-[#064e3b] via-[#0284c7] to-[#7c3aed] p-4 text-white">
                  <h2 className="text-lg font-black">Submit Match Score</h2>
                  <p className="text-xs text-sky-100">
                    Match date is recorded automatically • Select Regular Division or an Active Tournament
                  </p>
                </div>

                {/* 1. Competition Selector (Regular Division vs Active Tournaments) */}
                <div>
                  <label className="text-xs font-black uppercase tracking-wider text-[#0f1b3d] dark:text-amber-300">
                    1. Select Competition
                  </label>
                  <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setSelectedTournamentId("")}
                      className={`rounded-2xl p-3 text-left text-xs font-black transition border-2 ${
                        selectedTournamentId === ""
                          ? "bg-[#064e3b] text-amber-300 border-amber-400 shadow-lg"
                          : "bg-slate-50 dark:bg-white/5 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-white/10"
                      }`}
                    >
                      ⚽ Regular Friendly Division
                      <div className="mt-0.5 text-[10px] font-semibold opacity-80">
                        Counts toward Main Club Leaderboard
                      </div>
                    </button>

                    {activeTournaments.map((t) => (
                      <button
                        type="button"
                        key={t.id}
                        onClick={() => setSelectedTournamentId(t.id)}
                        className={`rounded-2xl p-3 text-left text-xs font-black transition border-2 ${
                          selectedTournamentId === t.id
                            ? "bg-[#7c3aed] text-amber-200 border-amber-400 shadow-lg"
                            : "bg-purple-50/70 dark:bg-purple-900/20 text-purple-900 dark:text-purple-100 border-purple-200 dark:border-purple-400/25"
                        }`}
                      >
                        🏆 {t.name}
                        <div className="mt-0.5 text-[10px] font-semibold uppercase opacity-80">
                          Tournament Match ({t.format})
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. Opponent Search Box */}
                <div>
                  <label className="text-xs font-black uppercase tracking-wider text-[#0f1b3d] dark:text-amber-300">
                    2. Find Opponent (Search by Name or eFootball ID)
                  </label>
                  <div className="relative mt-2">
                    <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#0284c7]" />
                    <input
                      type="text"
                      value={opponentQuery}
                      onChange={(e) => setOpponentQuery(e.target.value)}
                      placeholder="Type player name or eFootball ID..."
                      className="w-full rounded-2xl border-2 border-[#0284c7]/40 bg-slate-50 dark:bg-white/5 pl-10 pr-4 py-2.5 text-sm font-semibold focus:border-[#0284c7] focus:outline-none"
                    />
                  </div>

                  <div className="mt-2 max-h-44 space-y-1.5 overflow-y-auto rounded-2xl border border-slate-200 dark:border-white/10 p-2 bg-slate-50/60 dark:bg-black/20">
                    {filteredOpponents.length === 0 && (
                      <p className="p-2 text-xs text-slate-500">No matching player found.</p>
                    )}
                    {filteredOpponents.map((p) => {
                      const active = opponentId === p.id;
                      return (
                        <button
                          type="button"
                          key={p.id}
                          onClick={() => setOpponentId(p.id)}
                          className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition ${
                            active
                              ? "bg-[#0284c7] text-white font-black shadow"
                              : "bg-white dark:bg-[#0f1b3d] text-slate-800 dark:text-slate-200 hover:bg-sky-50 dark:hover:bg-white/10"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <PlayerAvatar name={p.player_name} avatarUrl={p.avatar_url} size="sm" />
                            <div>
                              <div className="font-bold">{p.player_name}</div>
                              <div className="text-[10px] opacity-75">{p.efootball_user_id}</div>
                            </div>
                          </div>
                          {active && <span className="rounded bg-amber-400 px-2 py-0.5 text-[10px] font-black text-[#0f1b3d]">SELECTED</span>}
                        </button>
                      );
                    })}
                  </div>

                  {opponentId && (
                    <div className="mt-2 flex items-center justify-between rounded-xl bg-amber-50 dark:bg-amber-900/25 px-3 py-1.5 text-[11px] font-bold text-amber-800 dark:text-amber-200">
                      <span>Head-to-Head Pair Cap:</span>
                      <span className={pairCount >= 5 ? "text-red-600 font-black" : "text-emerald-600 font-black"}>
                        {pairCount} / 5 Matches
                      </span>
                    </div>
                  )}
                </div>

                {/* 3. Score Inputs */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 p-3 border border-emerald-300 dark:border-emerald-500/30">
                    <label className="text-[11px] font-black text-[#064e3b] dark:text-emerald-300">
                      My Goals ({currentUser.player_name})
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={30}
                      required
                      value={myGoals}
                      onChange={(e) => setMyGoals(e.target.value)}
                      className="mt-1 w-full rounded-xl bg-white dark:bg-[#0f1b3d] px-3 py-2 text-center text-2xl font-black"
                    />
                  </div>

                  <div className="rounded-2xl bg-red-50 dark:bg-red-950/40 p-3 border border-red-300 dark:border-red-500/30">
                    <label className="text-[11px] font-black text-[#dc2626] dark:text-red-300">
                      Opponent Goals
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={30}
                      required
                      value={oppGoals}
                      onChange={(e) => setOppGoals(e.target.value)}
                      className="mt-1 w-full rounded-xl bg-white dark:bg-[#0f1b3d] px-3 py-2 text-center text-2xl font-black"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isPending || pairCount >= 5}
                  className="w-full rounded-2xl bg-gradient-to-r from-[#064e3b] via-[#0284c7] to-[#7c3aed] py-3.5 text-sm font-black text-white shadow-xl transition hover:brightness-110 disabled:opacity-50"
                >
                  {isPending ? "Submitting..." : "⚡ Submit Match Score"}
                </button>
              </form>
            )}

            {/* ==================== MATCHES TAB (Auto Date Groups + Gorgeous Stadium Poster Studio) ==================== */}
            {tab === "matches" && (
              <div className="space-y-5">
                <div className="glossy-shine rounded-3xl bg-gradient-to-br from-[#0B162C] via-[#1A1A2E] to-[#102A24] p-5 sm:p-6 text-white shadow-xl border border-white/10">
                  <h2 className="text-xl font-black">Verified Match Results</h2>
                  <p className="text-xs text-amber-200">
                    Auto-dated matchday timeline • Tap &quot;Make Poster&quot; for HD Stadium Floodlight Poster
                  </p>
                </div>

                {groupedMatches.length === 0 ? (
                  <div className="liquid-glass rounded-3xl p-8 text-center text-sm text-slate-500">
                    No approved matches yet.
                  </div>
                ) : (
                  groupedMatches.map((grp) => (
                    <div key={grp.label} className="space-y-2.5">
                      <div className="inline-flex items-center gap-1.5 rounded-full bg-[#0f1b3d] px-3.5 py-1 text-xs font-black text-amber-300 shadow">
                        <Calendar className="h-3.5 w-3.5" /> {grp.label}
                      </div>

                      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        {grp.items.map((m) => {
                          const h = pMap.get(m.home_player_id);
                          const a = pMap.get(m.away_player_id);
                          if (!h || !a) return null;
                          const canPoster = Math.max(m.home_goals, m.away_goals) >= 1 && m.home_goals !== m.away_goals;
                          return (
                            <div
                              key={m.id}
                              className="liquid-glass rounded-2xl p-4 border-l-4 border-[#0284c7]"
                            >
                              <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 dark:text-sky-300">
                                <span className="rounded bg-[#7c3aed]/15 px-2 py-0.5 text-[#7c3aed] dark:text-purple-300 font-black">
                                  {m.competition}
                                </span>
                                <span>{formatMatchDateTime(m.played_at)}</span>
                              </div>

                              <div className="mt-3 flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <PlayerAvatar name={h.player_name} avatarUrl={h.avatar_url} size="sm" />
                                  <span className="text-xs font-black">{h.player_name}</span>
                                </div>
                                <div className="rounded-xl bg-[#0f1b3d] px-3 py-1 text-sm font-black text-amber-300">
                                  {m.home_goals} – {m.away_goals}
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-black">{a.player_name}</span>
                                  <PlayerAvatar name={a.player_name} avatarUrl={a.avatar_url} size="sm" />
                                </div>
                              </div>

                              {canPoster && (
                                <button
                                  onClick={() => setPosterMatch(m)}
                                  className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#db2777] via-[#7c3aed] to-[#0284c7] py-1.5 text-[11px] font-black text-white shadow transition hover:brightness-110"
                                >
                                  <Sparkles className="h-3.5 w-3.5 text-amber-300" /> Make Pro Stadium Poster
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* ==================== RULES TAB ==================== */}
            {tab === "rules" && <RulesView onGoTournaments={() => handleNavigate("tournaments")} />}

            {/* ==================== ABOUT AEFC TAB ==================== */}
            {tab === "about" && <AboutAefcView />}

            {/* ==================== ME TAB ==================== */}
            {tab === "me" && (
              <div className="mx-auto max-w-2xl space-y-5">
                <div className="rounded-3xl bg-gradient-to-br from-[#0f1b3d] via-[#064e3b] to-[#7c3aed] p-6 text-white shadow-xl border-2 border-amber-400/50">
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="relative">
                      <PlayerAvatar
                        name={currentUser.player_name}
                        avatarUrl={currentUser.avatar_url}
                        size="lg"
                      />
                      <label className="absolute -bottom-1 -right-1 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-amber-400 text-[#0f1b3d] shadow">
                        {uploadingAvatar ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Camera className="h-3.5 w-3.5" />
                        )}
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={handleAvatarUpload}
                          className="hidden"
                        />
                      </label>
                    </div>
                    <div>
                      <h2 className="text-xl font-black">{currentUser.player_name}</h2>
                      <p className="text-xs font-bold text-amber-300">{currentUser.efootball_user_id}</p>
                      <p className="text-[11px] text-sky-200">{currentUser.device_name}</p>
                    </div>
                  </div>

                  {myRow && (
                    <div className="mt-5 grid grid-cols-4 gap-2 text-center">
                      <div className="rounded-xl bg-white/10 p-2.5">
                        <div className="text-lg font-black text-amber-300">#{myRank}</div>
                        <div className="text-[10px]">Rank</div>
                      </div>
                      <div className="rounded-xl bg-white/10 p-2.5">
                        <div className="text-lg font-black text-emerald-300">{myRow.pts}</div>
                        <div className="text-[10px]">Points</div>
                      </div>
                      <div className="rounded-xl bg-white/10 p-2.5">
                        <div className="text-lg font-black text-sky-300">{myRow.gf}</div>
                        <div className="text-[10px]">Goals</div>
                      </div>
                      <div className="rounded-xl bg-white/10 p-2.5">
                        <div className="text-lg font-black text-pink-300">{myRow.ovr}</div>
                        <div className="text-[10px]">OVR</div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Edit Profile */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    startTransition(async () => {
                      const r = await updateOwnProfileAction({
                        player_name: editName,
                        device_name: editDevice,
                      });
                      showToast(r.ok ? "ok" : "err", r.ok ? r.message! : r.error!);
                    });
                  }}
                  className="liquid-glass rounded-3xl p-5 space-y-3"
                >
                  <h3 className="text-sm font-black">Edit Player Info</h3>
                  <input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    placeholder="Player Name"
                    className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-white/5 px-3 py-2 text-sm"
                  />
                  <input
                    value={editDevice}
                    onChange={(e) => setEditDevice(e.target.value)}
                    placeholder="Device Name"
                    className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-white/5 px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={isPending}
                    className="rounded-xl bg-[#0284c7] px-4 py-2 text-xs font-black text-white"
                  >
                    Save Changes
                  </button>
                </form>

                {/* Request UID Change */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    startTransition(async () => {
                      const r = await requestUidChangeAction({
                        requested_uid: newUid,
                        reason: uidReason,
                      });
                      if (r.ok) {
                        setNewUid("");
                        setUidReason("");
                      }
                      showToast(r.ok ? "ok" : "err", r.ok ? r.message! : r.error!);
                    });
                  }}
                  className="liquid-glass rounded-3xl p-5 space-y-3"
                >
                  <h3 className="flex items-center gap-2 text-sm font-black text-[#db2777]">
                    <KeyRound className="h-4 w-4" /> Request eFootball UID Change (Admin Approval)
                  </h3>
                  <input
                    required
                    value={newUid}
                    onChange={(e) => setNewUid(e.target.value)}
                    placeholder="New eFootball User ID"
                    className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-white/5 px-3 py-2 text-sm"
                  />
                  <input
                    value={uidReason}
                    onChange={(e) => setUidReason(e.target.value)}
                    placeholder="Reason (optional)"
                    className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-white/5 px-3 py-2 text-xs"
                  />
                  <button
                    type="submit"
                    disabled={isPending}
                    className="rounded-xl bg-[#db2777] px-4 py-2 text-xs font-black text-white"
                  >
                    Send UID Request
                  </button>
                  {myUidRequests.length > 0 && (
                    <div className="pt-2 text-xs text-slate-500">
                      Latest request: <strong>{myUidRequests[0].requested_uid}</strong> ({myUidRequests[0].status})
                    </div>
                  )}
                </form>

                <button
                  onClick={() => startTransition(() => signOutAction())}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#dc2626] py-3 text-xs font-black text-white shadow-lg"
                >
                  <LogOut className="h-4 w-4" /> Sign Out
                </button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* BPC-STYLE CLUB FOOTER ON EVERY PAGE */}
        <ClubFooter onNavigate={handleNavigate} />
      </main>

      {/* FLOATING BOTTOM DOCK — 60fps Spring Active Pill + Tactile Circular Submit Orb */}
      <nav className="fixed bottom-3.5 left-1/2 z-40 flex w-[94%] max-w-md -translate-x-1/2 items-center justify-around rounded-full bg-[#070E1F]/92 px-2.5 py-2 text-white shadow-[0_16px_44px_rgba(0,0,0,0.48),inset_0_1px_0_rgba(255,255,255,0.12)] border border-white/[0.1] backdrop-blur-2xl">
        {[
          { id: "home", label: "Home", icon: Home },
          { id: "leaderboard", label: "Leaderboard", icon: Trophy },
          { id: "submit", label: "Submit", icon: Plus, center: true },
          { id: "matches", label: "Matches", icon: Swords },
          { id: "tournaments", label: "Tournaments", icon: Flame },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          if (item.center) {
            return (
              <motion.button
                key={item.id}
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                transition={{ type: "spring", stiffness: 420, damping: 24 }}
                onClick={() => handleNavigate(item.id)}
                className="-mt-8 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-tr from-[#059669] via-[#0EA5E9] to-[#6366F1] text-white shadow-[0_8px_28px_rgba(14,165,233,0.55)] ring-4 ring-[#070E1F]"
                aria-label="Submit Score"
                title="Submit Score"
              >
                <Plus className="h-7 w-7 stroke-[2.5]" />
              </motion.button>
            );
          }
          return (
            <motion.button
              key={item.id}
              whileTap={{ scale: 0.92 }}
              onClick={() => handleNavigate(item.id)}
              className={`relative flex min-w-[58px] flex-col items-center gap-0.5 rounded-full px-2.5 py-1.5 text-[10px] font-semibold transition-colors ${
                active ? "text-amber-300" : "text-slate-400 hover:text-white"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="aefc-dock-active-pill"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className="absolute inset-0 -z-10 rounded-full bg-white/[0.11] border border-white/[0.08]"
                />
              )}
              <Icon className="h-[18px] w-[18px]" />
              <span className="leading-none">{item.label}</span>
            </motion.button>
          );
        })}
      </nav>

      {/* SLEEK 3-LINE MORE SIDE DRAWER (H2H, Performance, Rules, About AEFC, My Profile) */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
          >
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="ml-auto flex h-full w-72 max-w-[85vw] flex-col justify-between bg-[#0f1b3d]/95 p-5 text-white shadow-2xl border-l border-white/15 backdrop-blur-2xl"
            >
              <div>
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2.5">
                    <img
                      src="/club-logo.jpg"
                      alt="AEFC"
                      className="h-9 w-9 rounded-full border border-amber-400 object-cover"
                    />
                    <div>
                      <div className="text-sm font-extrabold text-white">AEFC Menu</div>
                      <div className="text-[10px] font-semibold text-sky-300">More Options</div>
                    </div>
                  </div>
                  <button
                    onClick={() => setDrawerOpen(false)}
                    className="rounded-xl bg-white/10 p-1.5 text-slate-200 hover:bg-white/20"
                    aria-label="Close Menu"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-5 space-y-2.5">
                  {[
                    {
                      id: "h2h",
                      label: "Head to Head (H2H)",
                      desc: "Compare any 2 players & rivalries",
                      icon: ArrowLeftRight,
                      grad: "from-[#0284c7] to-[#1d4ed8]",
                    },
                    {
                      id: "performance",
                      label: "Performance & Awards",
                      desc: "Podium, Golden Boot & Clean Sheets",
                      icon: BarChart3,
                      grad: "from-[#db2777] to-[#7c3aed]",
                    },
                    {
                      id: "rules",
                      label: "Club Rules",
                      desc: "League, awards & fair play policy",
                      icon: BookOpen,
                      grad: "from-[#064e3b] to-[#059669]",
                    },
                    {
                      id: "about",
                      label: "About AEFC",
                      desc: "Club story, Facebook & developer",
                      icon: Info,
                      grad: "from-[#78350f] to-[#b45309]",
                    },
                    {
                      id: "me",
                      label: "My Profile",
                      desc: "Your stats, avatar & UID request",
                      icon: User,
                      grad: "from-[#dc2626] to-[#e11d48]",
                    },
                  ].map((item) => {
                    const Icon = item.icon;
                    const active = tab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          handleNavigate(item.id);
                          setDrawerOpen(false);
                        }}
                        className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left transition ${
                          active
                            ? `bg-gradient-to-r ${item.grad} text-white shadow-lg ring-1 ring-amber-300/70`
                            : "bg-white/5 text-slate-200 hover:bg-white/15"
                        }`}
                      >
                        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${item.grad} text-white shadow`}>
                          <Icon className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-xs font-extrabold">{item.label}</div>
                          <div className="text-[10px] text-white/70">{item.desc}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-white/10 pt-3 text-center text-[10px] text-slate-400">
                Ashuganj eFootball Community • Season 2026–27
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MODALS */}
      {inspectPlayer && (
        <PlayerHistoryModal
          player={inspectPlayer}
          playersMap={pMap}
          matches={matches}
          onClose={() => setInspectPlayer(null)}
        />
      )}

      {posterMatch && pMap.get(posterMatch.home_player_id) && pMap.get(posterMatch.away_player_id) && (
        <ThrashingPosterModal
          match={posterMatch}
          home={pMap.get(posterMatch.home_player_id)!}
          away={pMap.get(posterMatch.away_player_id)!}
          onClose={() => setPosterMatch(null)}
        />
      )}

      {activeStory && standings.find((r) => r.player.id === activeStory.player.id) && (
        <StoryPosterModal
          row={standings.find((r) => r.player.id === activeStory.player.id)!}
          onClose={() => setActiveStory(null)}
        />
      )}

      {potmRow && (
        <PotmCardModal
          row={potmRow}
          onViewProfile={() => {
            setInspectPlayer(potmRow.player);
            setPotmRow(null);
          }}
          onClose={() => setPotmRow(null)}
        />
      )}

      <SubmitSuccessOverlay
        open={celebration.open}
        isWin={celebration.isWin}
        scoreline={celebration.scoreline}
        competition={celebration.competition}
        onClose={() => setCelebration((c) => ({ ...c, open: false }))}
      />
    </div>
  );
}
