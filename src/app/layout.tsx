import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Martian_Mono } from "next/font/google";
import "./globals.css";

const martianMono = Martian_Mono({
  subsets: ["latin"],
  variable: "--font-martian-mono",
  weight: ["500", "700"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "ReelPulse — Short-Form Analytics & Multi-Platform Scheduler",
  description:
    "Unified analytics and Reel/Short scheduler for YouTube Shorts, Instagram Reels, and Facebook Page Reels.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${martianMono.variable} ${inter.variable} ${jetbrainsMono.variable} dark h-full`}
    >
      <body className="min-h-full bg-[#0f0f0f] text-[#f0f0f0] antialiased selection:bg-[#38bdf8]/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
