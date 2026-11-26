<script setup lang="ts">
import { headlineCrossIndex } from '../../utils/crossedHeadlines'
import { projects } from '../../data/projects'
import type { LocaleCode } from '../../types/portfolio'
import ProjectCard from './ProjectCard.vue'

const { locale } = useI18n()
const localePath = useLocalePath()
</script>

<template>
  <section
    id="work"
    aria-labelledby="work-title"
    class="relative scroll-mt-20 border-t border-line px-4 py-[clamp(56px,11cqi,128px)] sm:px-8 lg:px-[max(48px,calc((100cqi-1280px)/2))]"
  >
    <div class="mb-[clamp(32px,6cqi,72px)]">
      <CrossedHeading
        id="work-title"
        class="block text-[min(8.2cqi,100px)] leading-[0.95]"
        level="h2"
        :text="$t('work.title')"
        :cross-index="headlineCrossIndex('work.title', $t('work.title'))"
      />
    </div>
    <div class="grid grid-cols-1 gap-x-[clamp(20px,3cqi,40px)] gap-y-[clamp(44px,6cqi,72px)] sm:grid-cols-2 sm:[&>*:nth-child(even)]:mt-[clamp(32px,7cqi,96px)]">
      <ProjectCard
        v-for="(project, i) in projects"
        :key="project.slug"
        :project="project"
        :index="i"
        :locale="locale as LocaleCode"
        :locale-path="localePath"
      />
    </div>
  </section>
</template>
