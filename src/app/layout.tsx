import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  weight: ["400", "500", "600", "700"],
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "ReelPulse Studio — 3D Creator Analytics & Scheduler",
  description:
    "Unified 3D analytics studio and Reel/Short scheduler for YouTube Shorts, Instagram Reels, and Facebook Page Reels.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${plusJakarta.variable} dark h-full`}
    >
      <body className="min-h-full bg-[#06090F] text-[#F1F5F9] antialiased selection:bg-[#FF3B5C]/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
