import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/components/providers";
import { SnowfallCanvas } from "@/components/snowfall-canvas";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

const siteOrigin = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
  process.env.URL?.trim() ||
  process.env.DEPLOY_PRIME_URL?.trim() ||
  "https://sktech.lk"
).replace(/\/+$/, "");

const metadataBaseUrl = siteOrigin.endsWith("/santa")
  ? `${siteOrigin}/`
  : `${siteOrigin}/santa/`;

export const metadata: Metadata = {
  metadataBase: new URL(metadataBaseUrl),
  title: {
    default: "Secret Santa by S.K.Tech",
    template: "%s | Secret Santa by S.K.Tech",
  },
  description:
    "Create your glowing Christmas tree, invite friends to drop anonymous Secret Santa gifts, and unwrap them together on Christmas Eve!",
  openGraph: {
    title: "Secret Santa by S.K.Tech",
    description:
      "Be my Secret Santa! Create your glowing Christmas tree & collect anonymous Christmas gifts.",
    type: "website",
    siteName: "Secret Santa by S.K.Tech",
  },
  twitter: {
    card: "summary_large_image",
    title: "Secret Santa by S.K.Tech",
    description:
      "Be my Secret Santa! Create your glowing Christmas tree & collect anonymous Christmas gifts.",
  },
  manifest: "/santa/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Secret Santa",
  },
  icons: {
    icon: [
      { url: "/santa/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/santa/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/santa/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#c1121f",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${playfair.variable} dark`}
    >
      <head>
        <link rel="manifest" href="/santa/manifest.json" />
        <link rel="apple-touch-icon" href="/santa/icons/icon-192.png" />
      </head>
      <body className="font-sans antialiased bg-[#0b132b] text-slate-50 selection:bg-[#f4c430]/35">
        {/* Atmospheric Christmas night backdrop image */}
        <div
          aria-hidden="true"
          className="fixed inset-0 -z-20 pointer-events-none overflow-hidden"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/santa/images/christmas-night-sky.png"
            alt=""
            className="h-full w-full object-cover object-center opacity-50 mix-blend-screen scale-[1.02]"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 80% 55% at 50% 28%, rgba(244,196,48,0.08) 0%, rgba(11,19,43,0.45) 55%, rgba(7,12,28,0.9) 100%)",
            }}
          />
        </div>

        {/* Continuous 60fps ambient snowfall */}
        <SnowfallCanvas />

        <AppProviders>
          {/* Mobile-first 9:16 centered shell over the full-bleed snowy night */}
          <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-[448px] flex-col px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-5">
            {children}
          </div>
        </AppProviders>
      </body>
    </html>
  );
}
