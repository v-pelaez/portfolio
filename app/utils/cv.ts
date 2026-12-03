import type { LocaleCode, SiteConfig } from '../types/portfolio'

export interface CvChoice {
  href: string
  // Idioma del PDF elegido; si no coincide con el activo la UI lo etiqueta (p. ej. "CV (ES)")
  locale: LocaleCode
  fallback: boolean
}

// Prefiere el PDF del idioma activo (hoy existen los dos: site.cv apunta a public/cv/).
// Si un idioma quedara sin PDF (null) cae al del otro; si no hubiera ninguno, null y no se pinta el botón
export function pickCv(cv: SiteConfig['cv'], active: LocaleCode): CvChoice | null {
  const own = cv[active]
  if (own) return { href: own, locale: active, fallback: false }
  const other: LocaleCode = active === 'en' ? 'es' : 'en'
  const alt = cv[other]
  if (alt) return { href: alt, locale: other, fallback: true }
  return null
}
