# Portfolio (Nuxt 4 SSG)

Personal portfolio: Nuxt 4, TypeScript strict, Tailwind CSS v4, i18n (EN/ES), static generation, deployed to Cloudflare Pages.

## Workflow
- Branches: `main` (release), `dev` (integration), `epic/<slug>`, `ticket/<slug>`.
- Hosting: GitHub (`origin`). Use `gh` for pull requests.
- Package manager: npm.

## Commands
- Install: `npm install`
- Check command: `npm run check` (lint + typecheck + vitest; must exit 0)
- Content check: `npm run check:content` fails while any `TODO:` remains in `app/data/projects.ts`, `app/config/site.ts` or `i18n/locales/*.json`. It is NOT part of `check` (expected to fail until the owner writes the content); run it before publishing.
- Links check: `npm run check:links` requests (HEAD, then GET) every external http(s) URL in `app/config/site.ts` and `app/data/projects.ts`; fails if any does not return 200 or if `TODO:`/`example.com` remains. Needs network, so it is NOT part of `check` nor per-push CI; run it before publishing.
- Subset of tests: `npx vitest run tests/<file>.test.ts` (all tests: `npm test`)
- Build: `npm run generate`
- Accessibility: `npm run test:a11y` (generates, then runs `tests/a11y.spec.ts` with `vitest.a11y.config.ts`: axe on `/`, `/es`, a project page and the 404 in dark and light, a keyboard walk and a 640px overflow check). Drives the INSTALLED Edge via `playwright-core` (`channel: 'msedge'`, no browser download) over `.output/public` served by `tests/helpers/static-server.ts`. NOT part of `check` nor per-push CI (needs a browser); it could be a separate CI job on a runner with Edge/Chrome.

## Ticket worktrees
Each ticket runs in its own git worktree: run `npm install` there. No services or databases needed; if a dev server is started, use a unique port per ticket (`--port`).

## Pre-push
Run `npm run check` and `npm run generate` on the epic branch before pushing.

## UI rules
Display font: Unbounded (expanded, OFL). Dark theme by default (no FOUC), crossed letter and action arrows in aqua (`--hot` = `--acid` in dark), Gruvbox tokens via Tailwind `@theme`, WCAG AA contrast, respect `prefers-reduced-motion`.

AA audit (PF-23): all token pairs pass AA, no token changed (ratios in a comment in `tokens.css`). Rules: `--hot` in light only on text >= 24px or decorative (3.86:1); `--acid` in light never on text (2.23:1); never use `text-field-fg/<opacity>` on `--field` (70% = 3.74:1, fails). The `.spec.ts` suite forces the theme with `localStorage.theme`.
