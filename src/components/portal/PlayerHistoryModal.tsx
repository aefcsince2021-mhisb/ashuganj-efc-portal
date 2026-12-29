"use client";

import { useMemo } from "react";
import { X, Swords, Skull, Heart } from "lucide-react";
import {
  MatchRecord,
  Profile,
  computeLeagueTable,
  computeRivalries,
} from "@/lib/club-engine";
import { PlayerAvatar } from "@/components/ui/PlayerAvatar";

export function PlayerHistoryModal({
  player,
  playersMap,
  matches,
  onClose,
}: {
  player: Profile;
  playersMap: Map<string, Profile>;
  matches: MatchRecord[];
  onClose: () => void;
}) {
  const row = useMemo(() => {
    const all = computeLeagueTable(Array.from(playersMap.values()), matches);
    const idx = all.findIndex((r) => r.player.id === player.id);
    return { data: all[idx], rank: idx + 1 };
  }, [player.id, playersMap, matches]);

  const rivalries = useMemo(
    () => computeRivalries(player.id, playersMap, matches),
    [player.id, playersMap, matches]
  );

  const history = matches.filter(
    (m) =>
      m.status === "approved" &&
      (m.home_player_id === player.id || m.away_player_id === player.id)
  );

  const stats = row.data;
  const total = Math.max(1, stats?.played ?? 0);
  const wDeg = ((stats?.wins ?? 0) / total) * 360;
  const dDeg = ((stats?.draws ?? 0) / total) * 360;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-2.5 backdrop-blur-md sm:items-center">
      <div className="glass-panel max-h-[88vh] w-full max-w-md overflow-hidden rounded-[2rem] border border-white/80 shadow-2xl dark:border-white/15">
        {/* Hero Header with Win-Rate Donut */}
        <div className="relative border-b border-slate-200/80 bg-gradient-to-br from-emerald-600/15 via-white/50 to-red-600/10 p-4 dark:border-white/10 dark:from-emerald-950/60 dark:via-black/70 dark:to-red-950/40">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <PlayerAvatar name={player.player_name} url={player.avatar_url} size="lg" />
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="rounded-md bg-red-600 px-1.5 py-0.5 text-[10px] font-black text-white">
                    #{row.rank}
                  </span>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white">
                    {player.player_name}
                  </h3>
                </div>
                <p className="mt-0.5 font-mono text-[10px] font-semibold text-slate-600 dark:text-zinc-400">
                  {player.efootball_user_id} • {player.device_name}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Win-Rate Donut Chart */}
              <div
                className="flex h-12 w-12 items-center justify-center rounded-full shadow-inner"
                style={{
                  background: `conic-gradient(#10B981 0deg ${wDeg}deg, #94A3B8 ${wDeg}deg ${
                    wDeg + dDeg
                  }deg, #F43F5E ${wDeg + dDeg}deg 360deg)`,
                }}
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[10px] font-black text-slate-900 dark:bg-[#080E0C] dark:text-white">
                  {stats?.winPct ?? 0}%
                </div>
              </div>
              <button
                onClick={onClose}
                className="rounded-full bg-slate-200/80 p-1.5 text-slate-700 hover:bg-slate-300 dark:bg-white/10 dark:text-zinc-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="max-h-[68vh] space-y-4 overflow-y-auto p-4">
          {/* 6 BPC-style KPI Cards */}
          {stats && (
            <div className="grid grid-cols-3 gap-2 text-center">
              <Kpi label="Matches" val={stats.played} accent="border-t-slate-500" />
              <Kpi label="Points" val={stats.pts} accent="border-t-amber-500" />
              <Kpi label="Clean Sheets" val={stats.cleanSheets} accent="border-t-emerald-500" />
              <Kpi label="W · D · L" val={`${stats.wins}·${stats.draws}·${stats.losses}`} accent="border-t-blue-500" />
              <Kpi label="Goals" val={`${stats.gf} - ${stats.ga}`} accent="border-t-red-500" />
              <Kpi label="Goal Diff" val={stats.gd > 0 ? `+${stats.gd}` : stats.gd} accent="border-t-purple-500" />
            </div>
          )}

          {/* Rivalries Card */}
          {(rivalries.mostPlayed || rivalries.nemesis || rivalries.favourite) && (
            <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-3 dark:border-white/10 dark:bg-black/45">
              <p className="mb-2 text-[10px] font-black uppercase tracking-wider text-emerald-700 dark:text-amber-400">
                Club Rivalries
              </p>
              <div className="space-y-1.5 text-xs">
                {rivalries.mostPlayed && (
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-slate-600 dark:text-zinc-400">
                      <Swords className="h-3.5 w-3.5 text-blue-500" /> Most Played
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {rivalries.mostPlayed.opp.player_name} ({rivalries.mostPlayed.played} MP)
                    </span>
                  </div>
                )}
                {rivalries.favourite && (
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-slate-600 dark:text-zinc-400">
                      <Heart className="h-3.5 w-3.5 text-emerald-500" /> Favourite Opponent
                    </span>
                    <span className="font-bold text-emerald-700 dark:text-emerald-400">
                      {rivalries.favourite.opp.player_name} ({rivalries.favourite.w}W)
                    </span>
                  </div>
                )}
                {rivalries.nemesis && (
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-slate-600 dark:text-zinc-400">
                      <Skull className="h-3.5 w-3.5 text-rose-500" /> Nemesis
                    </span>
                    <span className="font-bold text-rose-600 dark:text-rose-400">
                      {rivalries.nemesis.opp.player_name} ({rivalries.nemesis.l}L)
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Match History List */}
          <div>
            <p className="mb-2 text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              Match History ({history.length})
            </p>
            <div className="space-y-2">
              {history.length === 0 ? (
                <p className="py-5 text-center text-xs text-slate-500">No approved matches yet.</p>
              ) : (
                history.map((m) => {
                  const isHome = m.home_player_id === player.id;
                  const opp = playersMap.get(isHome ? m.away_player_id : m.home_player_id);
                  const myG = isHome ? m.home_goals : m.away_goals;
                  const oppG = isHome ? m.away_goals : m.home_goals;
                  const res = myG > oppG ? "W" : myG < oppG ? "L" : "D";
                  const badge =
                    res === "W"
                      ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300"
                      : res === "L"
                      ? "bg-rose-500/20 text-rose-700 dark:text-rose-300"
                      : "bg-slate-200 text-slate-700 dark:bg-white/15 dark:text-white";

                  return (
                    <div
                      key={m.id}
                      className="flex items-center justify-between rounded-2xl border border-slate-200/70 bg-white/80 px-3.5 py-2.5 dark:border-white/10 dark:bg-black/40"
                    >
                      <div>
                        <p className="text-xs font-bold text-slate-900 dark:text-white">
                          vs {opp?.player_name ?? "Unknown"}
                        </p>
                        <p className="text-[10px] text-slate-500 dark:text-zinc-400">
                          {m.competition} • {new Date(m.played_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-black text-slate-900 dark:text-white">
                          {myG} - {oppG}
                        </span>
                        <span className={`rounded-lg px-2 py-0.5 text-[10px] font-black ${badge}`}>
                          {res}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Kpi({ label, val, accent }: { label: string; val: string | number; accent: string }) {
  return (
    <div className={`rounded-2xl border border-slate-200/80 border-t-2 ${accent} bg-white/85 p-2 shadow-sm dark:border-white/10 dark:bg-black/45`}>
      <p className="text-sm font-black text-slate-900 dark:text-white">{val}</p>
      <p className="text-[9px] font-bold uppercase text-slate-500 dark:text-zinc-400">{label}</p>
    </div>
  );
}
