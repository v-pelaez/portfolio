import type { SiteConfig } from '../types/portfolio'

// Valores provisionales: `npm run check:content` falla mientras quede algún TODO:
// PDF del CV por idioma: los genera `npm run build:cv` desde my-cv (scripts/build-cv.mjs) y se versionan en public/cv/
export const site: SiteConfig = {
  author: 'Víctor Peláez',
  url: 'https://vpelaez.com',
  email: 'contact@vpelaez.com',
  github: 'https://github.com/v-pelaez',
  linkedin: 'https://www.linkedin.com/in/v-pelaez/',
  sourceRepo: 'https://github.com/v-pelaez/portfolio',
  hexcompass: { en: 'https://vpelaez.com/hexcompass/', es: 'https://vpelaez.com/hexcompass/es/' },
  location: { en: 'Huelva, Spain', es: 'Huelva, España' },
  cv: { en: '/cv/victor-pelaez-fullstack-en.pdf', es: '/cv/victor-pelaez-fullstack-es.pdf' },
  // Solo en producción (nuxt.config.ts). `check:links` pide el script: no se publica si el servidor no responde
  analytics: { src: 'https://stats.vpelaez.com/script.js', websiteId: '24f2f8f7-cd92-4553-9b06-5cff24322e62' },
}
