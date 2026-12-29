"use client";

import { Download } from "lucide-react";

const FB_GROUP = "https://www.facebook.com/share/g/19VUdv4BjV/";
const FB_PAGE = "https://www.facebook.com/share/1AvhihQV1B/";

function FacebookLogo({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.97h-1.513c-1.491 0-1.956.93-1.956 1.886v2.268h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z" />
    </svg>
  );
}

interface Props {
  onNavigate: (tab: string) => void;
}

export function ClubFooter({ onNavigate }: Props) {
  const handleInstallHint = () => {
    if (typeof window !== "undefined") {
      alert("Open your browser menu (⋮) and select 'Install App' or 'Add to Home Screen' to install AEFC.");
    }
  };

  return (
    <footer className="mt-10 overflow-hidden rounded-3xl bg-[#070E1F] text-white shadow-2xl border-t-[3px] border-amber-400/90 border-x border-b border-white/[0.08]">
      <div className="grid grid-cols-1 gap-8 p-6 sm:p-8 md:grid-cols-12">
        {/* Club Identity */}
        <div className="flex items-start gap-4 md:col-span-5">
          <img
            src="/club-logo.jpg"
            alt="AEFC Crest"
            className="h-14 w-14 shrink-0 rounded-full border-2 border-amber-400 object-cover shadow-lg"
          />
          <div>
            <h3 className="text-lg font-extrabold tracking-tight text-white">
              Ashuganj eFootball Community
            </h3>
            <p className="mt-0.5 text-xs text-slate-300">
              eFootball club from Ashuganj, Bangladesh
            </p>
            <p className="mt-1.5 text-xs font-extrabold text-amber-400">Season 2026–27</p>
          </div>
        </div>

        {/* Compete */}
        <div className="md:col-span-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-white">Compete</h4>
          <ul className="mt-3 space-y-2 text-xs text-slate-300">
            <li>
              <button onClick={() => onNavigate("leaderboard")} className="hover:text-amber-400">
                Leaderboard
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate("tournaments")} className="hover:text-amber-400">
                Tournaments
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate("h2h")} className="hover:text-amber-400">
                Head to Head
              </button>
            </li>
          </ul>
        </div>

        {/* Club */}
        <div className="md:col-span-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-white">Club</h4>
          <ul className="mt-3 space-y-2 text-xs text-slate-300">
            <li>
              <button onClick={() => onNavigate("about")} className="hover:text-amber-400">
                About AEFC
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate("rules")} className="hover:text-amber-400">
                Rules
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate("home")} className="hover:text-amber-400">
                Stories &amp; Live News
              </button>
            </li>
          </ul>
        </div>

        {/* Follow / Contact with Official Facebook Logo */}
        <div className="md:col-span-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-white">Follow</h4>
          <div className="mt-3 flex flex-wrap gap-2">
            <a
              href={FB_PAGE}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#1877F2] px-4 py-2 text-xs font-bold text-white shadow-md transition hover:bg-blue-500"
            >
              <FacebookLogo className="h-4 w-4" />
              Facebook
            </a>
            <a
              href={FB_GROUP}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#1877F2]/25 px-3.5 py-2 text-xs font-bold text-sky-200 border border-[#1877F2]/60 transition hover:bg-[#1877F2] hover:text-white"
            >
              <FacebookLogo className="h-3.5 w-3.5" />
              FB Group
            </a>
            <button
              onClick={handleInstallHint}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-2 text-xs font-bold text-slate-200 border border-white/20 transition hover:bg-white/20"
            >
              <Download className="h-3.5 w-3.5" /> Install app
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Legal & Developer Row */}
      <div className="flex flex-col items-center justify-between gap-2 border-t border-white/10 bg-[#09122b] px-6 py-4 text-xs text-slate-400 sm:flex-row sm:px-8">
        <span>© 2026 Ashuganj eFootball Community (AEFC). All rights reserved.</span>
        <span>
          Developed by{" "}
          <button
            onClick={() => onNavigate("about")}
            className="font-bold text-amber-400 underline decoration-amber-400/70 underline-offset-2 hover:text-amber-300"
          >
            Mahin Hasan Ibad
          </button>
        </span>
      </div>
    </footer>
  );
}
