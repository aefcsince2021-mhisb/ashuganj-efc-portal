"use client";

import { ShieldCheck, ArrowRight } from "lucide-react";

interface Props {
  onGoTournaments: () => void;
}

const SECTIONS = [
  { id: "rule-league", label: "Monthly league" },
  { id: "rule-award", label: "Monthly award" },
  { id: "rule-submit", label: "Submitting results" },
  { id: "rule-tournaments", label: "Other tournaments" },
  { id: "rule-fairplay", label: "Fair play" },
];

export function RulesView({ onGoTournaments }: Props) {
  return (
    <div className="space-y-5">
      {/* Header Banner with Pitch Texture */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0f1b3d] via-[#132957] to-[#064e3b] px-6 py-7 text-white shadow-xl border border-amber-400/30">
        <div
          className="pointer-events-none absolute inset-0 opacity-15"
          style={{
            backgroundImage:
              "repeating-linear-gradient(90deg, rgba(255,255,255,0.22) 0px, rgba(255,255,255,0.22) 2px, transparent 2px, transparent 48px)",
          }}
        />
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-black tracking-tight">Rules</h2>
            <div className="mt-2 h-1 w-14 rounded-full bg-amber-400" />
            <p className="mt-2 text-xs text-sky-200">
              Official Ashuganj eFootball Community (AEFC) Governance & Match Regulations
            </p>
          </div>
          <ShieldCheck className="hidden h-12 w-12 text-amber-400/80 sm:block" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Sticky Sidebar */}
        <aside className="lg:col-span-3">
          <div className="sticky top-4 rounded-2xl bg-[#0f1b3d] p-4 text-white shadow-lg border border-sky-400/25">
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
              On this page
            </p>
            <nav className="mt-3 flex flex-row flex-wrap gap-2 lg:flex-col">
              {SECTIONS.map((s) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10 hover:text-amber-300"
                >
                  {s.label}
                </a>
              ))}
            </nav>
          </div>
        </aside>

        {/* Right Rule Cards (1 to 5) */}
        <div className="space-y-4 lg:col-span-9">
          {/* 1. Monthly League */}
          <section
            id="rule-league"
            className="rounded-2xl bg-white dark:bg-[#0f1b3d]/90 p-5 shadow-md border-l-4 border-[#064e3b] border-y border-r border-slate-200 dark:border-white/10"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0f1b3d] text-xs font-black text-amber-400">
                1
              </span>
              <h3 className="text-base font-black text-[#0f1b3d] dark:text-white">Monthly league</h3>
            </div>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-700 dark:text-slate-200">
              <li>
                Every approved and counted friendly match earns points: <strong>3</strong> for a win,{" "}
                <strong>1</strong> for a draw, <strong>0</strong> for a loss.
              </li>
              <li>
                At most <strong>80 counted matches</strong> per player each month. This includes matches
                other players submitted against you, so a match only counts if neither player has reached 80.
              </li>
              <li>
                At most <strong>5 counted matches</strong> between the same two players each month. This
                includes matches either of you submitted.
              </li>
              <li>
                Matches over these limits are still approved and kept in your history. They don&apos;t
                count for the main leaderboard table, but they do count in Head to Head, along with
                tournament games.
              </li>
              <li>
                The leaderboard is ordered by <strong>points</strong>, then{" "}
                <strong>goal difference</strong>, then <strong>wins</strong>, then{" "}
                <strong>head-to-head points</strong>.
              </li>
            </ul>
          </section>

          {/* 2. Monthly Award */}
          <section
            id="rule-award"
            className="rounded-2xl bg-white dark:bg-[#0f1b3d]/90 p-5 shadow-md border-l-4 border-amber-500 border-y border-r border-slate-200 dark:border-white/10"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500 text-xs font-black text-[#0f1b3d]">
                2
              </span>
              <h3 className="text-base font-black text-[#0f1b3d] dark:text-white">Monthly award</h3>
            </div>
            <p className="mt-3 text-sm text-slate-700 dark:text-slate-200">
              To be eligible for the monthly award (POTM &amp; Team of the Month), a player needs, within
              the same month:
            </p>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-slate-700 dark:text-slate-200">
              <li>
                at least <strong>40 counted matches</strong>,
              </li>
              <li>
                of which at least <strong>25 against AEFC Elite XI players</strong>,
              </li>
              <li>
                covering at least <strong>5 different AEFC Elite XI players</strong>.
              </li>
            </ul>
            <p className="mt-2.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
              The award ring on the leaderboard and the tracker on your dashboard show your progress.
            </p>
          </section>

          {/* 3. Submitting Results */}
          <section
            id="rule-submit"
            className="rounded-2xl bg-white dark:bg-[#0f1b3d]/90 p-5 shadow-md border-l-4 border-[#0284c7] border-y border-r border-slate-200 dark:border-white/10"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0284c7] text-xs font-black text-white">
                3
              </span>
              <h3 className="text-base font-black text-[#0f1b3d] dark:text-white">
                Submitting results
              </h3>
            </div>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-700 dark:text-slate-200">
              <li>
                Enter the final score exactly as played, selecting the right opponent and competition
                (Regular Friendly Division or Active Tournament). Match date is recorded automatically.
              </li>
              <li>
                A result counts only after an <strong>Admin approves</strong> it. Pending or rejected
                results do not affect the leaderboard.
              </li>
              <li>
                An Admin may reject or delete a result that is wrong, duplicated, or cannot be confirmed.
              </li>
            </ul>
          </section>

          {/* 4. Other Tournaments */}
          <section
            id="rule-tournaments"
            className="rounded-2xl bg-white dark:bg-[#0f1b3d]/90 p-5 shadow-md border-l-4 border-[#7c3aed] border-y border-r border-slate-200 dark:border-white/10"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#7c3aed] text-xs font-black text-white">
                4
              </span>
              <h3 className="text-base font-black text-[#0f1b3d] dark:text-white">
                Other tournaments
              </h3>
            </div>
            <p className="mt-3 text-sm text-slate-700 dark:text-slate-200">
              Every tournament (Solo, BID Auction, UCL, Co-op, Duo, Trio, Knockout) lists its own format,
              group draw, fixtures, and scoring inside the Tournaments tab. Where a tournament&apos;s own
              rules differ from this page, the tournament&apos;s rules apply.
            </p>
            <button
              onClick={onGoTournaments}
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-[#7c3aed] px-4 py-2 text-xs font-bold text-white shadow transition hover:bg-purple-700"
            >
              See tournaments <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </section>

          {/* 5. Fair Play */}
          <section
            id="rule-fairplay"
            className="rounded-2xl bg-white dark:bg-[#0f1b3d]/90 p-5 shadow-md border-l-4 border-[#dc2626] border-y border-r border-slate-200 dark:border-white/10"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#dc2626] text-xs font-black text-white">
                5
              </span>
              <h3 className="text-base font-black text-[#0f1b3d] dark:text-white">Fair play</h3>
            </div>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-700 dark:text-slate-200">
              <li>Play your own matches on your own eFootball account, and report scores honestly.</li>
              <li>
                Treat opponents and admins with respect, in games and in the official AEFC Facebook group.
              </li>
              <li>
                The AEFC Management Committee has the final say on disputes and on anything these rules do
                not cover.
              </li>
            </ul>
          </section>

          <p className="text-right text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            Last updated December 30, 2026.
          </p>
        </div>
      </div>
    </div>
  );
}
