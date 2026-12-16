import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { projects } from '../app/data/projects'
import en from '../i18n/locales/en.json'
import es from '../i18n/locales/es.json'

// Por qué: en local se salta si no hay build (`npm run check` no debe depender de `generate`);
// en CI el build es obligatorio y su falta hace fallar, para que no se salte en silencio
const root = new URL('../.output/public/', import.meta.url)
const built = existsSync(new URL('index.html', root))

// Por qué: las fichas salen de projects.ts; un slug mal escrito no puede dejar una página sin comprobar
const pages = ['index.html', 'es/index.html', ...projects.map((p) => `projects/${p.slug}/index.html`)]

// Enlaces <a> con href http(s) hacia otro dominio que no abran pestaña nueva
export function externalWithoutNewTab(html: string, ownHosts: string[]): string[] {
  const bad: string[] = []
  for (const m of html.matchAll(/<a\b[^>]*>/g)) {
    const tag = m[0]
    const href = /\bhref="(https?:\/\/[^"]+)"/.exec(tag)?.[1]
    if (!href) continue
    const host = new URL(href).hostname
    if (ownHosts.includes(host)) continue
    if (!/\btarget="_blank"/.test(tag) || !/\brel="[^"]*noopener[^"]*noreferrer[^"]*"/.test(tag)) bad.push(href)
  }
  return bad
}

describe('externalWithoutNewTab', () => {
  it('flags an external link without target and ignores own-domain and relative links', () => {
    const html = '<a href="https://github.com/x" rel="noopener">a</a><a href="https://vpelaez.com/es">b</a><a href="/es">c</a>'
    expect(externalWithoutNewTab(html, ['vpelaez.com'])).toEqual(['https://github.com/x'])
  })
})

describe('internal links (PF-157)', () => {
  it('do not count as external: a localized path needs no target', () => {
    expect(externalWithoutNewTab('<a href="/es/projects/gearflow-api" class="rich-link">x</a>', ['vpelaez.com'])).toEqual([])
  })
})

it.runIf(!!process.env.CI)('build exists in CI', () => {
  expect(built, '.output/public/index.html missing: run `npm run generate` before `npm test`').toBe(true)
})

describe.skipIf(!built)('generated HTML external links', () => {
  it.each(pages)('%s: every external link opens in a new tab', (file) => {
    // Falla si la página no se generó: antes se saltaba en silencio
    expect(existsSync(new URL(file, root)), `${file} missing from the build`).toBe(true)
    const html = readFileSync(new URL(file, root), 'utf8')
    expect(externalWithoutNewTab(html, ['vpelaez.com', 'www.vpelaez.com'])).toEqual([])
  })
})

// Por qué: la ficha usa composables de Nuxt y no se renderiza suelta; se comprueba sobre el HTML generado
describe.skipIf(!built)('generated gearflow-api case study actions', () => {
  it.each([
    ['projects/gearflow-api/index.html', en],
    ['es/projects/gearflow-api/index.html', es],
  ])('%s links the live demo and the API docs', (file, locale) => {
    const html = readFileSync(new URL(file, root), 'utf8')
    const anchors = [...html.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/g)].map((m) => m[0])
    for (const [href, label] of [
      ['https://gearflow.vpelaez.com/demo', locale.actions.liveDemo],
      ['https://gearflow.vpelaez.com/api/docs', locale.actions.apiDocs],
    ]) {
      expect(anchors.some((a) => a.includes(`href="${href}"`) && a.includes(label!))).toBe(true)
    }
  })
})
