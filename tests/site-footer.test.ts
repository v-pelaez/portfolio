import { createSSRApp, ref } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { afterEach, describe, expect, it, vi } from 'vitest'
import SiteFooter from '../app/components/SiteFooter.vue'
import en from '../i18n/locales/en.json'
import es from '../i18n/locales/es.json'

afterEach(() => vi.unstubAllGlobals())

// Sin Nuxt: useI18n (auto-import) se sustituye por un global y $t devuelve la clave
async function render(locale: 'en' | 'es') {
  vi.stubGlobal('useI18n', () => ({ locale: ref(locale) }))
  const app = createSSRApp(SiteFooter)
  app.config.globalProperties.$t = (k: string) => k
  return renderToString(app)
}

describe('SiteFooter: the d20 link to HexCompass', () => {
  it.each([
    ['en', 'https://vpelaez.com/hexcompass/'],
    ['es', 'https://vpelaez.com/hexcompass/es/'],
  ] as const)('%s: closes the footer, links to %s and opens in a new tab', async (locale, href) => {
    const html = await render(locale)
    const die = [...html.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/g)].at(-1)![0]
    expect(die).toContain(`href="${href}"`)
    expect(die).toContain('target="_blank"')
    expect(die).toContain('rel="noopener noreferrer"')
    expect(die).toContain('aria-label="footer.hexcompass"')
    expect(die).toMatch(/<svg[^>]*aria-hidden="true"/)
    expect(die).toMatch(/<span aria-hidden="true"[^>]*>HexCompass<\/span>/)
    expect(html.slice(html.indexOf(die) + die.length)).not.toMatch(/<(a|p)\b/)
  })

  it('announces the new tab in the accessible name of both languages', () => {
    expect(en.footer.hexcompass).toBe('HexCompass, tabletop RPG tools (opens in a new tab)')
    expect(es.footer.hexcompass).toBe('HexCompass, herramientas de rol (se abre en otra pestaña)')
  })
})
