import type { Metadata } from "next";

const SITE_URL = "https://ashuganj-efc-portal.vercel.app";

export const metadata: Metadata = {
  title: "Install AEFC App | Ashuganj eFootball Community",
  description:
    "PASSION • POWER • PRIDE • EST-2023 — Install the official Ashuganj eFootball Community App.",
  icons: {
    icon: "/club-logo.jpg",
    apple: "/club-logo.jpg",
  },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/install`,
    siteName: "Ashuganj eFootball Community (AEFC)",
    title: "Install AEFC App — Ashuganj eFootball Community",
    description:
      "PASSION • POWER • PRIDE • EST-2023 — Official Club Leaderboard, Matches & Tournaments.",
    images: [
      {
        url: `${SITE_URL}/club-logo.jpg`,
        width: 1200,
        height: 1200,
        alt: "Ashuganj eFootball Community Logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Install AEFC App — Ashuganj eFootball Community",
    description: "PASSION • POWER • PRIDE • EST-2023 — Install Official AEFC App.",
    images: [`${SITE_URL}/club-logo.jpg`],
  },
};

export default function InstallLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
