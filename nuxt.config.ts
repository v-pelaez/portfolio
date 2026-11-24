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
      // Bloqueante y crítico para fijar la clase de tema antes del primer pintado (sin FOUC).
      // Debe mantenerse equivalente a resolveTheme() en app/utils/theme.ts.
      script: [
        {
          key: 'theme-init',
          tagPriority: 'critical',
          innerHTML: "(function(){var t='dark';try{var s=localStorage.getItem('theme');if(s==='dark'||s==='light'){t=s}else if(window.matchMedia('(prefers-color-scheme: light)').matches){t='light'}}catch(e){}document.documentElement.classList.add(t)})()",
        },
      ],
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
  // Fraunces (ejes opsz/SOFT/WONK/wght) se importa desde @fontsource-variable en main.css
  // porque la API de Google no expone estos ejes de forma fiable.
  fonts: {
    provider: 'fontsource',
    families: [{ name: 'Unbounded', provider: 'fontsource', weights: [400, 500, 700, 800, 900] }],
  },

  typescript: {
    strict: true,
    typeCheck: false,
  },

  eslint: {
    config: { stylistic: false },
  },
})
