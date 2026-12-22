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
  Radio,
  ShieldCheck,
} from "lucide-react";

const PIPELINE = [
  { label: "Source", value: "9:16 MP4 / MOV", icon: Film },
  { label: "Stream", value: "Vercel Blob 300 MB", icon: CloudUpload },
  { label: "Scheduler", value: "15m Cron · IST", icon: CalendarClock, highlight: true },
  { label: "YouTube", value: "Native publishAt", icon: Radio },
  { label: "Meta", value: "IG & FB Reels API", icon: Cpu },
];

const WORKSPACES = [
  {
    href: "/dashboard",
    title: "Overview Dashboard",
    desc: "Cross-platform views, watch time, realtime 48h/60m pulse, 3D skyline, and upcoming queue.",
    icon: LayoutDashboard,
  },
  {
    href: "/analytics",
    title: "Analytics Studio",
    desc: "Traffic sources, retention curve vs. benchmark, audience demographics, and 7 × 24 active heatmap.",
    icon: BarChart3,
  },
  {
    href: "/upload",
    title: "Upload & Schedule",
    desc: "Drag-and-drop direct browser upload up to 300 MB with 9:16 safe-zone preview and timezone scheduling.",
    icon: CloudUpload,
  },
  {
    href: "/calendar",
    title: "Calendar & Queue",
    desc: "Month-by-month schedule view, manual queue runner, per-platform status badges, and partial-retry recovery.",
    icon: CalendarClock,
  },
  {
    href: "/accounts",
    title: "Accounts & APIs",
    desc: "Live environment checklist, YouTube OAuth token helper, and one-click Meta Graph connection test.",
    icon: KeyRound,
  },
  {
    href: "/guide",
    title: "Setup & API Guides",
    desc: "Step-by-step walkthroughs for Studio login, Reel uploads, Google Cloud YouTube API, and Meta Graph API.",
    icon: BookOpen,
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#0f0f0f] text-[#f0f0f0]">
      {/* Top Navigation (Astra-inspired 72px header) */}
      <header className="mx-auto flex h-[72px] max-w-[1240px] items-center justify-between gap-6 px-5 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-md border border-white/15 bg-[#181818]">
            <span className="h-2.5 w-2.5 rotate-45 rounded-[2px] bg-[#f0f0f0]" />
          </span>
          <span className="font-display text-[15px] font-bold tracking-tight text-[#f0f0f0]">
            ReelPulse
          </span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm text-[#a3a3a3] md:flex">
          <Link href="/dashboard" className="transition hover:text-[#f0f0f0]">
            Dashboard
          </Link>
          <Link href="/analytics" className="transition hover:text-[#f0f0f0]">
            Analytics
          </Link>
          <Link href="/upload" className="transition hover:text-[#f0f0f0]">
            Upload
          </Link>
          <Link href="/calendar" className="transition hover:text-[#f0f0f0]">
            Calendar
          </Link>
          <Link href="/guide" className="transition hover:text-[#f0f0f0]">
            Guide
          </Link>
          <a
            href="https://github.com/Author-314/reelpulse-studio"
            target="_blank"
            rel="noreferrer"
            className="transition hover:text-[#f0f0f0]"
          >
            GitHub
          </a>
        </nav>

        <Link
          href="/dashboard"
          className="inline-flex h-9 items-center rounded-full bg-white/[0.085] px-4 text-sm font-medium text-[#f0f0f0] transition hover:bg-white/[0.14]"
        >
          Open Studio
        </Link>
      </header>

      <main className="mx-auto max-w-[1240px] px-5 pb-24 sm:px-8">
        {/* Hero */}
        <section className="pt-16 pb-16 sm:pt-24 sm:pb-24">
          <h1 className="font-display max-w-[18ch] text-4xl font-bold leading-[1.08] text-[#f0f0f0] sm:text-6xl">
            One studio for every short you ship.
          </h1>
          <p className="mt-6 max-w-[48ch] text-base leading-relaxed text-[#a3a3a3] sm:text-lg">
            Self-hosted analytics and multi-platform scheduling for YouTube Shorts, Instagram Reels,
            and Facebook Pages — using official free APIs with zero subscriptions.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link
              href="/dashboard"
              className="inline-flex h-12 items-center gap-2.5 rounded-full bg-[#f0f0f0] px-6 text-[15px] font-semibold text-[#0f0f0f] transition hover:bg-white"
            >
              Open Dashboard
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/guide"
              className="border-b border-white/20 pb-0.5 text-sm text-[#a3a3a3] transition hover:border-[#a3a3a3] hover:text-[#f0f0f0]"
            >
              Setup &amp; API tutorials
            </Link>
            <a
              href="https://github.com/Author-314/reelpulse-studio"
              target="_blank"
              rel="noreferrer"
              className="border-b border-white/20 pb-0.5 text-sm text-[#a3a3a3] transition hover:border-[#a3a3a3] hover:text-[#f0f0f0]"
            >
              Source on GitHub
            </a>
          </div>

          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-1 font-mono text-xs text-[#6f6f6f]">
            <span>
              <strong className="font-medium text-[#a3a3a3]">Next.js 16</strong> · Turbopack
            </span>
            <span>YouTube Data v3 + Analytics</span>
            <span>Meta Graph v22</span>
            <span>MIT License</span>
          </div>
        </section>

        {/* Publishing Pipeline Shelf (Astra Engine-style) */}
        <section className="pt-8">
          <div className="mb-8">
            <h2 className="font-display text-2xl font-bold text-[#f0f0f0] sm:text-4xl">
              Publishing pipeline
            </h2>
            <p className="mt-3 max-w-[54ch] text-base text-[#a3a3a3]">
              Upload one 9:16 master from your browser. ReelPulse streams it straight to storage,
              schedules YouTube natively, and publishes Instagram and Facebook Reels on cue.
            </p>
          </div>

          <div className="rounded-2xl bg-[#151515] p-3.5 sm:p-4">
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {PIPELINE.map((node, idx) => {
                const Icon = node.icon;
                return (
                  <div key={node.label} className="flex shrink-0 items-center gap-2">
                    <div
                      className={`flex items-center gap-3 rounded-xl border bg-[#181818] px-4 py-3 ${
                        node.highlight
                          ? "border-[#38bdf8]/40"
                          : "border-[#2a2a2a]"
                      }`}
                    >
                      <Icon
                        className={`h-5 w-5 shrink-0 ${
                          node.highlight ? "text-[#38bdf8]" : "text-[#a3a3a3]"
                        }`}
                      />
                      <div>
                        <div className="font-mono-label text-[10px] text-[#a3a3a3]">
                          {node.label}
                        </div>
                        <div className="font-mono text-[13px] text-[#f0f0f0] whitespace-nowrap">
                          {node.value}
                        </div>
                      </div>
                    </div>
                    {idx < PIPELINE.length - 1 && (
                      <ArrowRight className="h-4 w-4 shrink-0 text-[#6f6f6f]" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Hairline Spec Grid (Astra spec style) */}
          <dl className="mt-10 grid gap-x-14 md:grid-cols-2">
            {[
              {
                dt: "Uploads",
                dd: "Direct browser-to-Blob streaming up to 300 MB — bypasses the 4.5 MB serverless payload limit and streams directly to YouTube without buffering in RAM.",
              },
              {
                dt: "Scheduling",
                dd: "YouTube receives native publishAt timestamps immediately; Instagram and Facebook run via 15-minute Vercel Schedules with non-blocking container polling.",
              },
              {
                dt: "Recovery",
                dd: "If one network fails, posts enter Partial status so you can retry only the failed platform without duplicating already-published Reels.",
              },
              {
                dt: "Privacy",
                dd: "Protected by an HTTP-only signed cookie login gate when DASHBOARD_PASSWORD is set. All OAuth tokens stay strictly server-side.",
              },
            ].map((item) => (
              <div
                key={item.dt}
                className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-4 border-t border-white/[0.08] py-4 text-sm"
              >
                <dt className="font-mono-label pt-0.5 text-[#a3a3a3]">{item.dt}</dt>
                <dd className="text-[#d4d4d4] leading-relaxed">{item.dd}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Multi-Page Workspace Directory */}
        <section className="pt-24 sm:pt-32">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#f0f0f0] sm:text-4xl">
                Every workflow, its own page
              </h2>
              <p className="mt-3 max-w-[54ch] text-base text-[#a3a3a3]">
                Focused workspaces for telemetry, uploads, calendar scheduling, and API setup —
                no cluttered single-screen walls.
              </p>
            </div>
            <Link
              href="/upload"
              className="inline-flex h-10 items-center gap-2 rounded-full bg-white/[0.085] px-4 text-sm font-medium text-[#f0f0f0] transition hover:bg-white/[0.14]"
            >
              Schedule a Reel <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {WORKSPACES.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#151515] p-5 transition hover:border-white/20 hover:bg-[#181818]"
                >
                  <div>
                    <div className="mb-4 flex items-center justify-between">
                      <Icon className="h-5 w-5 text-[#a3a3a3] transition group-hover:text-[#38bdf8]" />
                      <span className="font-mono text-[11px] text-[#6f6f6f]">{item.href}</span>
                    </div>
                    <h3 className="font-display text-base font-medium text-[#f0f0f0]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#a3a3a3]">{item.desc}</p>
                  </div>
                  <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-[#a3a3a3] transition group-hover:text-[#f0f0f0]">
                    Open page <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Quick Start Banner */}
        <section className="pt-24 sm:pt-32">
          <div className="flex flex-wrap items-center justify-between gap-6 rounded-2xl border border-white/[0.08] bg-[#151515] p-6 sm:p-8">
            <div className="max-w-xl">
              <div className="flex items-center gap-2 text-sm font-medium text-[#f0f0f0]">
                <ShieldCheck className="h-4 w-4 text-[#38bdf8]" />
                Works immediately in Demo Mode — connect keys when ready
              </div>
              <p className="mt-2 text-sm text-[#a3a3a3]">
                Explore the full dashboard with sample telemetry first, then follow the built-in
                Google Cloud and Meta Graph API walkthroughs to go live.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/guide"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-white/[0.085] px-5 text-sm font-medium text-[#f0f0f0] transition hover:bg-white/[0.14]"
              >
                Read API Guide
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-[#f0f0f0] px-5 text-sm font-semibold text-[#0f0f0f] transition hover:bg-white"
              >
                Launch Studio <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/[0.08] py-10">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-4 px-5 text-xs text-[#6f6f6f] sm:px-8">
          <div className="flex items-center gap-3">
            <span className="font-display font-bold text-[#f0f0f0]">ReelPulse</span>
            <span>·</span>
            <span>MIT License</span>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-[#a3a3a3]">
            <Link href="/dashboard" className="hover:text-[#f0f0f0]">
              Dashboard
            </Link>
            <Link href="/analytics" className="hover:text-[#f0f0f0]">
              Analytics
            </Link>
            <Link href="/upload" className="hover:text-[#f0f0f0]">
              Upload
            </Link>
            <Link href="/calendar" className="hover:text-[#f0f0f0]">
              Calendar
            </Link>
            <Link href="/accounts" className="hover:text-[#f0f0f0]">
              Accounts
            </Link>
            <Link href="/guide" className="hover:text-[#f0f0f0]">
              Guide
            </Link>
            <a
              href="https://github.com/Author-314/reelpulse-studio"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#f0f0f0]"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
