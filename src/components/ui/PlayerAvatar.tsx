"use client";

export function PlayerAvatar({
  name,
  url,
  avatarUrl,
  size = "md",
}: {
  name: string;
  url?: string | null;
  avatarUrl?: string | null;
  size?: "sm" | "md" | "lg" | "xl";
}) {
  const sizes = {
    sm: "h-8 w-8 text-xs",
    md: "h-10 w-10 text-sm",
    lg: "h-14 w-14 text-lg",
    xl: "h-20 w-20 text-2xl",
  };

  const initials = name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const imgSrc = url || avatarUrl;

  if (imgSrc) {
    return (
      <img
        src={imgSrc}
        alt={name}
        crossOrigin="anonymous"
        className={`${sizes[size]} shrink-0 rounded-full border border-white/15 object-cover bg-zinc-900`}
      />
    );
  }

  return (
    <div
      className={`${sizes[size]} flex shrink-0 items-center justify-center rounded-full border border-red-500/30 bg-gradient-to-br from-red-800 via-zinc-900 to-blue-900 font-bold text-white`}
    >
      {initials || "EF"}
    </div>
  );
}
