"use client";

import { useRef, useState } from "react";
import { toPng } from "html-to-image";
import { Download, Flame, X } from "lucide-react";
import { TableRow, getStoryMeta } from "@/lib/club-engine";
import { PlayerAvatar } from "@/components/ui/PlayerAvatar";

export function StoryPosterModal({
  row,
  onClose,
}: {
  row: TableRow;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [saving, setSaving] = useState(false);
  const meta = getStoryMeta(row);

  async function downloadStory() {
    if (!ref.current) return;
    setSaving(true);
    try {
      const url = await toPng(ref.current, { cacheBust: true, pixelRatio: 2.5 });
      const a = document.createElement("a");
      a.download = `story-${row.player.player_name}.png`;
      a.href = url;
      a.click();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
      <div className="w-full max-w-xs">
        <div className="mb-2 flex justify-end">
          <button onClick={onClose} className="rounded-full bg-white/10 p-1.5 text-white">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div
          ref={ref}
          className={`relative overflow-hidden rounded-3xl border border-white/20 p-6 text-center shadow-2xl ${
            meta.mood === "monster"
              ? "bg-gradient-to-b from-red-950 via-[#12070B] to-black"
              : meta.mood === "disappointed"
              ? "bg-gradient-to-b from-slate-900 via-[#091120] to-black"
              : "bg-gradient-to-b from-emerald-950 via-[#071210] to-black"
          }`}
        >
          <div className="flex items-center justify-center gap-2">
            <img src="/club-logo.jpg" alt="Logo" className="h-7 w-7 rounded-md bg-black object-contain" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-300">
              Ashuganj eFC Story
            </span>
          </div>

          <div className={`mx-auto mt-6 inline-block rounded-full bg-gradient-to-tr ${meta.ring} p-1`}>
            <PlayerAvatar name={row.player.player_name} url={row.player.avatar_url} size="xl" />
          </div>

          <div className="mt-4 inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-amber-300">
            {meta.mood === "monster" && <Flame className="h-3.5 w-3.5 text-red-500" />}
            {meta.tag}
          </div>

          <h3 className="mt-3 text-xl font-extrabold text-white">{row.player.player_name}</h3>
          <p className="text-[11px] font-mono text-zinc-400">{row.player.efootball_user_id}</p>

          <p className="mt-4 rounded-2xl border border-white/10 bg-black/40 p-3 text-xs font-semibold text-zinc-200">
            {meta.subtitle}
          </p>

          <div className="mt-5 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-white/5 p-2">
              <p className="text-lg font-black text-white">{row.wins}</p>
              <p className="text-[10px] text-zinc-400">WINS</p>
            </div>
            <div className="rounded-xl bg-white/5 p-2">
              <p className="text-lg font-black text-amber-400">{row.gf}</p>
              <p className="text-[10px] text-zinc-400">GOALS</p>
            </div>
            <div className="rounded-xl bg-white/5 p-2">
              <p className="text-lg font-black text-emerald-400">{row.winPct}%</p>
              <p className="text-[10px] text-zinc-400">WIN %</p>
            </div>
          </div>
        </div>

        <button
          onClick={downloadStory}
          disabled={saving}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-red-700 to-amber-600 py-3 text-xs font-bold text-white"
        >
          <Download className="h-4 w-4" />
          {saving ? "Downloading..." : "Download Story Poster"}
        </button>
      </div>
    </div>
  );
}
