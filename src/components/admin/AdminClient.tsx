"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  Shield,
  Check,
  X,
  Trash2,
  Trophy,
  Megaphone,
  ArrowLeft,
  Shuffle,
  Users,
  KeyRound,
  Activity,
} from "lucide-react";
import {
  MatchRecord,
  Profile,
  Tournament,
  encodeTournamentMeta,
  formatMatchDateTime,
  generateAutoTossDraw,
  parseTournamentMeta,
  UidChangeRequest,
} from "@/lib/club-engine";
import {
  adminCreateAnnouncementAction,
  adminCreateTournamentAction,
  adminModerateMatchAction,
  adminModerateUidAction,
  adminUpdateTournamentStatusAction,
} from "@/app/actions/club-actions";

interface AuditLog {
  id: number;
  action: string;
  target_table: string;
  created_at: string;
}

interface Props {
  profiles: Profile[];
  matches: MatchRecord[];
  uidRequests: UidChangeRequest[];
  tournaments: Tournament[];
  auditLogs: AuditLog[];
}

const TOURNAMENT_STYLES = [
  { label: "Solo", dbFormat: "solo" as const },
  { label: "BID", dbFormat: "bid" as const },
  { label: "UCL", dbFormat: "ucl" as const },
  { label: "Co-op", dbFormat: "solo" as const },
  { label: "Duo", dbFormat: "solo" as const },
  { label: "Trio", dbFormat: "solo" as const },
  { label: "Knockout", dbFormat: "knockout" as const },
  { label: "Custom", dbFormat: "solo" as const },
];

export function AdminClient({ profiles, matches, uidRequests, tournaments, auditLogs }: Props) {
  const [tab, setTab] = useState<"matches" | "tournaments" | "uids" | "announce" | "logs">("matches");
  const [isPending, startTransition] = useTransition();
  const [toast, setToast] = useState<string | null>(null);

  const pMap = new Map(profiles.map((p) => [p.id, p]));

  // Announcement state
  const [annTitle, setAnnTitle] = useState("");
  const [annBody, setAnnBody] = useState("");
  const [annBadge, setAnnBadge] = useState("OFFICIAL NOTICE");

  // Tournament Studio State
  const [tName, setTName] = useState("");
  const [tStyle, setTStyle] = useState("BID");
  const [customStyle, setCustomStyle] = useState("");
  const [tMaxPlayers, setTMaxPlayers] = useState(12);
  const [tGroupCount, setTGroupCount] = useState(2);
  const [tPrize, setTPrize] = useState("");
  const [tNotes, setTNotes] = useState("");
  const [selectedPlayerIds, setSelectedPlayerIds] = useState<string[]>([]);
  const [customTeamsText, setCustomTeamsText] = useState("");
  const [drawPreview, setDrawPreview] = useState<{
    groups: { name: string; members: string[] }[];
    fixtures: { round: string; home: string; away: string }[];
  } | null>(null);

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  }

  function togglePlayer(id: string) {
    setSelectedPlayerIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function handleAutoToss() {
    const pickedNames = selectedPlayerIds
      .map((id) => pMap.get(id)?.player_name)
      .filter(Boolean) as string[];
    const extraTeams = customTeamsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const pool = [...pickedNames, ...extraTeams];
    if (pool.length < 2) {
      notify("Select at least 2 players or type custom team names (comma separated) to Auto Toss!");
      return;
    }
    const result = generateAutoTossDraw(pool, tGroupCount);
    setDrawPreview(result);
    notify(`🎲 Auto Toss complete! ${pool.length} teams drawn into ${result.groups.length} group(s).`);
  }

  function handleCreateTournament(e: React.FormEvent) {
    e.preventDefault();
    const styleObj = TOURNAMENT_STYLES.find((s) => s.label === tStyle) ?? TOURNAMENT_STYLES[0];
    const finalStyleLabel = tStyle === "Custom" && customStyle.trim() ? customStyle.trim() : tStyle;
    const encoded = encodeTournamentMeta({
      styleLabel: finalStyleLabel,
      groupCount: drawPreview?.groups.length ?? tGroupCount,
      groups: drawPreview?.groups ?? [],
      fixtures: drawPreview?.fixtures ?? [],
      notes: tNotes.trim(),
    });

    startTransition(async () => {
      const res = await adminCreateTournamentAction({
        name: tName,
        format: styleObj.dbFormat,
        max_players: tMaxPlayers,
        budget_or_prize: tPrize,
        rules_summary: encoded,
      });
      if (res.ok) {
        setTName("");
        setTPrize("");
        setTNotes("");
        setDrawPreview(null);
        setSelectedPlayerIds([]);
        setCustomTeamsText("");
        notify("🏆 Tournament launched! Users can now select it in Submit Match.");
      } else {
        notify(res.error ?? "Failed to create tournament");
      }
    });
  }

  const pendingMatches = matches.filter((m) => m.status === "pending");
  const approvedMatches = matches.filter((m) => m.status === "approved");

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070d1f] px-4 py-6 text-slate-900 dark:text-white">
      <div className="mx-auto max-w-5xl space-y-5">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-gradient-to-r from-[#0f1b3d] via-[#7c3aed] to-[#db2777] p-5 text-white shadow-xl">
          <div className="flex items-center gap-3">
            <Shield className="h-8 w-8 text-amber-300" />
            <div>
              <h1 className="text-xl font-black">AEFC Admin Command Center</h1>
              <p className="text-xs text-amber-200">
                Approve Matches • Tournament Studio + Auto Toss • UID Requests • Announcements
              </p>
            </div>
          </div>
          <Link
            href="/app"
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-4 py-2 text-xs font-black text-white hover:bg-white/25"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Portal
          </Link>
        </div>

        {toast && (
          <div className="rounded-2xl bg-[#064e3b] px-4 py-3 text-xs font-bold text-amber-300 shadow-lg">
            {toast}
          </div>
        )}

        {/* Multi-Color Admin Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: "matches", label: `Matches (${pendingMatches.length} Pending)`, color: "bg-[#0284c7]" },
            { id: "tournaments", label: `Tournament Studio (${tournaments.length})`, color: "bg-[#7c3aed]" },
            { id: "uids", label: `UID Requests (${uidRequests.filter((u) => u.status === "pending").length})`, color: "bg-[#db2777]" },
            { id: "announce", label: "Announcements", color: "bg-[#064e3b]" },
            { id: "logs", label: "Audit Logs", color: "bg-[#78350f]" },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id as typeof tab)}
              className={`rounded-xl px-4 py-2 text-xs font-black transition ${
                tab === item.id
                  ? `${item.color} text-white shadow-lg`
                  : "bg-white dark:bg-white/10 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-white/10"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* TAB 1: MATCHES */}
        {tab === "matches" && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-white dark:bg-[#0f1b3d] p-5 shadow-md border border-slate-200 dark:border-white/10">
              <h2 className="text-sm font-black text-[#dc2626] dark:text-amber-300">
                Pending Match Approvals ({pendingMatches.length})
              </h2>
              <div className="mt-3 space-y-2.5">
                {pendingMatches.length === 0 && (
                  <p className="text-xs text-slate-500">No pending matches.</p>
                )}
                {pendingMatches.map((m) => (
                  <div
                    key={m.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 dark:bg-white/5 p-3 border border-slate-200 dark:border-white/10"
                  >
                    <div>
                      <div className="text-sm font-black">
                        {pMap.get(m.home_player_id)?.player_name ?? "Home"} {m.home_goals} -{" "}
                        {m.away_goals} {pMap.get(m.away_player_id)?.player_name ?? "Away"}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-300">
                        {m.competition} • {formatMatchDateTime(m.played_at)}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        disabled={isPending}
                        onClick={() =>
                          startTransition(async () => {
                            const r = await adminModerateMatchAction(m.id, "approved");
                            notify(r.ok ? "Match Approved!" : r.error ?? "Failed");
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
                      >
                        <Check className="h-3.5 w-3.5" /> Approve
                      </button>
                      <button
                        disabled={isPending}
                        onClick={() =>
                          startTransition(async () => {
                            const r = await adminModerateMatchAction(m.id, "rejected");
                            notify(r.ok ? "Match Rejected" : r.error ?? "Failed");
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white"
                      >
                        <X className="h-3.5 w-3.5" /> Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-white dark:bg-[#0f1b3d] p-5 shadow-md border border-slate-200 dark:border-white/10">
              <h2 className="text-sm font-black text-[#064e3b] dark:text-emerald-300">
                Approved Matches ({approvedMatches.length})
              </h2>
              <div className="mt-3 space-y-2 max-h-96 overflow-y-auto">
                {approvedMatches.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between rounded-xl bg-slate-50 dark:bg-white/5 px-3 py-2 text-xs"
                  >
                    <span>
                      <strong>{pMap.get(m.home_player_id)?.player_name}</strong> {m.home_goals}–
                      {m.away_goals} <strong>{pMap.get(m.away_player_id)?.player_name}</strong>{" "}
                      <span className="text-slate-500">({m.competition})</span>
                    </span>
                    <button
                      disabled={isPending}
                      onClick={() =>
                        startTransition(async () => {
                          const r = await adminModerateMatchAction(m.id, "delete");
                          notify(r.ok ? "Match deleted" : r.error ?? "Failed");
                        })
                      }
                      className="rounded-lg bg-red-500/15 p-1.5 text-red-500 hover:bg-red-500/25"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: TOURNAMENT STUDIO + AUTO TOSS */}
        {tab === "tournaments" && (
          <div className="space-y-5">
            <form
              onSubmit={handleCreateTournament}
              className="rounded-3xl bg-white dark:bg-[#0f1b3d] p-6 shadow-xl border-2 border-[#7c3aed]/40 space-y-4"
            >
              <div className="flex items-center gap-2 text-[#7c3aed] dark:text-amber-300">
                <Trophy className="h-5 w-5" />
                <h2 className="text-base font-black">
                  Create Custom Tournament &amp; Auto-Toss Draw
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-bold">Tournament Name</label>
                  <input
                    required
                    value={tName}
                    onChange={(e) => setTName(e.target.value)}
                    placeholder="e.g. AEFC Mega BID Season 5"
                    className="mt-1 w-full rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-white/5 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold">Prize / Auction Budget</label>
                  <input
                    value={tPrize}
                    onChange={(e) => setTPrize(e.target.value)}
                    placeholder="e.g. 500M Budget / Champion Trophy"
                    className="mt-1 w-full rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-white/5 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              {/* Style Selector */}
              <div>
                <label className="text-xs font-bold">Tournament Style / Format</label>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {TOURNAMENT_STYLES.map((s) => (
                    <button
                      type="button"
                      key={s.label}
                      onClick={() => setTStyle(s.label)}
                      className={`rounded-xl px-3.5 py-1.5 text-xs font-black transition ${
                        tStyle === s.label
                          ? "bg-[#7c3aed] text-white shadow"
                          : "bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
                {tStyle === "Custom" && (
                  <input
                    value={customStyle}
                    onChange={(e) => setCustomStyle(e.target.value)}
                    placeholder="Enter custom style name (e.g. 4v4 Squad War)"
                    className="mt-2 w-full rounded-xl border border-purple-400 bg-purple-50 dark:bg-white/5 px-3 py-2 text-xs"
                  />
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold">Total Teams / Players (e.g. 8, 12, 16)</label>
                  <input
                    type="number"
                    min={2}
                    max={128}
                    value={tMaxPlayers}
                    onChange={(e) => setTMaxPlayers(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-white/5 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold">Number of Groups (1–4)</label>
                  <select
                    value={tGroupCount}
                    onChange={(e) => setTGroupCount(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-white/5 px-3 py-2 text-sm"
                  >
                    <option value={1}>1 Group / Direct Solo Draw</option>
                    <option value={2}>2 Groups (Group A &amp; B)</option>
                    <option value={3}>3 Groups (Group A, B &amp; C)</option>
                    <option value={4}>4 Groups (Group A, B, C &amp; D)</option>
                  </select>
                </div>
              </div>

              {/* Participant Picker for Auto Toss */}
              <div className="rounded-2xl bg-slate-50 dark:bg-white/5 p-4 border border-slate-200 dark:border-white/10">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs font-black text-[#0284c7] dark:text-sky-300">
                    <Users className="h-4 w-4" /> Select Players for Auto Toss ({selectedPlayerIds.length} picked)
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedPlayerIds(profiles.map((p) => p.id))}
                    className="text-[11px] font-bold text-[#7c3aed] underline"
                  >
                    Select All
                  </button>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5 max-h-36 overflow-y-auto">
                  {profiles.map((p) => {
                    const active = selectedPlayerIds.includes(p.id);
                    return (
                      <button
                        type="button"
                        key={p.id}
                        onClick={() => togglePlayer(p.id)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                          active
                            ? "bg-[#064e3b] text-amber-300 shadow"
                            : "bg-white dark:bg-[#0f1b3d] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-white/10"
                        }`}
                      >
                        {p.player_name}
                      </button>
                    );
                  })}
                </div>
                <input
                  value={customTeamsText}
                  onChange={(e) => setCustomTeamsText(e.target.value)}
                  placeholder="Optional custom BID/Co-op team names (comma separated): Team Alpha, Real Ashuganj..."
                  className="mt-3 w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-[#0f1b3d] px-3 py-2 text-xs"
                />

                <button
                  type="button"
                  onClick={handleAutoToss}
                  className="mt-3 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-2 text-xs font-black text-[#0f1b3d] shadow-md hover:brightness-110"
                >
                  <Shuffle className="h-4 w-4" /> 🎲 Auto Toss &amp; Generate Groups / Fixtures
                </button>

                {drawPreview && (
                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {drawPreview.groups.map((g) => (
                      <div key={g.name} className="rounded-xl bg-white dark:bg-[#0f1b3d] p-3 border border-amber-400/40">
                        <div className="text-xs font-black text-[#7c3aed] dark:text-amber-300">{g.name}</div>
                        <div className="mt-1 text-xs text-slate-600 dark:text-slate-200">
                          {g.members.join(" • ")}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <input
                value={tNotes}
                onChange={(e) => setTNotes(e.target.value)}
                placeholder="Short tournament note / deadline (optional)"
                className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-white/5 px-3 py-2 text-xs"
              />

              <button
                type="submit"
                disabled={isPending}
                className="w-full rounded-xl bg-gradient-to-r from-[#7c3aed] to-[#db2777] py-3 text-sm font-black text-white shadow-lg hover:brightness-110"
              >
                {isPending ? "Launching..." : "🚀 Launch Tournament Live"}
              </button>
            </form>

            {/* Existing Tournaments */}
            <div className="rounded-2xl bg-white dark:bg-[#0f1b3d] p-5 shadow-md border border-slate-200 dark:border-white/10">
              <h3 className="text-sm font-black">Launched Tournaments</h3>
              <div className="mt-3 space-y-2">
                {tournaments.map((t) => {
                  const meta = parseTournamentMeta(t);
                  return (
                    <div
                      key={t.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 dark:bg-white/5 p-3 text-xs"
                    >
                      <div>
                        <span className="font-black">{t.name}</span>{" "}
                        <span className="rounded bg-purple-600 px-1.5 py-0.5 text-[10px] text-white">
                          {meta.styleLabel}
                        </span>
                      </div>
                      <div className="flex gap-1.5">
                        {(["live", "upcoming", "completed"] as const).map((st) => (
                          <button
                            key={st}
                            onClick={() =>
                              startTransition(async () => {
                                const r = await adminUpdateTournamentStatusAction(t.id, st);
                                notify(r.ok ? `Marked as ${st}` : r.error ?? "Failed");
                              })
                            }
                            className={`rounded-lg px-2.5 py-1 text-[10px] font-black uppercase ${
                              t.status === st
                                ? "bg-emerald-600 text-white"
                                : "bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-slate-300"
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: UID REQUESTS */}
        {tab === "uids" && (
          <div className="rounded-2xl bg-white dark:bg-[#0f1b3d] p-5 shadow-md space-y-3">
            <h2 className="flex items-center gap-2 text-sm font-black text-[#db2777]">
              <KeyRound className="h-4 w-4" /> eFootball UID Change Requests
            </h2>
            {uidRequests.length === 0 && <p className="text-xs text-slate-500">No UID requests.</p>}
            {uidRequests.map((u) => (
              <div
                key={u.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 dark:bg-white/5 p-3 text-xs"
              >
                <div>
                  <strong>{pMap.get(u.player_id)?.player_name}</strong>: {u.current_uid} →{" "}
                  <span className="font-black text-emerald-600">{u.requested_uid}</span> ({u.status})
                </div>
                {u.status === "pending" && (
                  <div className="flex gap-2">
                    <button
                      onClick={() =>
                        startTransition(async () => {
                          const r = await adminModerateUidAction(u.id, "approved");
                          notify(r.ok ? "UID Approved!" : r.error ?? "Failed");
                        })
                      }
                      className="rounded-lg bg-emerald-600 px-3 py-1 font-bold text-white"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() =>
                        startTransition(async () => {
                          const r = await adminModerateUidAction(u.id, "rejected");
                          notify(r.ok ? "UID Rejected" : r.error ?? "Failed");
                        })
                      }
                      className="rounded-lg bg-red-600 px-3 py-1 font-bold text-white"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* TAB 4: ANNOUNCEMENTS */}
        {tab === "announce" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              startTransition(async () => {
                const r = await adminCreateAnnouncementAction({
                  title: annTitle,
                  body: annBody,
                  badge: annBadge,
                });
                if (r.ok) {
                  setAnnTitle("");
                  setAnnBody("");
                  notify("Announcement published!");
                } else {
                  notify(r.error ?? "Failed");
                }
              });
            }}
            className="rounded-2xl bg-white dark:bg-[#0f1b3d] p-5 shadow-md space-y-3"
          >
            <h2 className="flex items-center gap-2 text-sm font-black text-[#064e3b] dark:text-emerald-300">
              <Megaphone className="h-4 w-4" /> Publish Club Announcement
            </h2>
            <input
              required
              value={annBadge}
              onChange={(e) => setAnnBadge(e.target.value)}
              placeholder="Badge (e.g. OFFICIAL NOTICE)"
              className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-white/5 px-3 py-2 text-xs"
            />
            <input
              required
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              placeholder="Announcement Title"
              className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-white/5 px-3 py-2 text-sm"
            />
            <textarea
              required
              rows={3}
              value={annBody}
              onChange={(e) => setAnnBody(e.target.value)}
              placeholder="Announcement details..."
              className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-white/5 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              disabled={isPending}
              className="rounded-xl bg-[#064e3b] px-5 py-2.5 text-xs font-black text-amber-300"
            >
              Publish Announcement
            </button>
          </form>
        )}

        {/* TAB 5: AUDIT LOGS */}
        {tab === "logs" && (
          <div className="rounded-2xl bg-white dark:bg-[#0f1b3d] p-5 shadow-md space-y-2">
            <h2 className="flex items-center gap-2 text-sm font-black text-[#78350f] dark:text-amber-300">
              <Activity className="h-4 w-4" /> Security Audit Logs
            </h2>
            {auditLogs.map((l) => (
              <div
                key={l.id}
                className="flex items-center justify-between rounded-lg bg-slate-50 dark:bg-white/5 px-3 py-2 text-xs"
              >
                <span className="font-bold">
                  {l.action} <span className="text-slate-500">({l.target_table})</span>
                </span>
                <span className="text-[11px] text-slate-400">{formatMatchDateTime(l.created_at)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
