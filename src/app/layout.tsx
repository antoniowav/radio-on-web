import type { Metadata } from "next";
import { Fraunces, Space_Grotesk, Space_Mono } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { PlayerProvider } from "@/lib/player";
import { MiniPlayer } from "@/components/mini-player";

const fraunces = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
  axes: ["opsz", "SOFT", "WONK"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-sans",
  subsets: ["latin"],
});

const spaceMono = Space_Mono({
  variable: "--font-mono",
  weight: ["400", "700"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Radio — a curated internet-radio player",
  description:
    "Hand-picked underground radio stations. Ambient, techno, synthwave, funk and the tastemakers in between. No accounts, no ads — just bangers.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${spaceGrotesk.variable} ${spaceMono.variable} h-full`}
    >
      <body className="min-h-full antialiased">
        <Suspense>
          <PlayerProvider>
            {children}
            <MiniPlayer />
          </PlayerProvider>
        </Suspense>
      </body>
    </html>
  );
}
