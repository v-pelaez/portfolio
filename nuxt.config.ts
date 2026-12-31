import tailwindcss from '@tailwindcss/vite'
import { projects } from './app/data/projects'
import { site } from './app/config/site'

// Fichas de proyecto derivadas del catálogo (sin hardcodear slugs) en ambos idiomas
const projectRoutes = projects.flatMap((p) => [`/projects/${p.slug}`, `/es/projects/${p.slug}`])

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  ssr: true,
  devtools: { enabled: false },

  // Única fuente de la URL pública (app/config/site.ts): sitemap, canonical y og:url salen de aquí
  site: { url: site.url, name: 'V.PELAEZ // DEV' },

  sitemap: {
    // La 404 no es una página indexable; el resto de rutas prerenderizadas (ambos idiomas) entran solas
    exclude: ['/404', '/es/404', '/200', '/es/200'],
  },

  modules: ['@nuxt/eslint', '@nuxt/fonts', '@nuxtjs/i18n', '@nuxtjs/sitemap'],

  css: ['~/assets/css/main.css'],

  app: {
    head: {
      // SVG para navegadores modernos (sigue el tema del navegador), ICO de reserva y icono de iOS.
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'icon', href: '/favicon.ico', sizes: '32x32' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
      ],
      // Bloqueante y crítico para fijar el atributo data-theme antes del primer pintado (sin FOUC).
      // Debe mantenerse equivalente a resolveTheme() en app/utils/theme.ts.
      script: [
        {
          key: 'theme-init',
          tagPriority: 'critical',
          innerHTML: "(function(){try{if(localStorage.getItem('theme')==='dark'){document.documentElement.setAttribute('data-theme','dark')}}catch(e){}})()",
        },
      ],
    },
  },

  // Estadísticas sin cookies (Umami): páginas vistas y eventos de interés (app/utils/analytics.ts), solo en el build
  // de producción, nunca en `nuxt dev`.
  // En la config y no con useHead: 404.html y 200.html se generan sin ejecutar ningún componente.
  $production: {
    app: {
      head: {
        script: [
          {
            src: site.analytics.src,
            // async y no defer: los defer comparten cola con los módulos y, si el servidor no contesta, la app no arrancaría
            async: true,
            // Sin esto unhead adelanta los async a theme-init, que tiene que ser lo primero en ejecutarse
            tagPriority: 50,
            'data-website-id': site.analytics.websiteId,
            // El rastreador no envía nada desde otro dominio: `preview`, los tests o una copia local no suman visitas
            'data-domains': new URL(site.url).hostname,
            // Umami cuenta una vista en cada cambio de URL: sin esto, quitar y reponer el `#sección` contaría de más
            'data-exclude-hash': 'true',
            // Lo mismo con los parámetros de consulta (`?utm_source=...`, `?gclid=...`, etc.): en el arranque el
            // router los quita y repone, lo que contaría 3 vistas. Se acepta perder la atribución por query string.
            'data-exclude-search': 'true',
          },
        ],
      },
    },
  },

  // Precarga de Fraunces: el logo de la cabecera y la letra tachada del titular la necesitan en el primer pintado,
  // y sin precarga el texto cambia de tipografía tarde (salto de layout).
  // Se marca en el manifiesto del build y no con useHead porque 404.html y 200.html se generan sin ejecutar
  // ningún componente (ni app.vue ni error.vue): del manifiesto salen los <link> de todas las páginas.
  hooks: {
    'build:manifest': (manifest) => {
      for (const resource of Object.values(manifest)) {
        if (/^fraunces-italic-latin\..*\.woff2$/.test(resource.file)) resource.preload = true
      }
    },
  },

  vite: {
    plugins: [tailwindcss()],
  },

  // Sitio estático: se prerenderiza todo
  nitro: {
    prerender: {
      routes: ['/', '/es', ...projectRoutes],
      crawlLinks: true,
    },
  },
  routeRules: {
    '/**': { prerender: true },
  },

  i18n: {
    strategy: 'prefix_except_default',
    defaultLocale: 'en',
    baseUrl: site.url,
    detectBrowserLanguage: false,
    locales: [
      { code: 'en', language: 'en-US', name: 'English', file: 'en.json' },
      { code: 'es', language: 'es-ES', name: 'Español', file: 'es.json' },
    ],
  },

  // Self-hosted: @nuxt/fonts descarga en build y sirve desde el propio dominio.
  // Unbounded solo se usa en 700 (font-bold) y 800 (font-extrabold) y solo en inglés y español, así que se piden
  // esos dos pesos y los subsets latin y latin-ext (los demás solo añadían @font-face sin usar al HTML de cada página).
  // Se precargan los dos pesos del subset latin porque salen en el primer pintado (cabecera, kicker y titular del hero).
  // Fraunces no pasa por aquí: tiene su @font-face recortado en main.css (ver scripts/build-fonts.mjs).
  fonts: {
    provider: 'fontsource',
    families: [
      {
        name: 'Unbounded',
        provider: 'fontsource',
        weights: [700, 800],
        subsets: ['latin', 'latin-ext'],
        preload: { subsets: ['latin'], weights: [700, 800] },
      },
    ],
  },

  typescript: {
    strict: true,
    typeCheck: false,
  },

  eslint: {
    config: { stylistic: false },
  },
})
