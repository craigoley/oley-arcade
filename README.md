# OleyArcade

The front-door umbrella site for the Oley family's collection of AI-powered web games.
Production: **[https://oleyarcade.com](https://oleyarcade.com)**

[![Deployed on Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-black?style=for-the-badge&logo=vercel)](https://oleyarcade.com)

## Overview

A single-page Next.js (App Router) + React 19 site whose homepage links out to the
family's games (each hosted on its own domain). Originally scaffolded with
[v0.dev](https://v0.dev), now maintained directly in this repository.

## Tech stack

- **Next.js 16** (App Router, Turbopack) + **React 19**
- **pnpm** (pinned via `packageManager`), Tailwind CSS, TypeScript
- Deployed on **Vercel**. A commit that changes only the plan, docs, `.github/`, `.remudero/` or a Markdown file in
  the root folder is not built (`scripts/skip-vercel-build.sh`). A redeploy always builds, and so does a branch whose
  last deployment is missing from Vercel's clone, for example after a rebase.

## Local development

```bash
corepack pnpm install --frozen-lockfile
corepack pnpm dev        # http://localhost:3000
```

Other scripts: `pnpm build` (production build), `pnpm lint` (ESLint),
`pnpm test` (Vitest component tests), and
`tsc --noEmit` for type-checking.

## CI

Every PR runs a `verify` gate (install → typecheck → lint → test → build) plus CodeQL,
OSV-Scanner, and dependency-review. See `.github/workflows/`.

## Live check

`.github/workflows/live-check.yml` runs `scripts/live-check.sh` every hour (minute 41), and it can also be run by hand from the Actions tab (workflow_dispatch).

The script probes the production home page, its `og:image` share image, `/manifest.webmanifest`, and every game's link and card screenshot listed in `app/page.tsx`.

A failing run opens one issue titled "Live check failing on oleyarcade.com". The next healthy run closes it.

To run it locally, use `scripts/live-check.sh [base-url]` (default `https://oleyarcade.com`). It needs `curl` and `jq`.
