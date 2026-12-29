"use client";

import { Trophy, Calendar, Users, Swords, Sparkles, ArrowRight } from "lucide-react";
import {
  MatchRecord,
  Profile,
  Tournament,
  computeStandings,
  parseTournamentMeta,
} from "@/lib/club-engine";

interface Props {
  tournaments: Tournament[];
  matches: MatchRecord[];
  profiles: Profile[];
  onQuickSubmitTournament: (tournamentId: string) => void;
}

const STYLE_COLORS: Record<string, string> = {
  BID: "from-[#78350f] via-[#b45309] to-[#eab308]",
  UCL: "from-[#0f1b3d] via-[#1d4ed8] to-[#0284c7]",
  SOLO: "from-[#064e3b] via-[#059669] to-[#10b981]",
  KNOCKOUT: "from-[#7f1d1d] via-[#dc2626] to-[#f43f5e]",
  "CO-OP": "from-[#581c87] via-[#7c3aed] to-[#db2777]",
  DUO: "from-[#831843] via-[#db2777] to-[#f472b6]",
  TRIO: "from-[#0c4a6e] via-[#0284c7] to-[#38bdf8]",
};

export function TournamentsView({
  tournaments,
  matches,
  profiles,
  onQuickSubmitTournament,
}: Props) {
  if (tournaments.length === 0) {
    return (
      <div className="rounded-3xl bg-gradient-to-br from-[#0f1b3d] to-[#7c3aed] p-8 text-center text-white shadow-xl">
        <Trophy className="mx-auto h-12 w-12 text-amber-400" />
        <h3 className="mt-3 text-xl font-black">No Active Tournaments Yet</h3>
        <p className="mt-1 text-xs text-purple-100">
          Once an Admin launches a Solo, BID, UCL, Co-op, Duo, or Trio tournament, live Group
          Tables, Auto-Toss Fixtures, and Standings will appear right here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {tournaments.map((t) => {
        const meta = parseTournamentMeta(t);
        const grad =
          STYLE_COLORS[meta.styleLabel.toUpperCase()] ||
          STYLE_COLORS[t.format.toUpperCase()] ||
          "from-[#0f1b3d] to-[#7c3aed]";
        const tMatches = matches.filter((m) => m.tournament_id === t.id && m.status === "approved");
        const tStandings = computeStandings(profiles, tMatches, false).filter((r) => r.played > 0);

        return (
          <div
            key={t.id}
            className="overflow-hidden rounded-3xl bg-white dark:bg-[#0f1b3d]/95 shadow-xl border border-slate-200 dark:border-white/10"
          >
            {/* Tournament Header */}
            <div className={`bg-gradient-to-r ${grad} p-5 text-white`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider">
                      {meta.styleLabel}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase ${
                        t.status === "live"
                          ? "bg-emerald-400 text-[#0f1b3d]"
                          : t.status === "upcoming"
                          ? "bg-amber-300 text-[#0f1b3d]"
                          : "bg-slate-200 text-slate-800"
                      }`}
                    >
                      {t.status}
                    </span>
                  </div>
                  <h3 className="mt-2 text-xl font-black tracking-tight">{t.name}</h3>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-white/85">
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" /> {t.max_players} Teams/Players
                    </span>
                    {t.budget_or_prize && (
                      <span className="inline-flex items-center gap-1 font-bold text-amber-200">
                        <Sparkles className="h-3.5 w-3.5" /> {t.budget_or_prize}
                      </span>
                    )}
                  </div>
                </div>

                {t.status !== "completed" && (
                  <button
                    onClick={() => onQuickSubmitTournament(t.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-[#0f1b3d] shadow-lg transition hover:bg-amber-300"
                  >
                    Submit Match <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-5 p-5">
              {/* Auto-Tossed Groups */}
              {meta.groups.length > 0 && (
                <div>
                  <h4 className="mb-2.5 flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#7c3aed] dark:text-purple-300">
                    <Users className="h-4 w-4" /> Official Auto-Toss Groups
                  </h4>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {meta.groups.map((g) => (
                      <div
                        key={g.name}
                        className="rounded-2xl bg-slate-50 dark:bg-white/5 p-3.5 border border-purple-200 dark:border-purple-400/20"
                      >
                        <div className="mb-2 text-xs font-black text-[#0f1b3d] dark:text-amber-300">
                          {g.name}
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {g.members.map((m, idx) => (
                            <span
                              key={`${g.name}-${idx}`}
                              className="rounded-lg bg-white dark:bg-[#0f1b3d] px-2.5 py-1 text-xs font-bold text-slate-700 dark:text-slate-200 shadow-sm border border-slate-200 dark:border-white/10"
                            >
                              {idx + 1}. {m}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Upcoming Auto-Toss Fixtures */}
              {meta.fixtures.length > 0 && (
                <div>
                  <h4 className="mb-2.5 flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#0284c7] dark:text-sky-300">
                    <Calendar className="h-4 w-4" /> Upcoming Fixtures (Auto-Toss Draw)
                  </h4>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {meta.fixtures.map((f, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between rounded-xl bg-sky-50/80 dark:bg-sky-900/20 px-3.5 py-2.5 text-xs border border-sky-200 dark:border-sky-400/20"
                      >
                        <span className="font-bold text-[#0f1b3d] dark:text-white">{f.home}</span>
                        <span className="rounded-md bg-[#dc2626] px-2 py-0.5 text-[10px] font-black text-white">
                          VS
                        </span>
                        <span className="font-bold text-[#0f1b3d] dark:text-white">{f.away}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Live Tournament Points Table */}
              <div>
                <h4 className="mb-2.5 flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#064e3b] dark:text-emerald-300">
                  <Swords className="h-4 w-4" /> Live Tournament Standings ({tMatches.length} Played)
                </h4>
                {tStandings.length === 0 ? (
                  <p className="rounded-xl bg-slate-50 dark:bg-white/5 p-3 text-xs text-slate-500 dark:text-slate-300">
                    No approved tournament matches yet. Select this tournament from the Submit tab to record
                    your match and update the live standings.
                  </p>
                ) : (
                  <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-white/10">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#0f1b3d] text-[10px] uppercase text-amber-300">
                        <tr>
                          <th className="px-3 py-2">#</th>
                          <th className="px-3 py-2">Player</th>
                          <th className="px-2 py-2 text-center">P</th>
                          <th className="px-2 py-2 text-center">W</th>
                          <th className="px-2 py-2 text-center">D</th>
                          <th className="px-2 py-2 text-center">L</th>
                          <th className="px-2 py-2 text-center">GD</th>
                          <th className="px-3 py-2 text-right">PTS</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                        {tStandings.map((r, i) => (
                          <tr key={r.player.id} className="bg-white dark:bg-transparent">
                            <td className="px-3 py-2 font-black text-slate-500">{i + 1}</td>
                            <td className="px-3 py-2 font-bold text-[#0f1b3d] dark:text-white">
                              {r.player.player_name}
                            </td>
                            <td className="px-2 py-2 text-center">{r.played}</td>
                            <td className="px-2 py-2 text-center text-emerald-600 font-bold">{r.won}</td>
                            <td className="px-2 py-2 text-center">{r.drawn}</td>
                            <td className="px-2 py-2 text-center text-red-500">{r.lost}</td>
                            <td className="px-2 py-2 text-center font-semibold">
                              {r.gd >= 0 ? `+${r.gd}` : r.gd}
                            </td>
                            <td className="px-3 py-2 text-right font-black text-[#064e3b] dark:text-amber-300">
                              {r.pts}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {meta.notes && (
                <p className="text-xs italic text-slate-500 dark:text-slate-300">
                  Rules Note: {meta.notes}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
