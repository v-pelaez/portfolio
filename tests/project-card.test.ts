import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest'
import ProjectCard from '../app/components/home/ProjectCard.vue'
import { projects } from '../app/data/projects'
import { captureAltOf, captureOf, hasDemoVideo } from '../app/utils/capture'
import type { PortfolioProject } from '../app/types/portfolio'

const bySlug = (slug: string): PortfolioProject => {
  const p = projects.find((x) => x.slug === slug)
  if (!p) throw new Error(`missing ${slug}`)
  return p
}

// Cualquier [Vue warn] (p. ej. un componente sin importar, que en Nuxt taparía el auto-import) hace
// fallar el test. Por qué console.warn y no app.config.warnHandler: en SSR no todos los avisos pasan por él
let warn: MockInstance<typeof console.warn>
beforeEach(() => {
  warn = vi.spyOn(console, 'warn')
})
afterEach(() => {
  // Solo el mensaje: el resto de argumentos es la traza de componentes con el proyecto entero
  const vueWarnings = warn.mock.calls.map((args) => String(args[0])).filter((m) => m.includes('[Vue warn]'))
  warn.mockRestore()
  expect(vueWarnings).toEqual([])
})

// Sin Nuxt: $t devuelve la clave y NuxtLink se sustituye por un <a>
async function render(project: PortfolioProject, index: number, locale: 'en' | 'es' = 'en') {
  const app = createSSRApp(ProjectCard, {
    project,
    index,
    locale,
    localePath: (p: string) => (locale === 'en' ? p : `/es${p}`),
  })
  app.config.globalProperties.$t = (k: string) => k
  app.component('NuxtLink', {
    props: ['to'],
    setup: (props: { to: string }, { slots }) => () => h('a', { href: props.to }, slots.default?.()),
  })
  return renderToString(app)
}

describe('ProjectCard', () => {
  it('shows the two-digit index derived from position', async () => {
    const html = await render(bySlug('hnospelaez'), 2)
    expect(html).toMatch(/data-testid="index"[^>]*>03</)
  })

  it('renders the summary as rich text', async () => {
    const gearflow = bySlug('gearflow-api')
    // Texto plano anterior al primer salto de línea o marca **
    const fragment = gearflow.summary.en.split(/\n|\*\*/)[0] ?? ''
    expect(fragment.length).toBeGreaterThan(20)
    const html = await render(gearflow, 1)
    // Solo texto visible: sin el import, el resumen quedaría en el atributo text de un <richtext> sin resolver
    const text = html.replace(/<!--.*?-->|<[^>]*>/g, '')
    expect(text).toContain(fragment)
    expect(text).not.toContain('**')
  })

  it('links the case study with the locale prefix', async () => {
    const html = await render(bySlug('hnospelaez'), 2, 'es')
    expect(html).toContain('href="/es/projects/hnospelaez"')
  })

  it('compendium offers WATCH DEMO only when the video file exists', async () => {
    const compendium = bySlug('compendium')
    expect(hasDemoVideo(compendium)).toBe(false)
    expect(await render(compendium, 0)).not.toContain('actions.watchDemo')

    const withVideo: PortfolioProject = {
      ...compendium,
      media: { kind: 'video', src: '/media/demo.mp4', alt: compendium.media.alt },
    }
    const html = await render(withVideo, 0)
    expect(html).toContain('actions.watchDemo')
    expect(html).toContain('href="/projects/compendium#demo"')
  })

  it('gearflow-api shows the live demo, API docs and GitHub links', async () => {
    const html = await render(bySlug('gearflow-api'), 1)
    expect(html).toContain('actions.liveDemo')
    expect(html).toContain('actions.apiDocs')
    expect(html).not.toContain('actions.liveSite')
    expect(html).toContain('actions.github')
  })

  it('renders only the actions whose link exists', async () => {
    const bare: PortfolioProject = { ...bySlug('oasis-climb-ui'), links: {} }
    const html = await render(bare, 3)
    expect(html).toContain('actions.caseStudy')
    expect(html).not.toContain('actions.github')
    expect(html).not.toContain('actions.liveDemo')
  })

  it('renders the full title accessibly and a placeholder when there is no capture', async () => {
    const compendium = bySlug('compendium')
    const bare: PortfolioProject = { ...compendium, media: { kind: 'image', alt: compendium.media.alt } }
    const html = await render(bare, 0)
    expect(html).toContain('<span class="sr-only">Compendium</span>')
    expect(html).toContain('<svg')
    expect(html).not.toContain('<img')
  })

  it('gearflow-api card shows the playground capture with its own alt', async () => {
    const gearflow = bySlug('gearflow-api')
    const shot = captureOf(gearflow)
    expect(shot).toBeDefined()
    const html = await render(gearflow, 1)
    expect(html).toContain(`src="${shot?.src}"`)
    expect(html).toContain(`alt="${captureAltOf(gearflow, 'en')}"`)
    const imageLink = html.match(/<a[^>]*data-testid="card-image".*?<\/a>/)?.[0] ?? ''
    expect(imageLink).not.toContain('<svg')
  })

  it('the image is a decorative link to the case study (no tab stop, hidden from AT)', async () => {
    const html = await render(bySlug('hnospelaez'), 2, 'es')
    const link = html.match(/<a[^>]*data-testid="card-image"[^>]*>/)?.[0] ?? ''
    expect(link).toContain('href="/es/projects/hnospelaez"')
    expect(link).toContain('tabindex="-1"')
    expect(link).toContain('aria-hidden="true"')
  })

  it('the image link is not natively draggable and lifts only with keyboard focus', async () => {
    const html = await render(bySlug('gearflow-api'), 2, 'en')
    const link = html.match(/<a[^>]*data-testid="card-image"[^>]*>/)?.[0] ?? ''
    expect(link).toContain('draggable="false"')
    expect(link).toContain('group-has-[:focus-visible]:-translate-y-[3%]')
    expect(link).not.toContain('focus-within')
    const whole = html.match(/<a[^>]*data-testid="card-image"[\s\S]*?<\/a>/)?.[0] ?? ''
    expect(whole).toMatch(/<img[^>]*draggable="false"/)
  })
})

describe('captureOf / captureAltOf', () => {
  it('returns the screenshot of a diagram project and its alt', () => {
    const gearflow = bySlug('gearflow-api')
    if (gearflow.media.kind !== 'diagram') throw new Error('expected diagram')
    expect(captureOf(gearflow)).toBe(gearflow.media.screenshot?.image)
    expect(captureAltOf(gearflow, 'es')).toBe(gearflow.media.screenshot?.alt.es)
  })

  it('uses the alt of the first capture when it has its own, else the media alt', () => {
    const compendium = bySlug('compendium')
    const own = { src: '/x.jpg', width: 1, height: 1, alt: { en: 'Own EN', es: 'Propio ES' } }
    const withOwn: PortfolioProject = { ...compendium, media: { kind: 'image', images: [own], alt: compendium.media.alt } }
    expect(captureAltOf(withOwn, 'en')).toBe('Own EN')
    expect(captureAltOf(withOwn, 'es')).toBe('Propio ES')
    const shared: PortfolioProject = { ...compendium, media: { kind: 'image', images: [{ ...own, alt: undefined }], alt: compendium.media.alt } }
    expect(captureAltOf(shared, 'en')).toBe(compendium.media.alt.en)
  })

  it('falls back to the media alt and to undefined without a capture', () => {
    const compendium = bySlug('compendium')
    const bare: PortfolioProject = { ...compendium, media: { kind: 'image', alt: compendium.media.alt } }
    expect(captureOf(bare)).toBeUndefined()
    expect(captureAltOf(bare, 'en')).toBe(compendium.media.alt.en)
    const gf = bySlug('gearflow-api')
    if (gf.media.kind !== 'diagram') throw new Error('expected diagram')
    const noShot: PortfolioProject = { ...gf, media: { ...gf.media, screenshot: undefined } }
    expect(captureOf(noShot)).toBeUndefined()
    expect(captureAltOf(noShot, 'en')).toBe(gf.media.alt.en)
  })
})
