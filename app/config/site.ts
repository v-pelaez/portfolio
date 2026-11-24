import type { SiteConfig } from '../types/portfolio'

// Valores provisionales: `npm run check:content` falla mientras quede algún TODO:
// Los PDF vivirán en /cv/victor-pelaez-fullstack-{en,es}.pdf; null hasta que existan
export const site: SiteConfig = {
  url: 'https://example.com',
  email: 'TODO: contact email',
  github: 'TODO: https://github.com/<user>',
  linkedin: 'TODO: https://www.linkedin.com/in/<user>',
  sourceRepo: 'TODO: https://github.com/<user>/<portfolio-repo>',
  location: { en: 'TODO: Location (EN)', es: 'TODO: Ubicación (ES)' },
  cv: { en: null, es: null },
}
