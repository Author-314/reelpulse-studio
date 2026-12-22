# Contributing to ReelPulse Studio

Thanks for helping improve ReelPulse Studio! Keep changes focused, minimal, and verified before opening a pull request.

## Local Setup

1. Install **Node.js 22+** (required by Next.js 16 and `@vercel/blob`).
2. Install dependencies:
   ```bash
   npm ci
   ```
3. Copy `.env.example` to `.env.local` (optional — the app runs in Demo Preview mode without API keys).
4. Start the development server:
   ```bash
   npm run dev
   ```

## Before Opening a Pull Request

Run all three checks locally and make sure they exit with zero errors:

```bash
npx tsc --noEmit
npm run lint
npm run build
```

## Guidelines

- **Never commit secrets or `.env.local` files.**
- Keep API routes authenticated with `isAuthenticated()` and validated with `zod`.
- Respect `prefers-reduced-motion` in any new 3D or CSS animations.
- Follow the Pull Request template and link any related issue.
