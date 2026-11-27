<script setup lang="ts">
import { site } from '../config/site'
import { pickCv } from '../utils/cv'
import type { LocaleCode } from '../types/portfolio'

const { locale, t } = useI18n()
const localePath = useLocalePath()
usePageSeo({ title: () => t('seo.homeTitle'), description: () => t('seo.homeDescription'), path: '/' })
const cv = computed(() => pickCv(site.cv, locale.value as LocaleCode))
</script>

<template>
  <div class="@container/site">
    <!-- Contenedor con nombre: las unidades cqi de la portada se miden contra el ancho de la página -->
    <HomeHero />
    <HomeTicker />
    <HomeSelectedWork />
    <HomeEngineeringFocus />
    <!-- Sin retrato real todavía: AboutSection pinta el bloque con coordenadas; pasar portrait-src cuando exista el asset -->
    <HomeAboutSection :location="site.location[locale as LocaleCode]" :locale="locale as LocaleCode" :locale-path="localePath" />
    <HomeContactSection :email="site.email" :github="site.github" :linkedin="site.linkedin" :cv="cv" />
  </div>
</template>
