"use client";

export function StadiumBackdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-gradient-to-b from-[#FAFBFD] via-[#F1F8F4] to-[#E6F4EC] dark:from-[#050914] dark:via-[#07111F] dark:to-[#040912]">
      {/* Refined Ambient Stadium Floodlights */}
      <div className="absolute -top-28 left-1/4 h-80 w-80 rounded-full bg-emerald-400/16 blur-[120px] dark:bg-emerald-500/14" />
      <div className="absolute -top-24 right-1/4 h-80 w-80 rounded-full bg-sky-400/12 blur-[120px] dark:bg-indigo-500/14" />
      <div className="absolute bottom-8 left-1/2 h-80 w-96 -translate-x-1/2 rounded-full bg-emerald-500/14 blur-[130px] dark:bg-emerald-600/12" />

      {/* Vivid Emerald Tactical Football Pitch Backdrop */}
      <div className="absolute inset-0 flex items-center justify-center px-3 py-6">
        <svg
          viewBox="0 0 440 820"
          className="h-full w-full max-w-xl opacity-85 dark:opacity-70 drop-shadow-[0_12px_30px_rgba(16,185,129,0.12)]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="turfLight" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.16" />
              <stop offset="50%" stopColor="#059669" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#047857" stopOpacity="0.16" />
            </linearGradient>
            <pattern id="mowStripes" width="440" height="80" patternUnits="userSpaceOnUse">
              <rect width="440" height="40" fill="#10B981" fillOpacity="0.06" />
              <rect y="40" width="440" height="40" fill="#34D399" fillOpacity="0.02" />
            </pattern>
          </defs>

          <rect x="18" y="18" width="404" height="784" rx="24" fill="url(#turfLight)" />
          <rect x="18" y="18" width="404" height="784" rx="24" fill="url(#mowStripes)" />

          <g stroke="#059669" strokeOpacity="0.42" strokeWidth="2.1" className="dark:stroke-emerald-400 dark:stroke-opacity-30">
            <rect x="26" y="26" width="388" height="768" rx="14" />
            <line x1="26" y1="410" x2="414" y2="410" />
            <circle cx="220" cy="410" r="68" />
            <circle cx="220" cy="410" r="4.5" fill="#059669" fillOpacity="0.55" className="dark:fill-emerald-400" />
            <rect x="108" y="26" width="224" height="114" />
            <rect x="156" y="26" width="128" height="46" />
            <circle cx="220" cy="104" r="3" fill="#059669" fillOpacity="0.55" className="dark:fill-emerald-400" />
            <path d="M168 140 A 56 56 0 0 0 272 140" />
            <rect x="108" y="680" width="224" height="114" />
            <rect x="156" y="748" width="128" height="46" />
            <circle cx="220" cy="716" r="3" fill="#059669" fillOpacity="0.55" className="dark:fill-emerald-400" />
            <path d="M168 680 A 56 56 0 0 1 272 680" />
            <path d="M26 44 A 18 18 0 0 0 44 26" />
            <path d="M396 26 A 18 18 0 0 0 414 44" />
            <path d="M26 776 A 18 18 0 0 1 44 794" />
            <path d="M396 794 A 18 18 0 0 1 414 776" />
          </g>
        </svg>
      </div>
    </div>
  );
}
