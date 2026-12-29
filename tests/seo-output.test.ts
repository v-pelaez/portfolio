import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { site } from '../app/config/site'
import en from '../i18n/locales/en.json'
import es from '../i18n/locales/es.json'

// Por qué: en local se salta si no hay build (`npm run check` no debe depender de `generate`);
// en CI el build es obligatorio y su falta hace fallar, para que no se salte en silencio
const root = new URL('../.output/public/', import.meta.url)
const built = existsSync(new URL('index.html', root))

const pages: [string, string][] = [
  ['/', 'index.html'],
  ['/es', 'es/index.html'],
  ['/projects/compendium', 'projects/compendium/index.html'],
]

// IHDR: ancho y alto como enteros de 32 bits big-endian en los bytes 16 y 20
const card = readFileSync(new URL('../public/og-image.png', import.meta.url))
const cardSize = { width: card.readUInt32BE(16), height: card.readUInt32BE(20) }

it.runIf(!!process.env.CI)('build exists in CI', () => {
  expect(built, '.output/public/index.html missing: run `npm run generate` before `npm test`').toBe(true)
})

describe.skipIf(!built)('generated HTML SEO tags', () => {
  it.each(pages)('%s has canonical, og, twitter and hreflang tags', (_route, file) => {
    const html = readFileSync(new URL(file, root), 'utf8')
    expect(html).toMatch(/<link[^>]+rel="canonical"/)
    expect(html).toMatch(/<meta[^>]+property="og:title"/)
    expect(html).toMatch(/<meta[^>]+property="og:image"/)
    expect(html).toMatch(new RegExp(`<meta[^>]+property="og:image:width"[^>]+content="${cardSize.width}"`))
    expect(html).toMatch(new RegExp(`<meta[^>]+property="og:image:height"[^>]+content="${cardSize.height}"`))
    expect(html).toMatch(/<meta[^>]+property="og:image:type"[^>]+content="image\/png"/)
    expect(html).toMatch(/<meta[^>]+name="twitter:card"[^>]+content="summary_large_image"/)
    for (const lang of ['en', 'es', 'x-default']) {
      expect(html).toMatch(new RegExp(`<link[^>]+hreflang="${lang}"`))
    }
  })

  it.each([
    { file: 'index.html', url: `${site.url}/`, inLanguage: 'en-US', jobTitle: en.seo.jobTitle },
    { file: 'es/index.html', url: `${site.url}/es`, inLanguage: 'es-ES', jobTitle: es.seo.jobTitle },
  ])('$file has valid ProfilePage + Person JSON-LD', ({ file, url, inLanguage, jobTitle }) => {
    const html = readFileSync(new URL(file, root), 'utf8')
    const match = /<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/.exec(html)
    expect(match?.[1], 'missing application/ld+json script').toBeTruthy()

    const parsed = JSON.parse(match![1]!) as {
      '@context': string
      '@type': string
      url: string
      inLanguage: string
      mainEntity: {
        '@type': string
        '@id': string
        name: string
        jobTitle: string
        url: string
        knowsAbout: string[]
        sameAs: string[]
      }
    }

    expect(parsed['@context']).toBe('https://schema.org')
    expect(parsed['@type']).toBe('ProfilePage')
    expect(parsed.url).toBe(url)
    expect(parsed.inLanguage).toBe(inLanguage)
    expect(parsed.mainEntity['@type']).toBe('Person')
    expect(parsed.mainEntity['@id']).toBe(`${site.url}/#person`)
    expect(parsed.mainEntity.name).toBe(site.author)
    expect(parsed.mainEntity.jobTitle).toBe(jobTitle)
    expect(parsed.mainEntity.url).toBe(`${site.url}/`)
    expect(Array.isArray(parsed.mainEntity.knowsAbout)).toBe(true)
    expect(parsed.mainEntity.knowsAbout.length).toBeGreaterThan(0)
    expect(parsed.mainEntity.sameAs).toEqual([site.github, site.linkedin])
  })
})

describe.skipIf(!built)('generated HTML favicons', () => {
  it.each(pages)('%s links the three icons', (_route, file) => {
    const html = readFileSync(new URL(file, root), 'utf8')
    expect(html).toMatch(/<link[^>]+rel="icon"[^>]+type="image\/svg\+xml"[^>]+href="\/favicon\.svg"/)
    expect(html).toMatch(/<link[^>]+rel="icon"[^>]+href="\/favicon\.ico"[^>]+sizes="32x32"/)
    expect(html).toMatch(/<link[^>]+rel="apple-touch-icon"[^>]+href="\/apple-touch-icon\.png"/)
  })
})

describe('favicon files', () => {
  const read = (f: string) => readFileSync(new URL(`../public/${f}`, import.meta.url))

  it('favicon.svg uses paths, no fonts, and follows the browser colour scheme', () => {
    const svg = read('favicon.svg').toString('utf8')
    expect(svg).not.toContain('<text')
    expect(svg).not.toContain('@font-face')
    expect(svg).toContain('prefers-color-scheme')
    expect(svg).toContain('<path')
  })

  it('favicon.ico is a valid 32x32 ICO', () => {
    const ico = read('favicon.ico')
    expect(ico.readUInt16LE(0)).toBe(0)
    expect(ico.readUInt16LE(2)).toBe(1)
    expect(ico.readUInt16LE(4)).toBe(1)
    expect(ico[6]).toBe(32)
    expect(ico[7]).toBe(32)
  })

  it('apple-touch-icon.png is a 180x180 PNG', () => {
    const png = read('apple-touch-icon.png')
    expect(png.subarray(1, 4).toString('ascii')).toBe('PNG')
    expect(png.readUInt32BE(16)).toBe(180)
    expect(png.readUInt32BE(20)).toBe(180)
  })
})

describe('public/og-image.png', () => {
  it('is a 1200x630 PNG', () => {
    // Por qué: la firma PNG respalda también el og:image:type declarado
    expect(card.subarray(1, 4).toString('ascii')).toBe('PNG')
    expect(cardSize).toEqual({ width: 1200, height: 630 })
  })
})
