import { describe, expect, it } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { site } from '../app/config/site'
import { pickCv } from '../app/utils/cv'

describe('site.cv', () => {
  it.each(['en', 'es'] as const)('links the %s page to its own PDF, which exists in public/', (lang) => {
    expect(pickCv(site.cv, lang)).toEqual({
      href: `/cv/victor-pelaez-fullstack-${lang}.pdf`,
      locale: lang,
      fallback: false,
    })
    expect(existsSync(new URL(`../public${site.cv[lang]}`, import.meta.url))).toBe(true)
  })
})

// La lógica de respaldo se mantiene por si un idioma se queda sin PDF en el futuro
describe('pickCv', () => {
  it('returns null when there is no PDF at all', () => {
    expect(pickCv({ en: null, es: null }, 'en')).toBeNull()
  })

  it('uses the active locale PDF', () => {
    expect(pickCv({ en: '/cv/en.pdf', es: '/cv/es.pdf' }, 'es')).toEqual({
      href: '/cv/es.pdf',
      locale: 'es',
      fallback: false,
    })
  })

  it('falls back to the other locale and flags it', () => {
    expect(pickCv({ en: null, es: '/cv/es.pdf' }, 'en')).toEqual({
      href: '/cv/es.pdf',
      locale: 'es',
      fallback: true,
    })
  })
})

describe('HomeHero', () => {
  const src = readFileSync(new URL('../app/components/home/HomeHero.vue', import.meta.url), 'utf8')

  it('has no capture and three distinct actions', () => {
    expect(src).not.toContain('ShotPlaceholder')
    expect(src).not.toContain('<figure')
    expect(src).toMatch(/href="#work" to="go"/)
    expect(src).toMatch(/href="#contact" to="reach"/)
    expect(src).toMatch(/to="download"/)
  })

  it('uses the 1280px centred column', () => {
    for (const f of ['home/HomeHero.vue', 'home/SelectedWork.vue', 'SiteHeader.vue']) {
      const c = readFileSync(new URL(`../app/components/${f}`, import.meta.url), 'utf8')
      expect(c).toContain('lg:px-[max(48px,calc((100cqi-1280px)/2))]')
    }
  })
})
