import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { projects } from '../app/data/projects'

const css = readFileSync(new URL('../app/assets/css/main.css', import.meta.url), 'utf8')
const fraunces = css.match(/@font-face\s*{[^}]*Fraunces Variable[^}]*}/)?.[0] ?? ''

// Convierte un unicode-range ("U+0020-007E, U+00A9") en una función que dice si un carácter cabe
function inRange(range: string): (ch: string) => boolean {
  const spans = range.split(',').map((part) => {
    const [from, to = from] = part.trim().replace(/^U\+/i, '').split('-')
    // El build abrevia algunos rangos con comodín: U+?? es U+00-FF
    return [parseInt(from!.replaceAll('?', '0'), 16), parseInt(to.replaceAll('?', 'F'), 16)] as const
  })
  return (ch) => spans.some(([a, b]) => ch.codePointAt(0)! >= a && ch.codePointAt(0)! <= b)
}

describe('Fraunces recortada (npm run build:fonts)', () => {
  it('main.css declara una sola @font-face: cursiva, pesos 300-600, con unicode-range', () => {
    expect(fraunces).toMatch(/font-style:\s*italic/)
    expect(fraunces).toMatch(/font-weight:\s*300 600/)
    expect(fraunces).toMatch(/font-display:\s*swap/)
    expect(fraunces).toMatch(/unicode-range:/)
    expect(css.match(/@font-face/g)).toHaveLength(1)
    // Por qué: las fuentes completas de @fontsource (~150 KB la cursiva) eran la descarga más pesada de cada página
    expect(css).not.toMatch(/@import\s+['"]@fontsource/)
  })

  it('el fichero existe y pesa mucho menos que la fuente completa (~150 KB)', () => {
    const file = new URL('../app/assets/fonts/fraunces-italic-latin.woff2', import.meta.url)
    expect(existsSync(file)).toBe(true)
    expect(statSync(file).size).toBeLessThan(80_000)
  })

  it('toda la web usa Fraunces en cursiva (la redonda ya no existe en el sitio)', () => {
    const dirs = ['../app/components', '../app/pages', '../app/layouts', '../app/error.vue', '../app/app.vue']
    const vue: string[] = []
    const walk = (path: URL) => {
      if (path.pathname.endsWith('.vue')) return vue.push(readFileSync(path, 'utf8'))
      for (const entry of readdirSync(path, { withFileTypes: true })) walk(new URL(entry.name + (entry.isDirectory() ? '/' : ''), path))
    }
    for (const dir of dirs) walk(new URL(dir + (dir.endsWith('.vue') ? '' : '/'), import.meta.url))
    const lines = vue.flatMap((text) => text.split(/\r?\n/)).filter((line) => /(^|[\s"'])font-serif([\s"']|$)/.test(line))
    expect(lines.length).toBeGreaterThan(0)
    for (const line of lines) expect(line, line.trim()).toMatch(/\bitalic\b/)
  })

  it('los textos de las traducciones y de los proyectos caben en el unicode-range', () => {
    const range = fraunces.match(/unicode-range:\s*([^;]+);/)?.[1] ?? ''
    const fits = inRange(range)
    const texts = [
      readFileSync(new URL('../i18n/locales/en.json', import.meta.url), 'utf8'),
      readFileSync(new URL('../i18n/locales/es.json', import.meta.url), 'utf8'),
      JSON.stringify(projects),
    ]
    const outside = new Set<string>()
    for (const text of texts) for (const ch of text) if (ch.codePointAt(0)! > 0x7e && !fits(ch)) outside.add(ch)
    // Si falla: añade el carácter al unicode-range de main.css y ejecuta `npm run build:fonts`
    expect([...outside]).toEqual([])
  })
})

// Por qué: en local se salta si no hay build (`npm run check` no depende de `generate`); en CI el build es obligatorio
const root = new URL('../.output/public/', import.meta.url)
const built = existsSync(new URL('index.html', root))

describe.skipIf(!built)('tipografías en el HTML generado', () => {
  const pages = ['index.html', 'es/index.html', 'projects/gearflow-api/index.html', '404.html', '200.html']

  it.each(pages)('%s precarga solo las tipografías del primer pintado', (file) => {
    const html = readFileSync(new URL(file, root), 'utf8')
    const preloads = html.match(/<link[^>]+rel="preload"[^>]+as="font"[^>]*>/g) ?? []
    // Fraunces cursiva + Unbounded 700 y 800 (subset latin): nada más
    expect(preloads).toHaveLength(3)
    for (const tag of preloads) {
      expect(tag).toMatch(/crossorigin/)
      const href = tag.match(/href="([^"]+)"/)?.[1] ?? ''
      expect(href).toMatch(/\.woff2$/)
      expect(existsSync(new URL(`.${href}`, root)), href).toBe(true)
    }
  })

  it.each(pages)('%s pide a Fraunces el mismo fichero que precarga', (file) => {
    const html = readFileSync(new URL(file, root), 'utf8')
    const preloaded = html.match(/<link[^>]+rel="preload"[^>]+href="([^"]*fraunces-italic-latin[^"]+\.woff2)"/)?.[1]
    expect(preloaded, 'preload de Fraunces').toBeTruthy()
    const entryCss = html.match(/href="(\/_nuxt\/entry\.[^"]+\.css)"/)?.[1] ?? ''
    const built = readFileSync(new URL(`.${entryCss}`, root), 'utf8')
    expect(built).toContain(preloaded!.replace('/_nuxt/', ''))
  })

  it('Unbounded solo declara los pesos 700 y 800 y los subsets latin y latin-ext', () => {
    const html = readFileSync(new URL('index.html', root), 'utf8')
    const faces = (html.match(/@font-face\{[^}]*font-family:Unbounded;[^}]*\}/g) ?? []).filter((f) => !f.includes('Fallback'))
    // Cada subset se reconoce por una letra propia: Fontsource reparte los rangos a su manera y puede cambiarlos
    // (latin llegó a incluir U+1EA0, que antes servía para detectar el vietnamita)
    const subset = (range: string) => {
      const fits = inRange(range)
      if (fits('a')) return 'latin'
      return fits('Ł') ? 'latin-ext' : range
    }
    const found = faces.map((f) => `${f.match(/font-weight:(\d+)/)?.[1]} ${subset(f.match(/unicode-range:([^;}]+)/)?.[1] ?? '')}`)
    // Lista exacta: otro peso u otro subset (cirílico, vietnamita) solo añadiría @font-face sin usar al HTML
    expect(found.sort()).toEqual(['700 latin', '700 latin-ext', '800 latin', '800 latin-ext'])
  })
})
