<script setup lang="ts">
import { headlineCrossIndex } from '../../utils/crossedHeadlines'
import type { LocaleCode } from '../../types/portfolio'
import CrossedHeading from '../CrossedHeading.vue'
import ExperienceList from './ExperienceList.vue'

defineProps<{ locale: LocaleCode; localePath: (path: string) => string }>()

// Por qué: sección propia tras los proyectos y antes del enfoque. PF-116 la había subido justo tras el ticker; PF-156 revierte ese orden y los proyectos vuelven a ir primero.
// El cruce cae en la P de EXPERIENCE / EXPERIENCIA; la regla de letras vive en crossedHeadlines
const { t } = useI18n()
const title = computed(() => t('experience.title'))
const crossIndex = computed(() => headlineCrossIndex('experience.title', title.value))
</script>

<template>
  <section
    id="experience"
    aria-labelledby="experience-section-title"
    class="relative scroll-mt-16 border-t border-line px-4 py-[clamp(56px,11cqi,128px)] sm:px-8 lg:px-12"
  >
    <div class="mb-[clamp(32px,6cqi,72px)]">
      <CrossedHeading
        id="experience-section-title"
        class="block text-[min(8.2cqi,100px)] leading-[1.05]"
        level="h2"
        :text="title"
        :cross-index="crossIndex"
      />
    </div>
    <ExperienceList :locale="locale" :locale-path="localePath" />
  </section>
</template>
