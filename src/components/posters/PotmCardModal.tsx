"use client";

import { motion } from "framer-motion";
import { Crown, X } from "lucide-react";
import { TableRow, computePlayerRatings } from "@/lib/club-engine";
import { PlayerAvatar } from "@/components/ui/PlayerAvatar";

export function PotmCardModal({
  row,
  onViewProfile,
  onClose,
}: {
  row: TableRow;
  onViewProfile: () => void;
  onClose: () => void;
}) {
  const r = computePlayerRatings(row);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.85, rotateY: -20 }}
        animate={{ opacity: 1, scale: 1, rotateY: 0 }}
        transition={{ type: "spring", stiffness: 220, damping: 20 }}
        className="w-full max-w-xs"
      >
        <div className="mb-2 flex justify-end">
          <button onClick={onClose} className="rounded-full bg-white/15 p-1.5 text-white hover:bg-white/25">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Gold FIFA/eFootball-Style POTM Card */}
        <div className="relative overflow-hidden rounded-[2rem] border-2 border-amber-300/80 bg-gradient-to-b from-[#2A1D06] via-[#120E08] to-[#080705] p-5 text-center shadow-[0_0_50px_rgba(250,204,21,0.35)]">
          <div className="pointer-events-none absolute -top-10 left-1/2 h-40 w-40 -translate-x-1/2 rounded-full bg-amber-400/30 blur-3xl" />

          <div className="relative z-10 flex items-start justify-between">
            <div className="text-left">
              <p className="text-4xl font-black leading-none text-amber-300">{r.ovr}</p>
              <p className="mt-0.5 text-[10px] font-black uppercase tracking-widest text-amber-200/80">
                OVR • #1
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2.5 py-1 text-[10px] font-black uppercase text-amber-300">
              <Crown className="h-3 w-3" /> POTM GOLD
            </span>
          </div>

          <div className="relative z-10 mx-auto mt-3 inline-block rounded-full bg-gradient-to-tr from-amber-300 via-yellow-500 to-red-600 p-1 shadow-xl">
            <PlayerAvatar name={row.player.player_name} url={row.player.avatar_url} size="xl" />
          </div>

          <h3 className="relative z-10 mt-3 text-xl font-black uppercase tracking-tight text-white">
            {row.player.player_name}
          </h3>
          <p className="relative z-10 font-mono text-[10px] text-amber-300/80">
            {row.player.efootball_user_id}
          </p>

          {/* 6 FIFA Attributes */}
          <div className="relative z-10 mt-4 grid grid-cols-3 gap-2 rounded-2xl border border-amber-400/25 bg-black/50 p-3">
            {[
              ["ATT", r.att],
              ["DEF", r.def],
              ["WIN", r.win],
              ["FRM", r.frm],
              ["EXP", r.exp],
              ["CLT", r.clt],
            ].map(([label, val]) => (
              <div key={label} className="text-center">
                <p className="text-base font-black text-amber-300">{val}</p>
                <p className="text-[9px] font-bold tracking-widest text-zinc-400">{label}</p>
              </div>
            ))}
          </div>

          <p className="relative z-10 mt-3 text-[11px] font-bold text-zinc-300">
            {row.pts} Pts • {row.wins}W-{row.draws}D-{row.losses}L • {row.gf} Goals
          </p>

          <button
            onClick={() => {
              onClose();
              onViewProfile();
            }}
            className="relative z-10 mt-4 w-full rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-500 py-2.5 text-xs font-black text-black shadow-lg hover:brightness-105"
          >
            Open Full Player Profile
          </button>
        </div>
      </motion.div>
    </div>
  );
}
