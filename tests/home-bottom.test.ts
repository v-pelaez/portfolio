import { readFileSync } from 'node:fs'
import { join } from 'node:path'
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
  it('renders the dithered portrait with srcset, size, lazy loading and the coordinates tag', async () => {
    const html = await render(AboutSection, {
      portraitSrc: '/img/me-580.png',
      portraitSrcset: '/img/me-580.png 580w, /img/me-1160.png 1160w',
      locale: 'en',
      localePath: (p: string) => p,
    })
    expect(html).toContain('src="/img/me-580.png"')
    expect(html).toContain('srcset="/img/me-580.png 580w, /img/me-1160.png 1160w"')
    expect(html).toMatch(/width="\d+"/)
    expect(html).toMatch(/height="\d+"/)
    expect(html).toContain('loading="lazy"')
    expect(html).toContain('portrait-tag')
    expect(html).toContain('37.2614')
    expect(html).toContain('about.portraitCaption')
    expect(html).not.toContain('mix-blend')
    expect(html).not.toContain('grayscale')
    expect(html).not.toContain('portrait-fallback')
    expect(html).not.toContain('about.facts.location')
  })

  it('renders a coordinates block without a portrait and keeps the facts', async () => {
    const html = await render(AboutSection, { locale: 'en', localePath: (p: string) => p })
    expect(html).toContain('portrait-fallback')
    expect(html).toContain('37.2614')
    expect(html).toContain('6.9447')
    expect(html).not.toContain('<img')
    expect(html).not.toContain('about.facts.location')
    expect(html).toContain('about.facts.languages')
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
    // El aviso visible es el botón; el SSR no muestra el estado "copiado", así que se comprueba la plantilla
    const src = readFileSync(join(process.cwd(), 'app/components/home/ContactSection.vue'), 'utf8')
    expect(src).toMatch(/<span v-if="copied" class="sr-only">\{\{ \$t\('contact\.copied'\) \}\}<\/span>/)
    expect(src).toMatch(/<span v-else-if="error">\{\{ \$t\('contact\.copyFailed'\) \}\}<\/span>/)
  })

  it('hides CV and unset profile links', async () => {
    const html = await render(ContactSection, { email: 'me@example.org', github: 'TODO: https://github.com/<user>', cv: null })
    expect(html).not.toContain('actions.downloadCv')
    expect(html).not.toContain('github.com')
    expect(html).not.toContain('actions.linkedin')
  })
})
