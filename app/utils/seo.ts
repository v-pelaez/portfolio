// Parte pura del SEO (sin Nuxt): se testea en node y la usa el composable usePageSeo.
export type SeoLocale = 'en' | 'es'

export interface SeoLocaleInfo {
  readonly code: string
  readonly language: string
}

export interface SeoInput {
  readonly siteUrl: string
  // Ruta sin prefijo de idioma, p. ej. '/' o '/projects/compendium'
  readonly path: string
  readonly locale: string
  readonly locales: readonly SeoLocaleInfo[]
  readonly defaultLocale: string
}

export interface SeoLink {
  readonly rel: 'canonical' | 'alternate'
  readonly href: string
  readonly hreflang?: string
}

// Por qué: sin barra final en la base evita dobles barras al concatenar rutas
export function normalizeSiteUrl(url: string): string {
  return url.replace(/\/+$/, '')
}

// prefix_except_default: el idioma por defecto no lleva prefijo, el resto sí (/es/...)
export function localizedPath(path: string, locale: string, defaultLocale: string): string {
  const clean = `/${path.replace(/^\/+/, '')}`.replace(/\/+$/, '')
  if (locale === defaultLocale) return clean === '' ? '/' : clean
  return `/${locale}${clean}`
}

export function absoluteUrl(siteUrl: string, path: string): string {
  const base = normalizeSiteUrl(siteUrl)
  return path === '/' ? `${base}/` : `${base}${path}`
}

export function canonicalUrl(input: SeoInput): string {
  return absoluteUrl(input.siteUrl, localizedPath(input.path, input.locale, input.defaultLocale))
}

// hreflang por idioma + x-default apuntando al idioma por defecto
export function alternateLinks(input: SeoInput): SeoLink[] {
  const links: SeoLink[] = input.locales.map((l) => ({
    rel: 'alternate',
    hreflang: l.code,
    href: absoluteUrl(input.siteUrl, localizedPath(input.path, l.code, input.defaultLocale)),
  }))
  links.push({
    rel: 'alternate',
    hreflang: 'x-default',
    href: absoluteUrl(input.siteUrl, localizedPath(input.path, input.defaultLocale, input.defaultLocale)),
  })
  return links
}

// Open Graph usa guion bajo (en_US); i18n expone el BCP 47 con guion (en-US)
export function ogLocale(language: string): string {
  return language.replace('-', '_')
}

export function ogImageUrl(siteUrl: string): string {
  return absoluteUrl(siteUrl, '/og-image.png')
}

export function pageTitle(title: string, brand: string): string {
  return `${title} — ${brand}`
}

export const PROFILE_KNOWS_ABOUT = [
  'TypeScript',
  'Vue.js',
  'Nuxt',
  'NestJS',
  'PostgreSQL',
  'Prisma',
  'Docker',
  'Tailwind CSS',
] as const

export interface ProfilePageJsonLdInput {
  readonly siteUrl: string
  readonly pageUrl: string
  readonly inLanguage: string
  readonly name: string
  readonly jobTitle: string
  readonly knowsAbout: readonly string[]
  readonly sameAs: readonly string[]
}

// Datos estructurados Schema.org (ProfilePage + Person) para la portada localizada
export function profilePageJsonLd(input: ProfilePageJsonLdInput) {
  const base = normalizeSiteUrl(input.siteUrl)
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: input.pageUrl,
    inLanguage: input.inLanguage,
    mainEntity: {
      '@type': 'Person',
      '@id': `${base}/#person`,
      name: input.name,
      jobTitle: input.jobTitle,
      url: absoluteUrl(base, '/'),
      knowsAbout: [...input.knowsAbout],
      sameAs: [...input.sameAs],
    },
  }
}
