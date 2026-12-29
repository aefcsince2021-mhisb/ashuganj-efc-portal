"use client";

import { Trophy, Users, Shield, Flame, ExternalLink, Code2, Sparkles } from "lucide-react";

const FB_GROUP = "https://www.facebook.com/share/g/19VUdv4BjV/";
const FB_PAGE = "https://www.facebook.com/share/1AvhihQV1B/";


function FacebookLogo({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.97h-1.513c-1.491 0-1.956.93-1.956 1.886v2.268h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z" />
    </svg>
  );
}

export function AboutAefcView() {
  return (
    <div className="space-y-5">
      {/* Hero Banner */}
      <div className="glossy-shine relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B162C] via-[#132245] to-[#0B2E26] p-6 sm:p-7 text-white shadow-xl border border-white/10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <img
            src="/club-logo.jpg"
            alt="Ashuganj eFC"
            className="h-20 w-20 rounded-2xl border-2 border-amber-400 object-cover shadow-xl"
          />
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-3 py-0.5 text-[10px] font-black uppercase tracking-widest text-[#0f1b3d]">
              <Sparkles className="h-3 w-3" /> EST-2023 • ASHUGANJ, BANGLADESH
            </span>
            <h2 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">
              About Ashuganj eFootball Community (AEFC)
            </h2>
            <p className="mt-1 text-sm font-medium text-amber-200">
              PASSION • POWER • PRIDE — Ashuganj&apos;s Premier Competitive eFootball Club
            </p>
          </div>
        </div>
      </div>

      {/* What We Run */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl bg-gradient-to-br from-[#064e3b] to-[#0f1b3d] p-5 text-white shadow-lg border border-emerald-400/30">
          <div className="flex items-center gap-2 text-amber-300">
            <Trophy className="h-5 w-5" />
            <h3 className="text-base font-black">Complete eFootball Tournament Ecosystem</h3>
          </div>
          <p className="mt-2.5 text-sm leading-relaxed text-emerald-50/90">
            AEFC is more than a gaming group—it is Ashuganj's premier organized competitive eFootball
            club. Everything required to run a top-tier eFootball community lives under one roof:
          </p>
          <ul className="mt-3 space-y-1.5 text-xs font-semibold text-emerald-100">
            <li>• 🏆 Regular Friendly Division (Monthly Points Leaderboard &amp; Rank Arrows)</li>
            <li>• ⚡ Solo Championship &amp; Knockout Cups (Auto-Toss Draw)</li>
            <li>• 💰 Mega BID / Auction Leagues (8–12 Team Group + Knockout Format)</li>
            <li>• 🌟 AEFC UCL Champions League, Co-op, Duo &amp; Trio Squad Battles</li>
            <li>• 👑 Monthly Awards: POTM Gold Card, Golden Boot, Golden Glove &amp; Team of the Month</li>
          </ul>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-[#0B162C] via-[#18223A] to-[#241B12] p-5 text-white shadow-lg border border-amber-400/20">
          <div className="flex items-center gap-2 text-amber-300">
            <Shield className="h-5 w-5" />
            <h3 className="text-base font-black">Fair Play, Transparency &amp; Pro Analytics</h3>
          </div>
          <p className="mt-2.5 text-sm leading-relaxed text-amber-50/90">
            Every match result is verified by club Admins before updating the live Leaderboard,
            Head-to-Head records, Rivalry analytics, Live News desk, and automated Match Posters—
            guaranteeing 100% fair play and zero fake scores.
          </p>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-white/10 p-2.5">
              <div className="text-lg font-black text-amber-300">2023</div>
              <div className="text-[10px] font-bold uppercase text-white/80">Founded</div>
            </div>
            <div className="rounded-xl bg-white/10 p-2.5">
              <div className="text-lg font-black text-emerald-300">100%</div>
              <div className="text-[10px] font-bold uppercase text-white/80">Verified</div>
            </div>
            <div className="rounded-xl bg-white/10 p-2.5">
              <div className="text-lg font-black text-sky-300">24/7</div>
              <div className="text-[10px] font-bold uppercase text-white/80">Live Stats</div>
            </div>
          </div>
        </div>
      </div>

      {/* Contact & Official Facebook Links */}
      <div className="rounded-2xl bg-white dark:bg-[#0f1b3d]/90 p-5 shadow-lg border-2 border-[#0284c7]/40">
        <div className="flex items-center gap-2 text-[#0284c7] dark:text-sky-300">
          <Users className="h-5 w-5" />
          <h3 className="text-base font-black">Contact &amp; Official AEFC Community</h3>
        </div>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
          Join our official Facebook Group and follow our Facebook Page for tournament registration,
          matchday posters, and community announcements:
        </p>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <a
            href={FB_GROUP}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between rounded-2xl bg-gradient-to-r from-[#0284c7] to-[#0f1b3d] p-4 text-white shadow-md transition hover:scale-[1.01]"
          >
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-300">
                Official Community
              </span>
              <div className="text-sm font-black">Facebook — Official Group</div>
              <div className="text-[11px] text-sky-100">Join players, fixtures &amp; banter</div>
            </div>
            <FacebookLogo className="h-6 w-6 text-white" />
          </a>

          <a
            href={FB_PAGE}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between rounded-2xl bg-gradient-to-r from-[#db2777] to-[#7c3aed] p-4 text-white shadow-md transition hover:scale-[1.01]"
          >
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-200">
                Official Broadcast
              </span>
              <div className="text-sm font-black">Facebook — Official Page</div>
              <div className="text-[11px] text-pink-100">Official posters, POTM &amp; live updates</div>
            </div>
            <FacebookLogo className="h-6 w-6 text-white" />
          </a>
        </div>
      </div>

      {/* Developer Credit Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-[#0f1b3d] to-[#1e293b] p-4 text-white shadow-lg border border-amber-400/40">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400 text-[#0f1b3d]">
            <Code2 className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-widest text-sky-300">
              Platform Engineering &amp; Design
            </div>
            <div className="text-sm font-black">
              Developed by <span className="text-amber-400 underline decoration-amber-400/70">Mahin Hasan Ibad</span>
            </div>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-3 py-1 text-[11px] font-bold text-emerald-300">
          <Flame className="h-3.5 w-3.5" /> AEFC Portal v3.0
        </span>
      </div>
    </div>
  );
}
