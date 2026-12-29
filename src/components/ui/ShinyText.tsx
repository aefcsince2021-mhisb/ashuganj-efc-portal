"use client";

export function ShinyText({ text, className = "" }: { text: string; className?: string }) {
  return (
    <span
      className={`inline-block bg-[linear-gradient(110deg,#0f172a,40%,#b91c1c,52%,#0f172a)] bg-[length:200%_100%] bg-clip-text text-transparent animate-shine dark:bg-[linear-gradient(110deg,#ffffff,42%,#facc15,54%,#ffffff)] ${className}`}
    >
      {text}
    </span>
  );
}
