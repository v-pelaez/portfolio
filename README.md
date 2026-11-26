# Portfolio

Nuxt 4 (SSG), TypeScript strict, Tailwind CSS v4, i18n (EN/ES).

## Getting started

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
