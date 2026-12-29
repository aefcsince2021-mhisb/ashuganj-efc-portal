"use client";

import { Trophy } from "lucide-react";
import { Profile, TableRow } from "@/lib/club-engine";
import { PlayerAvatar } from "@/components/ui/PlayerAvatar";

interface SlotDef {
  pos: string;
  x: number; // % inside pitch
  y: number; // % inside pitch
}

// Authentic 4-3-3 + 1 GK Formation (11 slots strictly inside the football pitch lines)
const FORMATION_433_GK: SlotDef[] = [
  // Front 3 (Attack)
  { pos: "CF", x: 50, y: 15 },
  { pos: "LWF", x: 20, y: 21 },
  { pos: "RWF", x: 80, y: 21 },
  // Midfield 3
  { pos: "CMF", x: 50, y: 42 },
  { pos: "LMF", x: 22, y: 46 },
  { pos: "RMF", x: 78, y: 46 },
  // Defense 4
  { pos: "LCB", x: 36, y: 69 },
  { pos: "RCB", x: 64, y: 69 },
  { pos: "LB", x: 14, y: 66 },
  { pos: "RB", x: 86, y: 66 },
  // Goalkeeper (Inside bottom penalty box)
  { pos: "GK", x: 50, y: 88 },
];

export function TeamOfTheMonthPitch({
  rows,
  onSelectPlayer,
}: {
  rows: TableRow[];
  onSelectPlayer: (p: Profile) => void;
}) {
  const xi = rows.slice(0, 11);
  const totalGoals = xi.reduce((s, r) => s + r.gf, 0);
  const totalPts = xi.reduce((s, r) => s + r.pts, 0);

  return (
    <section className="rounded-3xl bg-gradient-to-br from-[#064e3b] via-[#065f46] to-[#0f1b3d] p-4 sm:p-6 text-white shadow-2xl border-2 border-emerald-400/35">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400 text-[#0f1b3d] shadow-md">
            <Trophy className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-white">
              Team of the Month (4-3-3 + GK)
            </h2>
            <p className="text-[11px] font-semibold text-emerald-200">
              Top 11 AEFC Squad • Tap any player to view full stats &amp; rivalries
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-[11px] font-bold">
          <span className="rounded-full bg-white/15 px-3 py-1 text-amber-300">
            XI Points: {totalPts}
          </span>
          <span className="rounded-full bg-white/15 px-3 py-1 text-emerald-200">
            XI Goals: {totalGoals}
          </span>
        </div>
      </div>

      {/* CONSTRAINED FULL-PITCH CONTAINER (keeps all 11 players strictly inside the white pitch box on both PC & Mobile) */}
      <div className="relative mx-auto w-full max-w-[540px] aspect-[3/4.2] sm:aspect-[4/4.7] overflow-hidden rounded-2xl border-2 border-emerald-300/50 shadow-[0_18px_40px_rgba(0,0,0,0.45)]">
        {/* Striped Football Grass Background */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "repeating-linear-gradient(180deg, #0b7a53 0%, #0b7a53 10%, #086745 10%, #086745 20%)",
          }}
        />

        {/* Crisp Full-Bleed Football Pitch Markings (Touchlines, Boxes, Center Circle, Penalty Arcs, Corners) */}
        <svg
          viewBox="0 0 100 130"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          {/* Outer Touchline Box */}
          <rect
            x="4"
            y="4"
            width="92"
            height="122"
            rx="1.5"
            fill="none"
            stroke="rgba(255,255,255,0.68)"
            strokeWidth="0.9"
          />
          {/* Halfway Line */}
          <line x1="4" y1="65" x2="96" y2="65" stroke="rgba(255,255,255,0.68)" strokeWidth="0.8" />
          {/* Center Circle & Spot */}
          <circle cx="50" cy="65" r="12" fill="none" stroke="rgba(255,255,255,0.68)" strokeWidth="0.8" />
          <circle cx="50" cy="65" r="1.2" fill="rgba(255,255,255,0.85)" />
          {/* Top Penalty Box & 6-Yard Box */}
          <rect x="24" y="4" width="52" height="19" fill="none" stroke="rgba(255,255,255,0.68)" strokeWidth="0.8" />
          <rect x="37" y="4" width="26" height="7" fill="none" stroke="rgba(255,255,255,0.68)" strokeWidth="0.8" />
          <path d="M40 23 Q50 30 60 23" fill="none" stroke="rgba(255,255,255,0.68)" strokeWidth="0.8" />
          {/* Bottom Penalty Box & 6-Yard Box (GK Box) */}
          <rect x="24" y="107" width="52" height="19" fill="none" stroke="rgba(255,255,255,0.68)" strokeWidth="0.8" />
          <rect x="37" y="119" width="26" height="7" fill="none" stroke="rgba(255,255,255,0.68)" strokeWidth="0.8" />
          <path d="M40 107 Q50 100 60 107" fill="none" stroke="rgba(255,255,255,0.68)" strokeWidth="0.8" />
        </svg>

        {/* 11 Formation Nodes (4-3-3 + GK) */}
        {FORMATION_433_GK.map((slot, idx) => {
          const row = xi[idx];
          const ringClass =
            idx === 0
              ? "from-amber-300 via-yellow-400 to-amber-600 shadow-[0_0_16px_rgba(250,204,21,0.85)]"
              : idx === 1
              ? "from-slate-200 via-slate-300 to-slate-400 shadow-[0_0_12px_rgba(226,232,240,0.65)]"
              : idx === 2
              ? "from-amber-500 via-orange-600 to-amber-800 shadow-[0_0_12px_rgba(245,158,11,0.6)]"
              : slot.pos === "GK"
              ? "from-sky-300 via-cyan-400 to-blue-600"
              : "from-emerald-300 via-teal-400 to-emerald-600";

          return (
            <div
              key={slot.pos + idx}
              style={{ left: `${slot.x}%`, top: `${slot.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center text-center"
            >
              {row ? (
                <button
                  onClick={() => onSelectPlayer(row.player)}
                  className="group flex flex-col items-center focus:outline-none"
                >
                  <div className="relative">
                    <div className={`rounded-full p-[2.5px] bg-gradient-to-tr ${ringClass} transition group-hover:scale-110`}>
                      <PlayerAvatar
                        name={row.player.player_name}
                        avatarUrl={row.player.avatar_url}
                        size="sm"
                      />
                    </div>
                    {idx === 0 && (
                      <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-400 text-[9px] font-black text-[#0f1b3d] shadow">
                        C
                      </span>
                    )}
                    <span className="absolute -left-1.5 -bottom-1 rounded bg-[#0f1b3d] px-1 py-[1px] text-[8px] font-black text-amber-300 border border-amber-400/50">
                      {slot.pos}
                    </span>
                  </div>
                  <div className="mt-1.5 rounded-lg bg-[#09142c]/90 px-2 py-0.5 backdrop-blur-sm border border-white/15 shadow-md max-w-[92px] sm:max-w-[115px]">
                    <div className="truncate text-[10px] font-bold text-white leading-tight">
                      {row.player.player_name}
                    </div>
                    <div className="truncate text-[8px] font-semibold text-amber-300 leading-tight">
                      {row.player.efootball_user_id}
                    </div>
                  </div>
                </button>
              ) : (
                <div className="flex flex-col items-center opacity-75">
                  <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border-2 border-dashed border-white/55 bg-black/25 text-[10px] font-black text-white/90">
                    {slot.pos}
                  </div>
                  <span className="mt-1 rounded bg-black/45 px-1.5 py-0.5 text-[8px] font-semibold text-emerald-100">
                    Open Slot
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
