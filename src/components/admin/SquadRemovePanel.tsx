"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, ShieldCheck, Trash2, UserX } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/lib/club-engine";

export function SquadRemovePanel({ profiles }: { profiles: Profile[] }) {
  const router = useRouter();
  const [list, setList] = useState<Profile[]>(profiles);
  const [query, setQuery] = useState("");
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const filtered = list.filter((p) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      p.player_name.toLowerCase().includes(q) ||
      p.email.toLowerCase().includes(q) ||
      p.efootball_user_id.toLowerCase().includes(q)
    );
  });

  async function handleRemove(player: Profile) {
    setBusyId(player.id);
    setStatusMsg(null);
    const supabase = createClient();
    const { error } = await supabase.rpc("admin_remove_player", {
      target_user_id: player.id,
    });
    setBusyId(null);
    setConfirmId(null);

    if (error) {
      setStatusMsg(`Error: ${error.message}`);
      return;
    }

    setList((prev) => prev.filter((p) => p.id !== player.id));
    setStatusMsg(
      `${player.player_name} removed! They can Sign Up again anytime with the same Gmail & eFootball ID.`
    );
    router.refresh();
  }

  return (
    <section className="mx-auto mt-6 mb-12 max-w-6xl px-4">
      <div className="rounded-3xl border border-red-500/25 bg-[#070E1F] p-5 sm:p-6 text-white shadow-2xl">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/20 text-red-400">
              <UserX className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-black tracking-tight">
                Squad Member Removal (Re-Signup Allowed)
              </h2>
              <p className="text-xs text-slate-400">
                Remove a player cleanly — frees up their Gmail &amp; eFootball ID so they can Sign Up again later.
              </p>
            </div>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, UID, or Gmail..."
              className="w-full rounded-xl border border-white/10 bg-white/5 py-2 pl-9 pr-3 text-xs text-white placeholder-slate-400 outline-none focus:border-red-400"
            />
          </div>
        </div>

        {statusMsg && (
          <div className="mt-4 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-4 py-2.5 text-xs font-semibold text-emerald-200">
            {statusMsg}
          </div>
        )}

        <div className="mt-4 divide-y divide-white/10 rounded-2xl border border-white/10 bg-white/[0.03]">
          {filtered.length === 0 ? (
            <p className="p-4 text-center text-xs text-slate-400">No players found.</p>
          ) : (
            filtered.map((player) => (
              <div
                key={player.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-bold text-white">
                      {player.player_name}
                    </span>
                    {player.role === "admin" && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                        <ShieldCheck className="h-3 w-3" /> ADMIN
                      </span>
                    )}
                  </div>
                  <p className="truncate text-[11px] text-slate-400">
                    {player.efootball_user_id} • {player.email}
                  </p>
                </div>

                {player.role !== "admin" && (
                  <div className="flex items-center gap-2">
                    {confirmId === player.id ? (
                      <>
                        <button
                          type="button"
                          disabled={busyId === player.id}
                          onClick={() => handleRemove(player)}
                          className="rounded-xl bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-500 disabled:opacity-50 cursor-pointer"
                        >
                          {busyId === player.id ? "Removing..." : "Confirm Remove"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmId(null)}
                          className="rounded-xl border border-white/15 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-white/10 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmId(player.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/40 bg-red-500/15 px-3 py-1.5 text-xs font-bold text-red-300 hover:bg-red-600 hover:text-white transition cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
