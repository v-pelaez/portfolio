import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { site } from '../app/config/site'
import { projects } from '../app/data/projects'
import { track } from '../app/utils/analytics'

// Igual que seo-output: en local se salta si no hay build; en CI su falta hace fallar
const root = fileURLToPath(new URL('../.output/public/', import.meta.url))
const built = existsSync(`${root}index.html`)
const appDir = fileURLToPath(new URL('../app/', import.meta.url))

const expected = {
  src: 'https://stats.vpelaez.com/script.js',
  'data-website-id': '24f2f8f7-cd92-4553-9b06-5cff24322e62',
  'data-domains': 'vpelaez.com',
  'data-exclude-hash': 'true',
  'data-exclude-search': 'true',
}

type Script = Record<string, unknown>
interface Config {
  app?: { head?: { script?: Script[] } }
  $production?: { app?: { head?: { script?: Script[] } } }
}

const isTracker = (s: Script) => String(s.src ?? '').includes('stats.vpelaez.com')

describe('statistics configuration', () => {
  it('adds the tracker only to production builds, never to nuxt dev', async () => {
    vi.stubGlobal('defineNuxtConfig', (config: Config) => config)
    const config = (await import('../nuxt.config')).default as unknown as Config
    vi.unstubAllGlobals()

    // app.head lo comparten todos los modos: el rastreador solo puede estar en $production
    expect(config.app?.head?.script?.filter(isTracker)).toEqual([])
    expect(config.$production?.app?.head?.script).toEqual([{ ...expected, async: true, tagPriority: 50 }])
    expect(JSON.stringify({ ...config, $production: undefined })).not.toContain('stats.vpelaez.com')
  })

  it('takes URL and id from site.ts', () => {
    expect(site.analytics).toEqual({ src: expected.src, websiteId: expected['data-website-id'] })
  })

  it('sends events from code only: no data-umami-event in app/', () => {
    const files = readdirSync(appDir, { recursive: true, withFileTypes: true }).filter((f) => f.isFile())
    expect(files.length).toBeGreaterThan(10)
    const found = files.filter((f) => readFileSync(`${f.parentPath}/${f.name}`, 'utf8').includes('data-umami'))
    expect(found.map((f) => f.name)).toEqual([])
  })
})

describe('track', () => {
  const event = { name: 'cv-download', data: { language: 'es' } } as const

  afterEach(() => vi.unstubAllGlobals())

  it('passes the name and data to the tracker', () => {
    const spy = vi.fn()
    vi.stubGlobal('window', { umami: { track: spy } })
    track(event)
    expect(spy.mock.calls).toEqual([['cv-download', { language: 'es' }]])
  })

  it('does nothing without window (SSR) or without the tracker', () => {
    expect(typeof window).toBe('undefined')
    expect(() => track(event)).not.toThrow()
    vi.stubGlobal('window', {})
    expect(() => track(event)).not.toThrow()
  })

  it('swallows a tracker that throws', () => {
    const spy = vi.fn(() => {
      throw new Error('boom')
    })
    vi.stubGlobal('window', { umami: { track: spy } })
    expect(() => track(event)).not.toThrow()
    expect(spy).toHaveBeenCalledOnce()
  })

  it('handles a rejected promise from the tracker', async () => {
    const rejected = Promise.reject(new Error('boom'))
    const handled = vi.spyOn(rejected, 'then')
    vi.stubGlobal('window', { umami: { track: () => rejected } })
    expect(() => track(event)).not.toThrow()
    await new Promise((resolve) => setTimeout(resolve))
    // Si nadie se suscribiera, vitest además haría fallar la ejecución por el rechazo sin capturar
    expect(handled).toHaveBeenCalled()
  })
})

it.runIf(!!process.env.CI)('build exists in CI', () => {
  expect(built, '.output/public/index.html missing: run `npm run generate` before `npm test`').toBe(true)
})

describe.skipIf(!built)('generated HTML statistics tag', () => {
  const pages = built
    ? readdirSync(root, { recursive: true, encoding: 'utf8' })
        .filter((f) => f.endsWith('.html'))
        .map((f) => f.replaceAll('\\', '/'))
    : []

  it('checks every page of the site', () => {
    const slugs = projects.flatMap((p) => [`projects/${p.slug}/index.html`, `es/projects/${p.slug}/index.html`])
    expect(pages).toEqual(expect.arrayContaining(['index.html', 'es/index.html', '404.html', '200.html', ...slugs]))
  })

  it.each(pages)('%s has exactly one tracker tag and keeps theme-init', (file) => {
    const html = readFileSync(`${root}${file}`, 'utf8')
    const tags = [...html.matchAll(/<script\b[^>]*>/g)].map((m) => m[0]).filter((t) => t.includes('stats.vpelaez.com'))
    expect(tags).toHaveLength(1)
    expect(tags[0]).toMatch(/\sasync[\s>]/)
    expect(tags[0]).not.toMatch(/\sdefer[\s>]/)
    for (const [name, value] of Object.entries(expected)) expect(tags[0]).toContain(` ${name}="${value}"`)

    // theme-init sigue siendo un script inline y va antes que las hojas de estilo y que el rastreador
    const theme = html.indexOf("localStorage.getItem('theme')")
    expect(theme).toBeGreaterThan(-1)
    expect(theme).toBeLessThan(html.indexOf(tags[0]!))
    const stylesheet = html.search(/<link[^>]+rel="stylesheet"|<style/)
    if (stylesheet > -1) expect(theme).toBeLessThan(stylesheet)
    for (const icon of ['/favicon.svg', '/favicon.ico', '/apple-touch-icon.png']) expect(html).toContain(`href="${icon}"`)
  })
})
