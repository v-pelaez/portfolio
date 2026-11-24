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
- Regenerate the social card with `node scripts/og-image.mjs` (needs Microsoft Edge; set `EDGE_PATH` if it is elsewhere). It writes `public/og-image.png` (1200x630) and reads the domain from `site.url`.
