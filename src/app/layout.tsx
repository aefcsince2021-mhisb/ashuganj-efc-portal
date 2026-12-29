import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Inter, Hind_Siliguri } from "next/font/google";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-heading",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["500", "600", "700"],
  variable: "--font-bangla",
  display: "swap",
});

function getSafeSiteUrl(): string {
  const raw = (
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.URL ||
    "https://ashuganj-efc-portal.netlify.app"
  )
    .trim()
    .replace(/^["']|["']$/g, "");
  const withProto =
    raw.startsWith("http://") || raw.startsWith("https://") ? raw : `https://${raw}`;
  try {
    return new URL(withProto).toString().replace(/\/$/, "");
  } catch {
    return "https://ashuganj-efc-portal.netlify.app";
  }
}

const siteUrl = getSafeSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Ashuganj eFootball Community (AEFC) | Official Club Portal",
  description:
    "PASSION • POWER • PRIDE — Official Ashuganj eFC Leaderboard, Live Bengali News, Tournaments, H2H Analytics & Matchday Posters.",
  manifest: "/manifest.json",
  icons: {
    icon: "/club-logo.jpg",
    shortcut: "/club-logo.jpg",
    apple: "/club-logo.jpg",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Ashuganj eFC",
  },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "Ashuganj eFootball Community (AEFC)",
    title: "Ashuganj eFootball Community (AEFC) ?",
    description:
      "PASSION • POWER • PRIDE • EST-2023 — Official Club Leaderboard, Live News, Solo/BID/UCL Tournaments & Matchday Posters.",
    images: [
      {
        url: "/club-logo.jpg",
        width: 1200,
        height: 1200,
        alt: "Ashuganj eFootball Community (AEFC) Official Club Crest",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ashuganj eFootball Community (AEFC) ?",
    description:
      "PASSION • POWER • PRIDE — Official Club Leaderboard, Live News, Tournaments & H2H Portal.",
    images: ["/club-logo.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#070E1F",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${bricolage.variable} ${inter.variable} ${hindSiliguri.variable}`}
    >
      <head>
        <meta name="darkreader-lock" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                const t = localStorage.getItem('aefc-theme');
                if (t === 'dark') document.documentElement.classList.add('dark');
                else document.documentElement.classList.remove('dark');
                if ('serviceWorker' in navigator) {
                  window.addEventListener('load', () => {
                    navigator.serviceWorker.register('/sw.js').catch(() => {});
                  });
                }
              } catch (e) {}
            `,
          }}
        />
      </head>
      <body className="min-h-screen font-sans antialiased selection:bg-emerald-500/30 selection:text-emerald-950 dark:selection:text-white">
        {children}
      </body>
    </html>
  );
}
