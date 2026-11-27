import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { describe, expect, it } from 'vitest'
import AboutSection from '../app/components/home/AboutSection.vue'
import ContactSection from '../app/components/home/ContactSection.vue'

// Sin Nuxt: $t devuelve la clave; NuxtLink se sustituye por un <a>
async function render(component: object, props: Record<string, unknown>) {
  const app = createSSRApp(component, props)
  app.config.globalProperties.$t = (k: string) => k
  app.component('NuxtLink', { props: ['to'], setup: (p: { to: string }, { slots }) => () => h('a', { href: p.to }, slots.default?.()) })
  return renderToString(app)
}

describe('AboutSection', () => {
  it('renders the duotone portrait with explicit size and lazy loading', async () => {
    const html = await render(AboutSection, { portraitSrc: '/img/me.jpg', location: 'Madrid', locale: 'en', localePath: (p: string) => p })
    expect(html).toContain('src="/img/me.jpg"')
    expect(html).toMatch(/width="\d+"/)
    expect(html).toMatch(/height="\d+"/)
    expect(html).toContain('loading="lazy"')
    expect(html).not.toContain('portrait-fallback')
  })

  it('renders a coordinates block without a portrait and keeps the facts', async () => {
    const html = await render(AboutSection, { location: 'Madrid, Spain', locale: 'en', localePath: (p: string) => p })
    expect(html).toContain('portrait-fallback')
    expect(html).toContain('40.4168')
    expect(html).not.toContain('<img')
    expect(html).toContain('Madrid, Spain')
  })
})

describe('ContactSection', () => {
  const cv = { href: '/cv/en.pdf', locale: 'en' as const, fallback: false }

  it('renders the mailto link and the CV download', async () => {
    const html = await render(ContactSection, { email: 'me@example.org', github: 'https://github.com/x', linkedin: 'https://linkedin.com/in/x', cv })
    expect(html).toContain('href="mailto:me@example.org"')
    expect(html).toContain('href="/cv/en.pdf"')
    expect(html).toContain('href="https://github.com/x"')
    expect(html).toContain('aria-live="polite"')
  })

  it('hides CV and unset profile links', async () => {
    const html = await render(ContactSection, { email: 'me@example.org', github: 'TODO: https://github.com/<user>', cv: null })
    expect(html).not.toContain('actions.downloadCv')
    expect(html).not.toContain('github.com')
    expect(html).not.toContain('actions.linkedin')
  })
})
