# ReelPulse

**Unified short-form analytics and multi-platform Reel/Short scheduler for YouTube Shorts, Instagram Reels, and Facebook Pages.**

[![Live Demo](https://img.shields.io/badge/Live-reelpulse--studio.vercel.app-0f0f0f?style=flat-square&logo=vercel)](https://reelpulse-studio.vercel.app/)
[![Next.js](https://img.shields.io/badge/Next.js-16.5-0f0f0f?style=flat-square&logo=nextdotjs)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-38BDF8?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-10B981?style=flat-square)](./LICENSE)

ReelPulse is a self-hosted creator workspace built on Next.js 16 and official free APIs. Inspect cross-platform performance in one dashboard, stream vertical 9:16 videos up to 300 MB straight from your browser to Vercel Blob, and publish on schedule across YouTube, Instagram, and Facebook — with zero third-party SaaS subscriptions.

---

## Features

- **Cross-Platform Telemetry (`/dashboard` & `/analytics`)** — Unified views, watch hours, realtime 48h/60m pulse, interactive 3D WebGL skyline & traffic ring (with 2D/WebGL fallbacks), retention curve vs. benchmark, audience demographics, and a 7 × 24 active-hours heatmap.
- **Direct 300 MB Browser Uploads (`/upload`)** — Drag-and-drop MP4/MOV upload directly to Vercel Blob, automatic 9:16 & duration checks, 3D phone safe-zone preview, and timezone-aware scheduling.
- **Automated Multi-Platform Publishing (`/calendar`)** — Native YouTube `publishAt` scheduling, non-blocking Instagram Reels container polling, 3-step Facebook Page resumable Reels uploads, 15-minute Vercel Schedules runner, and **Partial** retry recovery so succeeded platforms are never re-uploaded.
- **Built-In Setup & API Guides (`/guide` & `/accounts`)** — Interactive step-by-step tutorials for Google Cloud (YouTube OAuth) and Meta Graph API (Instagram & Facebook), plus live environment diagnostics and a one-click Meta connection test.
- **Private Single-Creator Security** — Optional `DASHBOARD_PASSWORD` gate backed by HTTP-only HMAC-signed cookies, OAuth CSRF `state` cookies, strict Blob URL validation, and server-side-only secrets.

## Pages & Routes

| Route | Purpose |
| --- | --- |
| `/` | Front page — overview, publishing pipeline, and workspace directory |
| `/dashboard` | Creator command center — KPIs, 3D views skyline, realtime pulse, upcoming queue |
| `/analytics` | Deep telemetry — Reach & Traffic, Content & Retention, Audience Heatmap, Compare |
| `/upload` | Drag-and-drop uploader, 9:16 safe-zone preview, and multi-platform scheduler |
| `/calendar` | Month-by-month calendar grid, queue runner, status badges, and partial retries |
| `/accounts` | Connection cards, YouTube OAuth helper, Meta test button, env checklist |
| `/guide` | Onboarding — Studio login guide, upload walkthrough, YouTube & Meta API setup |

## Quick Start

### Prerequisites

- **Node.js 22+** (required by Next.js 16 and `@vercel/blob`)
- A free [Vercel](https://vercel.com/) account (for Blob storage and 15-minute Schedules)

### Local Development

```bash
git clone https://github.com/Author-314/reelpulse-studio.git
cd reelpulse-studio
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The app works immediately in **Demo Preview** mode without any API keys.

### Verification

```bash
npx tsc --noEmit
npm run lint
npm run build
```

## Environment Variables

Configure these in **Vercel → Project Settings → Environment Variables** (or `.env.local` for local dev). Never prefix secrets with `NEXT_PUBLIC_`.

| Variable | Required | Description |
| --- | --- | --- |
| `DASHBOARD_PASSWORD` | Recommended | Enables the signed-cookie login screen across all pages and APIs |
| `CRON_SECRET` | Recommended | Authorizes automated `/api/publish/due` schedule runs |
| `BLOB_READ_WRITE_TOKEN` | For uploads | Auto-provisioned when you connect a Vercel Blob store |
| `YOUTUBE_CLIENT_ID` | For YouTube | Google Cloud OAuth 2.0 Web Client ID |
| `YOUTUBE_CLIENT_SECRET` | For YouTube | Google Cloud OAuth 2.0 Web Client Secret |
| `YOUTUBE_REFRESH_TOKEN` | For YouTube | Generated via `/api/oauth/youtube/start` |
| `YOUTUBE_CHANNEL_ID` | For YouTube | Target YouTube channel ID (`UC…`) |
| `META_ACCESS_TOKEN` | For Instagram | Long-lived Meta Graph API token |
| `IG_USER_ID` | For Instagram | Instagram Professional/Creator account ID |
| `FB_PAGE_ID` | For Facebook | Linked Facebook Page ID |
| `FB_PAGE_ACCESS_TOKEN` | For Facebook | Facebook Page access token for Reels publishing |

## Tech Stack

- **Framework:** Next.js 16.5 (App Router, Turbopack), React 19, TypeScript
- **Styling:** Tailwind CSS v4, Martian Mono, Inter, JetBrains Mono
- **Visualization:** Three.js (WebGL), Recharts, Lucide Icons
- **Storage & Scheduling:** `@vercel/blob`, Vercel Schedules (`vercel.json`), Zod validation

## Contributing & Community

- [Contributing Guide](./CONTRIBUTING.md)
- [Code of Conduct](./CODE_OF_CONDUCT.md)
- [Security Policy](./SECURITY.md)
- [Accessibility Statement](./ACCESSIBILITY.md)

## License

Released under the [MIT License](./LICENSE).
