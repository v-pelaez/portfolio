import { describe, expect, it } from 'vitest'
import { alternateLinks, canonicalUrl, localizedPath, normalizeSiteUrl, ogLocale, pageTitle, type SeoInput } from '../app/utils/seo'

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
})
