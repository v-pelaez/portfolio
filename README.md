# Portfolio

Nuxt 4 (SSG), TypeScript strict, Tailwind CSS v4, i18n (EN/ES).

## Getting started

Requires Node 24 or newer (npm 11).

```bash
npm install
npm run dev -- --port 3000
```

## Checks

```bash
npm run check      # lint + typecheck + vitest
npm run generate   # static build into .output/public
npm run preview    # serve the generated build
```

What runs on GitHub Actions (Node 24):

| Check | Push / PR on any branch (`ci.yml`) | PR to `main` and push to `main` (`release.yml`) |
| --- | --- | --- |
| lint, typecheck | yes | yes (via `ci.yml`) |
| `generate`, then `npm test` (build tests mandatory) | yes | yes (via `ci.yml`) |
| `check:content` | no | yes |
| `check:links` (999 accepted only from linkedin.com; `site.url` not requested) | no | yes |
| `test:a11y` | no | yes |
| `npm audit` | no | informative (`continue-on-error`) |

The `main` gate (`release.yml`) is advisory: while the repository is private on GitHub's free plan there is no branch protection (a repository rule that can require checks to pass) or rulesets, so a red run does not block merging or pushing to `main`. The owner must check that `release-checks` is green on the pull request before merging to `main`.

The tests that read the build (`seo-output`, `external-links`) are skipped locally when there is no `.output/public`, but fail in CI (`CI` set). To run them locally, run `npm test` after `npm run generate`.

## Maintenance

Dependencies are updated by hand, with no bots. The root `.npmrc` sets two rules for everyone who installs the project:

- `min-release-age=7`: npm does not install versions published less than 7 days ago, so a hijacked or broken release has time to be detected and pulled. npm 11.10 or newer applies it; older npm versions silently ignore the rule (at most they print a warning), so check `npm -v` before updating.
- `engine-strict=true`: npm refuses to install with a Node version that does not satisfy the `engines` field of the project or of any dependency, instead of only warning. Nuxt 4.7 needs Node 24.15 or newer.

Update routine:

1. `npm outdated` lists pending updates and `npm audit` lists known vulnerabilities.
2. `npm update --save` takes patches and minors within the ranges in `package.json`. Majors are a separate task. TypeScript stays on 6: `vue-tsc` depends on its JavaScript API, which TypeScript 7 does not provide.
3. `npm audit fix`, never with `--force` (here it proposes downgrading Nuxt). Warnings whose fix is younger than 7 days, needs a major, or depends on Nuxt updating its own dependencies wait for a later round.
4. `npm run check`, `npm run generate` and `npm run test:a11y`.

If `npm update` stops with `ERESOLVE` on `esbuild` (npm fails to rearrange two copies of the same package), do not use `--force` or `--legacy-peer-deps`. Place the newer copy at the top level for the duration of the update: `npm install -D esbuild@<version required by vite>`, `npm update --save`, `npm uninstall -D esbuild`.

GitHub Actions (`.github/workflows/`) follow the same rule: move to a new version only when it is at least 7 days old. `.npmrc` does not cover them, so check the release date by hand. Each action is pinned to the full commit SHA of a release, with the version in a trailing comment: a version tag can be moved to newer code at any time, a SHA cannot. To update an action, change both the SHA and the comment in every workflow.

## SEO

- Per-route metadata, canonical and hreflang (`en`, `es`, `x-default`) come from `app/composables/usePageSeo.ts`; the pure URL logic lives in `app/utils/seo.ts`.
- The public URL is `site.url` in `app/config/site.ts` (feeds the sitemap, canonical and `og:url`). `public/robots.txt` hardcodes the same URL in its `Sitemap:` line: update both at deploy time.
- Regenerate the social card with `npm run build:og-image` (drives the installed Microsoft Edge through `playwright-core`). It writes `public/og-image.png` (1200x630) and reads the domain from `site.url`.

## Content

- UI text lives in `i18n/locales/{en,es}.json`; project content lives in `app/data/projects.ts` as typed `{ en, es }` text. Case studies are drafted from each project's repository (code, git history, docs) and reviewed by the owner on `dev`; published figures must come from a measurement or the repo's history.
- The portfolio shows four projects: Compendium (private repo, no live link), gearflow-api (source only, no deployment), Hermanos Peláez and Oasis Climb UI.
- Project captures go in `public/images/projects/<slug>.jpg` with `.webp` and `.avif` siblings at the same size (a test checks they exist); reuse the screenshots in each repo's `docs/` when they are good enough. Example with ffmpeg:

  ```bash
  ffmpeg -i in.png -vf scale=1600:-2 -q:v 4 out.jpg
  ffmpeg -i in.png -vf scale=1600:-2 -c:v libwebp -quality 80 out.webp
  ffmpeg -i in.png -vf scale=1600:-2 -c:v libaom-av1 -still-picture 1 -crf 32 -pix_fmt yuv420p out.avif
  ```
