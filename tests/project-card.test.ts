import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { describe, expect, it } from 'vitest'
import ProjectCard from '../app/components/home/ProjectCard.vue'
import { projects } from '../app/data/projects'
import { hasDemoVideo } from '../app/utils/capture'
import type { PortfolioProject } from '../app/types/portfolio'

const bySlug = (slug: string): PortfolioProject => {
  const p = projects.find((x) => x.slug === slug)
  if (!p) throw new Error(`missing ${slug}`)
  return p
}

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

  it('gearflow-api shows no SWAGGER LIVE and no live link', async () => {
    const html = await render(bySlug('gearflow-api'), 1)
    expect(html).not.toContain('actions.swagger')
    expect(html).not.toContain('actions.liveSite')
    expect(html).toContain('actions.github')
  })

  it('renders only the actions whose link exists', async () => {
    const bare: PortfolioProject = { ...bySlug('rpg-adventures'), links: {} }
    const html = await render(bare, 3)
    expect(html).toContain('actions.caseStudy')
    expect(html).not.toContain('actions.github')
    expect(html).not.toContain('actions.liveDemo')
  })

  it('renders the full title accessibly and a placeholder when there is no capture', async () => {
    const html = await render(bySlug('compendium'), 0)
    expect(html).toContain('<span class="sr-only">Compendium</span>')
    expect(html).toContain('<svg')
    expect(html).not.toContain('<img')
  })
})
