import { describe, expect, it } from 'vitest'
import {
  alternateLinks,
  canonicalUrl,
  localizedPath,
  normalizeSiteUrl,
  ogLocale,
  pageTitle,
  PROFILE_KNOWS_ABOUT,
  profilePageJsonLd,
  type SeoInput,
} from '../app/utils/seo'

const base: SeoInput = {
  siteUrl: 'https://example.com/',
  path: '/',
  locale: 'en',
  locales: [
    { code: 'en', language: 'en-US' },
    { code: 'es', language: 'es-ES' },
  ],
  defaultLocale: 'en',
}

describe('seo helpers', () => {
  it('localizes paths with prefix_except_default', () => {
    expect(localizedPath('/', 'en', 'en')).toBe('/')
    expect(localizedPath('/', 'es', 'en')).toBe('/es')
    expect(localizedPath('/projects/a', 'es', 'en')).toBe('/es/projects/a')
    expect(localizedPath('projects/a/', 'en', 'en')).toBe('/projects/a')
  })

  it('normalizes the site url and builds canonicals', () => {
    expect(normalizeSiteUrl('https://example.com//')).toBe('https://example.com')
    expect(canonicalUrl(base)).toBe('https://example.com/')
    expect(canonicalUrl({ ...base, locale: 'es' })).toBe('https://example.com/es')
    expect(canonicalUrl({ ...base, locale: 'es', path: '/projects/x' })).toBe('https://example.com/es/projects/x')
  })

  it('emits en, es and x-default alternates regardless of current locale', () => {
    const links = alternateLinks({ ...base, locale: 'es', path: '/projects/x' })
    expect(links.map((l) => [l.hreflang, l.href])).toEqual([
      ['en', 'https://example.com/projects/x'],
      ['es', 'https://example.com/es/projects/x'],
      ['x-default', 'https://example.com/projects/x'],
    ])
  })

  it('formats og locale and titles', () => {
    expect(ogLocale('es-ES')).toBe('es_ES')
    expect(pageTitle('Compendium', 'BRAND')).toBe('Compendium — BRAND')
  })

  it('builds ProfilePage + Person JSON-LD', () => {
    const ld = profilePageJsonLd({
      siteUrl: 'https://example.com/',
      pageUrl: 'https://example.com/es',
      inLanguage: 'es-ES',
      name: 'Víctor Peláez',
      jobTitle: 'Desarrollador Full-Stack TypeScript',
      knowsAbout: PROFILE_KNOWS_ABOUT,
      sameAs: ['https://github.com/v-pelaez', 'https://www.linkedin.com/in/v-pelaez/'],
    })
    expect(ld).toEqual({
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      url: 'https://example.com/es',
      inLanguage: 'es-ES',
      mainEntity: {
        '@type': 'Person',
        '@id': 'https://example.com/#person',
        name: 'Víctor Peláez',
        jobTitle: 'Desarrollador Full-Stack TypeScript',
        url: 'https://example.com/',
        knowsAbout: [...PROFILE_KNOWS_ABOUT],
        sameAs: ['https://github.com/v-pelaez', 'https://www.linkedin.com/in/v-pelaez/'],
      },
    })
  })
})
