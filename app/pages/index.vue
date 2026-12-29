<script setup lang="ts">
import { site } from '../config/site'
import { pickCv } from '../utils/cv'
import { PROFILE_KNOWS_ABOUT, profilePageJsonLd } from '../utils/seo'
import type { LocaleCode } from '../types/portfolio'

const { locale, t } = useI18n()
const localePath = useLocalePath()
usePageSeo({
  title: () => t('seo.homeTitle'),
  description: () => t('seo.homeDescription'),
  path: '/',
  jsonLd: ({ canonical, language }) =>
    profilePageJsonLd({
      siteUrl: site.url,
      pageUrl: canonical,
      inLanguage: language,
      name: site.author,
      jobTitle: t('seo.jobTitle'),
      knowsAbout: PROFILE_KNOWS_ABOUT,
      sameAs: [site.github, site.linkedin],
    }),
})
// Retrato tramado: npm run build:portrait. check:content falla si la ruta contiene "-placeholder"
const portrait = { src: '/images/about/portrait-580.png', srcset: '/images/about/portrait-580.png 580w, /images/about/portrait-1160.png 1160w' }
const cv = computed(() => pickCv(site.cv, locale.value as LocaleCode))
</script>

<template>
  <div class="@container/site">
    <!-- Contenedor con nombre: las unidades cqi de la portada se miden contra el ancho de la página -->
    <HomeHero />
    <HomeTicker />
    <HomeSelectedWork />
    <HomeExperienceSection :locale="locale as LocaleCode" :locale-path="localePath" />
    <HomeEngineeringFocus />
    <HomeAboutSection :portrait-src="portrait.src" :portrait-srcset="portrait.srcset" />
    <HomeContactSection :email="site.email" :github="site.github" :linkedin="site.linkedin" :cv="cv" />
  </div>
</template>
