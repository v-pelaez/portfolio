import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// Por qué: se salta si no hay build previo; `npm run check` no debe depender de `generate`
const root = new URL('../.output/public/', import.meta.url)
const built = existsSync(new URL('index.html', root))

const pages: [string, string][] = [
  ['/', 'index.html'],
  ['/es', 'es/index.html'],
  ['/projects/compendium', 'projects/compendium/index.html'],
]

describe.skipIf(!built)('generated HTML SEO tags', () => {
  it.each(pages)('%s has canonical, og, twitter and hreflang tags', (_route, file) => {
    const html = readFileSync(new URL(file, root), 'utf8')
    expect(html).toMatch(/<link[^>]+rel="canonical"/)
    expect(html).toMatch(/<meta[^>]+property="og:title"/)
    expect(html).toMatch(/<meta[^>]+property="og:image"/)
    expect(html).toMatch(/<meta[^>]+name="twitter:card"[^>]+content="summary_large_image"/)
    for (const lang of ['en', 'es', 'x-default']) {
      expect(html).toMatch(new RegExp(`<link[^>]+hreflang="${lang}"`))
    }
  })
})

describe('public/og-image.png', () => {
  it('is a 1200x630 PNG', () => {
    const png = readFileSync(new URL('../public/og-image.png', import.meta.url))
    expect(png.subarray(1, 4).toString('ascii')).toBe('PNG')
    // IHDR: ancho y alto como enteros de 32 bits big-endian en los bytes 16 y 20
    expect(png.readUInt32BE(16)).toBe(1200)
    expect(png.readUInt32BE(20)).toBe(630)
  })
})
