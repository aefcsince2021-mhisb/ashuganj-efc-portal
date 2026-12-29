"use client";

import { useRef, useState } from "react";
import { toPng } from "html-to-image";
import { Download, X, Sparkles, Cloud, Loader2 } from "lucide-react";
import { MatchRecord, Profile, formatMatchDate, getThrashingHeadlines } from "@/lib/club-engine";
import { PlayerAvatar } from "@/components/ui/PlayerAvatar";

interface Props {
  match: MatchRecord;
  home: Profile;
  away: Profile;
  onClose: () => void;
}

export function ThrashingPosterModal({ match, home, away, onClose }: Props) {
  const posterRef = useRef<HTMLDivElement>(null);
  const homeWon = match.home_goals >= match.away_goals;
  const winner = homeWon ? home : away;
  const loser = homeWon ? away : home;
  const wGoals = Math.max(match.home_goals, match.away_goals);
  const lGoals = Math.min(match.home_goals, match.away_goals);

  const headlines = getThrashingHeadlines(winner.player_name, loser.player_name, wGoals, lGoals);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [downloading, setDownloading] = useState(false);
  const [apiMsg, setApiMsg] = useState<string | null>(null);
  const [apiBusy, setApiBusy] = useState<string | null>(null);

  async function handleDownload() {
    if (!posterRef.current) return;
    setDownloading(true);
    try {
      const url = await toPng(posterRef.current, { pixelRatio: 2.5, cacheBust: true });
      const a = document.createElement("a");
      a.download = `AEFC-Match-Poster-${winner.player_name}-${wGoals}-${lGoals}.png`;
      a.href = url;
      a.click();
    } finally {
      setDownloading(false);
    }
  }

  async function handleCloudRender(provider: "canva" | "bannerbear" | "placid") {
    setApiBusy(provider);
    setApiMsg(null);
    try {
      const res = await fetch("/api/posters/render", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider,
          winner: winner.player_name,
          loser: loser.player_name,
          winnerGoals: wGoals,
          loserGoals: lGoals,
          headline: headlines[selectedIdx],
          competition: match.competition,
        }),
      });
      const data = await res.json();
      if (data.imageUrl) {
        window.open(data.imageUrl, "_blank");
        setApiMsg(`${provider.toUpperCase()} poster generated!`);
      } else if (data.editUrl) {
        window.open(data.editUrl, "_blank");
        setApiMsg("Opened in Canva!");
      } else {
        setApiMsg(data.message || `${provider.toUpperCase()} integration ready.`);
      }
    } catch {
      setApiMsg("Could not reach poster API.");
    } finally {
      setApiBusy(null);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-md overflow-y-auto">
      <div className="w-full max-w-lg rounded-3xl bg-[#0f1b3d] p-4 text-white shadow-2xl border border-amber-400/40 my-auto">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-amber-400" />
            <h3 className="text-sm font-black tracking-wide">AEFC Pro Stadium Poster Studio</h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-full bg-white/10 p-1.5 hover:bg-white/20"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* GORGEOUS NIGHT STADIUM POSTER CANVAS */}
        <div
          ref={posterRef}
          className="relative overflow-hidden rounded-2xl bg-[#071026] text-white shadow-2xl border-2 border-amber-400/60"
        >
          {/* Stadium Night Sky + Floodlight Beams + Pitch & Goal Net SVG */}
          <svg
            viewBox="0 0 600 440"
            className="absolute inset-0 h-full w-full object-cover"
            preserveAspectRatio="xMidYMid slice"
          >
            <defs>
              <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#09122c" />
                <stop offset="52%" stopColor="#1e1b4b" />
                <stop offset="100%" stopColor="#064e3b" />
              </linearGradient>
              <linearGradient id="beamL" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="beamR" x1="1" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#facc15" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#facc15" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="grass" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#047857" />
                <stop offset="100%" stopColor="#022c22" />
              </linearGradient>
            </defs>
            <rect width="600" height="440" fill="url(#sky)" />
            {/* Floodlight Towers & Beams */}
            <polygon points="40,15 320,270 150,295" fill="url(#beamL)" />
            <polygon points="560,15 280,270 450,295" fill="url(#beamR)" />
            <circle cx="45" cy="18" r="10" fill="#e0f2fe" />
            <circle cx="555" cy="18" r="10" fill="#fef08a" />
            {/* Stadium Stands Arch */}
            <path d="M0 240 Q300 165 600 240 L600 285 L0 285 Z" fill="#0f172a" opacity="0.85" />
            {/* Emerald Stadium Pitch */}
            <rect x="0" y="275" width="600" height="165" fill="url(#grass)" />
            <line x1="0" y1="295" x2="600" y2="295" stroke="rgba(255,255,255,0.28)" strokeWidth="2" />
            {/* Goalpost & Net on Right Side (Lost Opponent GK Zone) */}
            <rect
              x="405"
              y="220"
              width="165"
              height="95"
              fill="rgba(255,255,255,0.08)"
              stroke="#ffffff"
              strokeWidth="4"
            />
            <path
              d="M425 220 V315 M445 220 V315 M465 220 V315 M485 220 V315 M505 220 V315 M525 220 V315 M545 220 V315 M405 240 H570 M405 260 H570 M405 280 H570 M405 300 H570"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="1"
            />
            {/* Glowing Goal Shot Trajectory Arc from Winner (Left) into Net (Right) */}
            <path
              d="M170 295 Q310 185 450 258"
              fill="none"
              stroke="#facc15"
              strokeWidth="4"
              strokeDasharray="8 6"
            />
            <circle cx="452" cy="258" r="11" fill="#ffffff" stroke="#facc15" strokeWidth="3" />
          </svg>

          {/* Foreground Content */}
          <div className="relative z-10 p-5">
            {/* Top Crest & Competition Row */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <img
                  src="/club-logo.jpg"
                  alt="AEFC"
                  className="h-9 w-9 rounded-full border-2 border-amber-400 object-cover shadow"
                />
                <div>
                  <div className="text-[11px] font-black tracking-widest text-amber-300">
                    ASHUGANJ eFC
                  </div>
                  <div className="text-[10px] font-semibold text-sky-200">
                    {match.competition} • {formatMatchDate(match.played_at)}
                  </div>
                </div>
              </div>
              <span className="rounded-full bg-red-600 px-3 py-1 text-[10px] font-black uppercase tracking-widest shadow">
                FULL TIME
              </span>
            </div>

            {/* Headline Banner */}
            <div className="mt-4 rounded-xl bg-black/55 px-3.5 py-2.5 text-center backdrop-blur-sm border border-amber-400/40">
              <p className="text-sm font-black leading-snug text-amber-300">
                {headlines[selectedIdx]}
              </p>
            </div>

            {/* Winner (Scoring Goal) vs Lost Opponent (GK Zone) */}
            <div className="mt-6 grid grid-cols-3 items-end gap-2 text-center">
              {/* Winner Striker Spotlight */}
              <div className="flex flex-col items-center">
                <span className="mb-1.5 rounded-full bg-emerald-400 px-2.5 py-0.5 text-[9px] font-black uppercase text-[#0f1b3d]">
                  ⚽ GOAL SCORER • WIN
                </span>
                <div className="rounded-full p-1 bg-gradient-to-tr from-amber-400 via-emerald-400 to-sky-400 shadow-[0_0_24px_rgba(250,204,21,0.7)]">
                  <PlayerAvatar name={winner.player_name} avatarUrl={winner.avatar_url} size="lg" />
                </div>
                <div className="mt-2 rounded-lg bg-[#064e3b]/90 px-2.5 py-1 text-xs font-black text-white shadow">
                  {winner.player_name}
                </div>
              </div>

              {/* Big Scoreboard */}
              <div className="pb-4">
                <div className="inline-flex items-center gap-2 rounded-2xl bg-[#0f1b3d]/90 px-4 py-2.5 border-2 border-amber-400 shadow-2xl">
                  <span className="text-3xl font-black text-emerald-400">{wGoals}</span>
                  <span className="text-lg font-black text-amber-300">-</span>
                  <span className="text-3xl font-black text-red-400">{lGoals}</span>
                </div>
                <div className="mt-1.5 text-[10px] font-black uppercase tracking-widest text-white/80">
                  STADIUM BROADCAST
                </div>
              </div>

              {/* Lost Opponent in GK Zone */}
              <div className="flex flex-col items-center">
                <span className="mb-1.5 rounded-full bg-red-600 px-2.5 py-0.5 text-[9px] font-black uppercase text-white">
                  🧤 GK CONCEDED
                </span>
                <div className="rounded-full p-1 bg-gradient-to-tr from-red-600 to-rose-400 opacity-90 shadow-[0_0_20px_rgba(220,38,38,0.6)]">
                  <PlayerAvatar name={loser.player_name} avatarUrl={loser.avatar_url} size="lg" />
                </div>
                <div className="mt-2 rounded-lg bg-red-950/90 px-2.5 py-1 text-xs font-black text-red-100 shadow">
                  {loser.player_name}
                </div>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-white/15 pt-2.5 text-[10px] font-bold text-white/75">
              <span>PASSION • POWER • PRIDE</span>
              <span>AEFC OFFICIAL MATCHDAY</span>
            </div>
          </div>
        </div>

        {/* Select Headline */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {headlines.map((_, i) => (
            <button
              key={i}
              onClick={() => setSelectedIdx(i)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                selectedIdx === i
                  ? "bg-amber-400 text-[#0f1b3d]"
                  : "bg-white/10 text-slate-200 hover:bg-white/20"
              }`}
            >
              Headline {i + 1}
            </button>
          ))}
        </div>

        {/* Instant Download + Canva / Bannerbear / Placid API Buttons */}
        <div className="mt-4 space-y-2">
          <button
            onClick={handleDownload}
            disabled={downloading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-amber-400 py-2.5 text-sm font-black text-[#0f1b3d] shadow-lg transition hover:brightness-110 disabled:opacity-60"
          >
            <Download className="h-4 w-4" />
            {downloading ? "Rendering HD Poster..." : "Download HD Stadium Poster (PNG)"}
          </button>

          <div className="grid grid-cols-3 gap-2">
            {(["canva", "bannerbear", "placid"] as const).map((prov) => (
              <button
                key={prov}
                onClick={() => handleCloudRender(prov)}
                disabled={apiBusy !== null}
                className="flex items-center justify-center gap-1 rounded-xl bg-white/10 px-2 py-2 text-[11px] font-bold text-sky-200 border border-white/15 transition hover:bg-white/20"
              >
                {apiBusy === prov ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Cloud className="h-3.5 w-3.5 text-amber-300" />
                )}
                {prov === "canva" ? "Canva API" : prov === "bannerbear" ? "Bannerbear" : "Placid API"}
              </button>
            ))}
          </div>

          {apiMsg && (
            <p className="rounded-xl bg-sky-500/20 px-3 py-2 text-[11px] font-semibold text-sky-200 border border-sky-400/30">
              {apiMsg}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
