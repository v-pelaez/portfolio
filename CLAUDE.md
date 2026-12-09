# Portfolio (Nuxt 4 SSG)

Personal portfolio: Nuxt 4, TypeScript strict, Tailwind CSS v4, i18n (EN/ES), static generation, deployed to a self-hosted VPS (nginx) by the `deploy` job of `release.yml` on every push to `main` (see README, Deployment).

## Workflow
- Branches: `main` (release), `dev` (integration), `epic/<slug>`, `ticket/<slug>`.
- Hosting: GitHub (`origin`). Use `gh` for pull requests.
- Package manager: npm.

## Commands
- Node: >= 24 (`engines` in `package.json`; `unpdf` requires it), npm 11.
- Install: `npm install`
- Maintenance (README «Maintenance»): review with `npm outdated` and `npm audit`; update by hand with `npm update --save` and `npm audit fix`, never `--force`; `.npmrc` enforces versions >= 7 days old (`min-release-age=7`, npm >= 11.10) and `engine-strict=true`; no majors without their own task, TypeScript stays on 6 (`vue-tsc`); GitHub Actions follow the same 7-day rule (checked by hand) and are pinned to a full commit SHA with the version as a trailing comment; no bots.
- Check command: `npm run check` (lint + typecheck + vitest; must exit 0)
- Content check: `npm run check:content` fails while any `TODO:` remains in `app/data/projects.ts`, `app/config/site.ts` or `i18n/locales/*.json`. It is NOT part of `check` nor `ci.yml`: it runs in the `main` gate (`.github/workflows/release.yml`, PR to `main` and push to `main`).
- Links check: `npm run check:links` requests (HEAD, then GET) every external http(s) URL in `app/config/site.ts` and `app/data/projects.ts`; fails if any does not return 200 or if `TODO:`/`example.com` remains. URLs under the origin of `site.url` are not requested, and 429 and 999 are accepted only from `linkedin.com`/`www.linkedin.com`. Needs network, so it is NOT part of `check` nor `ci.yml`: it runs in the `main` gate (`release.yml`).
- Subset of tests: `npx vitest run tests/<file>.test.ts` (all tests: `npm test`)
- Build: `npm run generate`
- CI (`.github/workflows/ci.yml`, job `check`, Node 24): `npm ci`, lint, typecheck, `generate`, then `npm test`. `generate` goes first because `tests/seo-output.test.ts` and `tests/external-links.test.ts` read `.output/public`: without a build they are skipped locally but FAIL when `CI` is set.
- CV PDFs: `npm run build:cv` downloads the CV HTML from `v-pelaez/my-cv` at the pinned commit (`SHA` in `scripts/build-cv.mjs`, via `gh`), sanitises it in memory (no phone, every email becomes `contact@vpelaez.com`, no export bar) and prints ES plus the EN translation `scripts/cv/cv-fullstack.en.html` to `public/cv/victor-pelaez-fullstack-{es,en}.pdf` with the installed Edge. Run by hand (needs network and `gh`), NOT in `generate` nor CI; the PDFs are committed. Never commit the original HTML. When bumping the SHA, regenerate the EN file from `--sanitized-out <path outside the repo>`. `tests/cv-pdf.test.ts` reads the PDFs with `unpdf` and fails on any phone or other email.
- Favicon: `npm run build:favicon` (optional `-- --preview <dir>` writes 16/64 px PNGs, light and dark) turns the VP monogram (Fraunces italic P, WONK 1, opsz 144, SOFT 0, wght 560, rotated -4° in `--hot`; Unbounded 800 V) into `<path>`s (`subset-font` pins the variable axes, `opentype.js` extracts the outlines) and writes `public/favicon.svg` (no fonts or `<text>`; colours switch with `prefers-color-scheme`, so it follows the browser theme, not the site's), `public/favicon.ico` (32 px, light, PNG inside) and `public/apple-touch-icon.png` (180 px, light, full-bleed square). PNGs rasterised with the installed Edge (`playwright-core`). Run by hand, NOT in `generate` nor CI; the files are committed. Registered in `nuxt.config.ts` (`app.head.link`).
- Fonts: Unbounded comes from `@nuxt/fonts` (`nuxt.config.ts`: weights 700 and 800 only, subsets latin and latin-ext, preload of the two latin cuts). Fraunces is NOT loaded from `@fontsource-variable/fraunces`: `npm run build:fonts` cuts its latin italic (weights 300 to 600, no SOFT axis, the characters of the `unicode-range` in `main.css`) into `app/assets/fonts/fraunces-italic-latin.woff2` (about 56 KB instead of 150 KB), preloaded on every generated page by a `build:manifest` hook in `nuxt.config.ts`. All `font-serif` text must be italic (`tests/fonts.test.ts` checks it). Add a weight or a character to the font only by editing the CSS and re-running the script, by hand, NOT in `generate` nor CI; the file is committed.
- Portrait: `npm run build:portrait` reads `scripts/portrait/portrait*.jpg` (source photo, a local file that is NOT in the repo: git-ignored, so a fresh clone or a new worktree needs a copy before running it), flips it horizontally, crops 4:5 (head to chest), applies levels/gamma, dithers Floyd-Steinberg to 1 bit AT EACH final size and writes `public/images/about/portrait-{580,1160}.png` (`#1d2021` dots on `#fbf1c7`, same in both themes). Run by hand with the installed Edge (`playwright-core`), NOT in `generate` nor CI; the PNGs are committed. `check:content` also fails if the portrait path in `app/pages/index.vue` contains `-placeholder`.
- Accessibility: `npm run test:a11y` (generates, then runs `tests/a11y.spec.ts` with `vitest.a11y.config.ts`: axe on `/`, `/es`, a project page and the 404 in dark and light, a keyboard walk and a 640px overflow check). Drives the INSTALLED Edge via `playwright-core` (`channel: 'msedge'`, no browser download) over `.output/public` served by `tests/helpers/static-server.ts`. NOT part of `check` nor `ci.yml` (needs a browser): it runs in the `main` gate (`release.yml`, job `release-checks`, which installs Edge only if the runner lacks it). That job also runs `npm audit` as information only (`continue-on-error`).
- `main` is protected by the `protect-main` ruleset: updates require a PR with passing `check` (`ci.yml`) and `release-checks` (`release.yml`) checks, with no force push and no branch deletion.

## Ticket worktrees
Each ticket runs in its own git worktree: run `npm install` there. No services or databases needed; if a dev server is started, use a unique port per ticket (`--port`).

## Pre-push
Run `npm run check` and `npm run generate` on the epic branch before pushing. `check` skips the build tests when there is no `.output`; to run them as CI does, run `npm test` after `generate`.

## UI rules
Display font: Unbounded (expanded, OFL). Light theme by default (no FOUC; ignores `prefers-color-scheme`): light tokens live in `:root`, dark (option B) in `[data-theme="dark"]`, set by the head script only if `localStorage.theme === 'dark'`. Dark palette: `--hot`/`--acid`/`--focus` `#8ec07c` (7.79:1 on bg), `--display` `#fe8019` (6.49:1), `--field` `#e8731f` (`--field-fg` on it 5.39:1). Crossed letter and action arrows use `--hot`. Gruvbox tokens via Tailwind `@theme`, WCAG AA contrast, respect `prefers-reduced-motion`.

AA audit (PF-23, dark palette recalculated in PF-65): all token pairs pass AA (ratios in a comment in `tokens.css`). Rules: `--hot` in light only on text >= 24px or decorative (3.86:1); `--acid` in light never on text (2.23:1); never use `text-field-fg/<opacity>` on `--field` (70% = 3.74:1, fails). The `.spec.ts` suite forces the theme with `localStorage.theme`.
