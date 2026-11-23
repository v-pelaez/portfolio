# Portfolio (Nuxt 4 SSG)

Personal portfolio: Nuxt 4, TypeScript strict, Tailwind CSS v4, i18n (EN/ES), static generation, deployed to Cloudflare Pages.

## Workflow
- Branches: `main` (release), `dev` (integration), `epic/<slug>`, `ticket/<slug>`.
- Hosting: GitHub (`origin`). Use `gh` for pull requests.
- Package manager: npm (until the scaffolding ticket decides otherwise; update this file then).

## Commands (set by the scaffolding ticket; update here)
- Install: `npm install`
- Check command: `npm run check` (lint + typecheck + tests + `check:content`; must exit 0)
- Subset of tests: `npx vitest run <path>`
- Build: `npm run generate`

## Ticket worktrees
Each ticket runs in its own git worktree: run `npm install` there. No services or databases needed; if a dev server is started, use a unique port per ticket (`--port`).

## Pre-push
Run `npm run check` and `npm run generate` on the epic branch before pushing.

## UI rules
Dark theme by default (no FOUC), Gruvbox tokens via Tailwind `@theme`, WCAG AA contrast, respect `prefers-reduced-motion`.
