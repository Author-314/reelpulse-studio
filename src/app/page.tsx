import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CalendarClock,
  CloudUpload,
  Cpu,
  Film,
  KeyRound,
  LayoutDashboard,
  Play,
  Radio,
} from "lucide-react";

const BG_VIDEO =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260808_064556_051587f1-74a1-4336-8c05-4dde3594ed05.mp4";

const NAV_LINKS = [
  ["Dashboard", "/dashboard"],
  ["Analytics", "/analytics"],
  ["Upload", "/upload"],
  ["Calendar", "/calendar"],
  ["Guide", "/guide"],
] as const;

const PIPELINE = [
  { label: "Source", value: "9:16 MP4 / MOV", icon: Film },
  { label: "Stream", value: "Vercel Blob 300 MB", icon: CloudUpload },
  { label: "Scheduler", value: "15m Cron · IST", icon: CalendarClock, highlight: true },
  { label: "YouTube", value: "Native publishAt", icon: Radio },
  { label: "Meta", value: "IG & FB Reels API", icon: Cpu },
];

const WORKSPACES = [
  { href: "/dashboard", title: "Overview Dashboard", desc: "Cross-platform views, watch time, realtime 48h/60m pulse, 3D skyline, and queue.", icon: LayoutDashboard },
  { href: "/analytics", title: "Analytics Studio", desc: "Traffic sources, retention curve vs. benchmark, demographics, and 7×24 heatmap.", icon: BarChart3 },
  { href: "/upload", title: "Upload & Schedule", desc: "Direct browser upload up to 300 MB with 9:16 safe-zone preview and IST scheduling.", icon: CloudUpload },
  { href: "/calendar", title: "Calendar & Queue", desc: "Month grid, manual queue runner, per-platform status badges, and partial retries.", icon: CalendarClock },
  { href: "/accounts", title: "Accounts & APIs", desc: "Live env checklist, YouTube OAuth helper, and one-click Meta Graph connection test.", icon: KeyRound },
  { href: "/guide", title: "Setup & API Guides", desc: "Step-by-step walkthroughs for Studio login, uploads, YouTube API, and Meta Graph.", icon: BookOpen },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-black text-[#f0f0f0]">
      {/* Vantage-inspired full-viewport cinematic hero */}
      <section className="relative flex min-h-[92vh] flex-col justify-between overflow-hidden bg-black px-6 pt-6 pb-10 sm:px-12 sm:pb-14">
        <video
          className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover"
          autoPlay
          muted
          loop
          playsInline
          disablePictureInPicture
          aria-hidden="true"
        >
          <source src={BG_VIDEO} type="video/mp4" />
        </video>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(0,0,0,.35), rgba(0,0,0,.15) 30%, rgba(0,0,0,.45) 80%, #000 100%), radial-gradient(ellipse at 44% 54%, transparent 28%, rgba(0,0,0,.55) 100%)",
          }}
        />

        {/* Top Bar */}
        <header className="relative z-10 mx-auto flex w-full max-w-[1320px] items-center justify-between gap-6">
          <div className="flex items-center gap-10">
            <Link href="/" className="flex items-center gap-2.5" aria-label="ReelPulse home">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#ededed] text-black shadow">
                <span className="h-2.5 w-2.5 rotate-45 rounded-[2px] bg-[#0a0b0b]" />
              </span>
              <span className="font-display text-[15px] font-bold tracking-tight text-white">ReelPulse</span>
            </Link>
            <nav className="hidden items-center gap-8 text-[15px] text-white/75 md:flex">
              {NAV_LINKS.map(([label, href]) => (
                <Link key={href} href={href} className="transition hover:text-white">
                  {label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-6">
            <div className="hidden border-l-2 border-white/40 pl-3 text-xs leading-tight sm:block">
              <div className="text-white/65">Scheduler</div>
              <div className="font-mono text-white/95">15m Cron · Asia/Kolkata</div>
            </div>
            <Link
              href="/dashboard"
              className="inline-flex h-10 items-center rounded-[7px] bg-white px-5 text-sm font-semibold text-[#101010] shadow transition hover:brightness-95"
            >
              Open Studio
            </Link>
          </div>
        </header>

        {/* Bottom Hero Split: Left Copy + Right Glass Preview Card */}
        <div className="relative z-10 mx-auto mt-16 flex w-full max-w-[1320px] flex-col items-start justify-between gap-10 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <h1 className="font-display text-4xl font-medium leading-[1.06] tracking-[-0.04em] text-white drop-shadow sm:text-6xl lg:text-7xl">
              <span className="block">Stop Digging</span>
              <span className="block text-[#d3cfcf]/80">Through Studios.</span>
            </h1>
            <p className="mt-5 max-w-[46ch] text-base leading-relaxed text-[#e2e5e4]/85 drop-shadow sm:text-lg">
              Your short-form metrics are scattered across YouTube, Instagram, and Facebook.
              ReelPulse brings analytics and 300 MB multi-platform scheduling into one self-hosted signal.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-5">
              <Link
                href="/dashboard"
                className="inline-flex h-11 items-center gap-3 rounded-[7px] bg-white pl-4 pr-1.5 text-[15px] font-medium text-[#111] shadow transition hover:brightness-95"
              >
                <span>Get Started</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-[6px] bg-[#070909] text-white">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
              <Link href="/guide" className="border-b border-white/30 pb-0.5 text-sm text-white/80 hover:text-white">
                Setup &amp; API tutorials
              </Link>
              <a
                href="https://github.com/Author-314/reelpulse-studio"
                target="_blank"
                rel="noreferrer"
                className="border-b border-white/30 pb-0.5 text-sm text-white/80 hover:text-white"
              >
                GitHub
              </a>
            </div>
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-1 font-mono text-xs text-white/55">
              <span>Next.js 16 · Turbopack</span>
              <span>YouTube Data v3 + Analytics</span>
              <span>Meta Graph v25</span>
              <span>MIT License</span>
            </div>
          </div>

          {/* Vantage-style dark glass card */}
          <Link
            href="/upload"
            className="group w-full max-w-[230px] rounded-2xl border border-white/15 p-2.5 shadow-2xl backdrop-blur-md transition hover:border-white/30"
            style={{ background: "linear-gradient(145deg, rgba(24,22,20,.82), rgba(5,12,14,.88))" }}
          >
            <div className="relative flex aspect-square flex-col items-center justify-center overflow-hidden rounded-xl bg-[#101a1e] p-4 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/35 bg-black/45 backdrop-blur-sm transition group-hover:scale-105">
                <Play className="h-5 w-5 fill-white text-white" />
              </div>
              <span className="mt-3 font-mono text-[11px] uppercase tracking-widest text-white/75">
                9:16 Direct Stream
              </span>
              <span className="mt-1 text-xs text-white/50">Demo mode ready</span>
            </div>
            <div
              className="mt-2.5 flex h-10 w-full items-center justify-center rounded-xl border border-white/20 text-sm font-medium text-white"
              style={{ background: "linear-gradient(145deg, rgba(26,34,36,.86), rgba(16,29,33,.9))" }}
            >
              Launch Uploader
            </div>
          </Link>
        </div>
      </section>

      {/* Pipeline + Workspace Directory */}
      <main className="mx-auto max-w-[1320px] px-6 py-20 sm:px-12">
        <div className="rounded-2xl border border-white/10 bg-[#111] p-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {PIPELINE.map(({ label, value, icon: Icon, highlight }, idx) => (
              <div key={label} className="flex shrink-0 items-center gap-2">
                <div
                  className={`flex items-center gap-3 rounded-xl border bg-[#161616] px-4 py-3 ${
                    highlight ? "border-[#38bdf8]/40" : "border-white/10"
                  }`}
                >
                  <Icon className={`h-4 w-4 shrink-0 ${highlight ? "text-[#38bdf8]" : "text-white/60"}`} />
                  <div>
                    <div className="font-mono-label text-[10px] text-white/55">{label}</div>
                    <div className="font-mono text-[13px] whitespace-nowrap text-white">{value}</div>
                  </div>
                </div>
                {idx < PIPELINE.length - 1 && <ArrowRight className="h-4 w-4 shrink-0 text-white/35" />}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {WORKSPACES.map(({ href, title, desc, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-[#111] p-5 transition hover:border-white/25 hover:bg-[#161616]"
            >
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <Icon className="h-5 w-5 text-white/65 transition group-hover:text-[#38bdf8]" />
                  <span className="font-mono text-[11px] text-white/40">{href}</span>
                </div>
                <h2 className="font-display text-base font-medium text-white">{title}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-white/65">{desc}</p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-white/65 group-hover:text-white">
                Open <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
