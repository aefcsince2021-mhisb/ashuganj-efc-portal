"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export default function InstallPage() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isInAppBrowser, setIsInAppBrowser] = useState(false);
  const [showManualGuide, setShowManualGuide] = useState(false);

  useEffect(() => {
    const ua = navigator.userAgent || "";
    setIsIOS(/iPad|iPhone|iPod/.test(ua));
    setIsInAppBrowser(/FBAN|FBAV|Instagram|Messenger|Line\//i.test(ua));

    if (
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone
    ) {
      setInstalled(true);
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setInstalled(true);
      }
      setDeferredPrompt(null);
    } else {
      setShowManualGuide(true);
    }
  };

  return (
    <main className="min-h-screen w-full flex items-center justify-center p-4 bg-gradient-to-b from-[#070E1F] via-[#0B1B2B] to-[#06241B] text-white">
      <div className="w-full max-w-md rounded-3xl border border-emerald-400/20 bg-white/5 backdrop-blur-xl p-7 shadow-2xl text-center">
        <div className="mx-auto mb-4 h-24 w-24 rounded-2xl overflow-hidden ring-2 ring-emerald-400/50 shadow-lg shadow-emerald-500/20">
          <img
            src="/club-logo.jpg"
            alt="Ashuganj eFootball Community Logo"
            className="h-full w-full object-cover"
          />
        </div>

        <h1 className="text-2xl font-extrabold tracking-tight">
          Ashuganj eFootball Community
        </h1>
        <p className="mt-1 text-[11px] font-semibold tracking-[0.2em] text-red-400 uppercase">
          PASSION • POWER • PRIDE • EST-2023
        </p>

        <p className="mt-4 text-sm text-slate-300 leading-relaxed">
          Install the official AEFC app on your phone for instant leaderboard,
          match submissions, tournaments & live club updates.
        </p>

        {installed ? (
          <div className="mt-6 rounded-2xl border border-emerald-400/30 bg-emerald-500/15 p-4">
            <p className="text-sm font-bold text-emerald-300">
              AEFC App is Installed!
            </p>
            <p className="mt-1 text-xs text-slate-300">
              You can launch it anytime from your home screen.
            </p>
          </div>
        ) : isInAppBrowser ? (
          <div className="mt-6 rounded-2xl border border-amber-400/30 bg-amber-500/15 p-4 text-left">
            <p className="text-sm font-bold text-amber-300">
              Open in Chrome / Safari to Install
            </p>
            <p className="mt-1 text-xs text-slate-200 leading-relaxed">
              Messenger/Facebook browser-e install button kaj kore na. Upore
              dan pashe <strong>⋮ (3 dots)</strong> click kore{" "}
              <strong>&quot;Open in Chrome&quot;</strong> ba{" "}
              <strong>&quot;Open in external browser&quot;</strong> select koro.
            </p>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleInstallClick}
            className="mt-6 w-full py-3.5 px-5 rounded-2xl font-bold text-white bg-gradient-to-r from-red-600 via-red-700 to-emerald-600 hover:brightness-110 active:scale-[0.99] transition shadow-lg shadow-emerald-900/40 cursor-pointer"
          >
            {deferredPrompt ? "Install AEFC App" : "Install AEFC App"}
          </button>
        )}

        {(showManualGuide || isIOS) && !installed && !isInAppBrowser && (
          <div className="mt-4 rounded-2xl border border-white/10 bg-black/30 p-4 text-left text-xs text-slate-200 space-y-1.5">
            {isIOS ? (
              <>
                <p className="font-bold text-emerald-300">
                  iPhone / iPad (Safari):
                </p>
                <p>1. Niche <strong>Share</strong> icon-e tap koro.</p>
                <p>2. <strong>Add to Home Screen</strong> select kore <strong>Add</strong> dao.</p>
              </>
            ) : (
              <>
                <p className="font-bold text-emerald-300">
                  Android (Chrome):
                </p>
                <p>1. Upore dan pashe <strong>⋮ (3 dots)</strong> menu-te tap koro.</p>
                <p>2. <strong>Install app</strong> ba <strong>Add to Home screen</strong> click koro.</p>
              </>
            )}
          </div>
        )}

        <Link
          href="/"
          className="mt-4 inline-flex w-full items-center justify-center rounded-2xl border border-white/15 bg-white/5 py-3 text-sm font-semibold text-slate-200 hover:bg-white/10 transition"
        >
          Enter Stadium (Sign In / Sign Up)
        </Link>

        <p className="mt-5 text-[11px] text-slate-400">
          Official Portal • Ashuganj eFC
        </p>
      </div>
    </main>
  );
}
