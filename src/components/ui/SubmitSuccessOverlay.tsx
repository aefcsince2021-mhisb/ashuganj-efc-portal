"use client";

import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Trophy, Sparkles } from "lucide-react";

const CONFETTI_COLORS = [
  "#0f1b3d",
  "#10b981",
  "#eab308",
  "#0284c7",
  "#dc2626",
  "#7c3aed",
  "#db2777",
];

interface Props {
  open: boolean;
  isWin: boolean;
  scoreline: string;
  competition: string;
  onClose: () => void;
}

export function SubmitSuccessOverlay({ open, isWin, scoreline, competition, onClose }: Props) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0f1b3d]/75 backdrop-blur-md p-4"
        >
          {/* Animated Confetti Particles */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {Array.from({ length: 28 }).map((_, i) => {
              const angle = (i / 28) * Math.PI * 2;
              const dist = 120 + (i % 5) * 45;
              const tx = Math.cos(angle) * dist;
              const ty = Math.sin(angle) * dist - 40;
              return (
                <motion.span
                  key={i}
                  initial={{ x: "50vw", y: "50vh", scale: 0, rotate: 0, opacity: 1 }}
                  animate={{
                    x: `calc(50vw + ${tx}px)`,
                    y: `calc(50vh + ${ty}px)`,
                    scale: [0, 1.3, 0.9],
                    rotate: i % 2 === 0 ? 360 : -360,
                    opacity: [1, 1, 0],
                  }}
                  transition={{ duration: 1.5, ease: "easeOut", delay: (i % 6) * 0.04 }}
                  style={{ backgroundColor: CONFETTI_COLORS[i % CONFETTI_COLORS.length] }}
                  className="absolute h-3 w-3 rounded-sm shadow-lg"
                />
              );
            })}
          </div>

          <motion.div
            initial={{ scale: 0.72, y: 24, rotateX: 18 }}
            animate={{ scale: 1, y: 0, rotateX: 0 }}
            exit={{ scale: 0.85, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 18 }}
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full max-w-sm rounded-3xl p-6 text-center text-white shadow-2xl border-2 ${
              isWin
                ? "bg-gradient-to-br from-[#064e3b] via-[#0f1b3d] to-[#7c3aed] border-amber-400"
                : "bg-gradient-to-br from-[#0f1b3d] via-[#0284c7] to-[#064e3b] border-sky-300"
            }`}
          >
            <motion.div
              animate={{ rotate: [0, -8, 8, 0], scale: [1, 1.12, 1] }}
              transition={{ duration: 0.9, repeat: 1 }}
              className={`mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-2xl shadow-xl ${
                isWin
                  ? "bg-gradient-to-br from-amber-300 to-amber-500 text-[#0f1b3d]"
                  : "bg-gradient-to-br from-emerald-400 to-sky-400 text-[#0f1b3d]"
              }`}
            >
              {isWin ? <Trophy className="h-10 w-10" /> : <CheckCircle2 className="h-10 w-10" />}
            </motion.div>

            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-black uppercase tracking-widest text-amber-300">
              <Sparkles className="h-3.5 w-3.5" />
              {isWin ? "VICTORY SUBMITTED!" : "MATCH SUBMITTED!"}
            </div>

            <h3 className="mt-3 text-2xl font-black tracking-tight">{scoreline}</h3>
            <p className="mt-1 text-xs font-semibold text-sky-200">{competition}</p>
            <p className="mt-3 text-xs text-white/80">
              Once approved by an Admin, your score will go live on the Leaderboard and Live News.
            </p>

            <button
              onClick={onClose}
              className="mt-5 w-full rounded-xl bg-amber-400 py-2.5 text-sm font-black text-[#0f1b3d] shadow-lg transition hover:bg-amber-300"
            >
              Awesome, Continue!
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
