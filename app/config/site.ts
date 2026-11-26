import type { SiteConfig } from '../types/portfolio'

// Valores provisionales: `npm run check:content` falla mientras quede algún TODO:
// Los PDF vivirán en /cv/victor-pelaez-fullstack-{en,es}.pdf; null hasta que existan
export const site: SiteConfig = {
  url: 'https://vpelaez.com',
  email: 'contact@vpelaez.com',
  github: 'https://github.com/v-pelaez',
  linkedin: 'https://www.linkedin.com/in/v-pelaez/',
  sourceRepo: 'https://github.com/v-pelaez/portfolio',
  location: { en: 'Huelva, Spain', es: 'Huelva, España' },
  cv: { en: null, es: null },
}
