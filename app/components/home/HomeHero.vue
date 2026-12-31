<script setup lang="ts">
import { headlineCrossIndex } from '../../utils/crossedHeadlines'
import { site } from '../../config/site'
import { pickCv } from '../../utils/cv'
import type { LocaleCode } from '../../types/portfolio'
import ActionLink from './ActionLink.vue'
import HeroFragments from './HeroFragments.vue'

const { locale } = useI18n()
const cv = computed(() => pickCv(site.cv, locale.value as LocaleCode))
</script>

<template>
  <section
    id="top"
    aria-labelledby="home-title"
    class="relative px-4 pt-[clamp(24px,5cqi,56px)] pb-[clamp(56px,9cqi,112px)] sm:px-8 lg:px-[max(48px,calc((100cqi-1280px)/2))]"
  >
    <HeroFragments />

    <div class="relative z-1">
      <p class="flex max-w-[46ch] items-start gap-3 font-display text-xs leading-[1.55] font-bold tracking-[0.08em] uppercase">
        <span class="mt-[0.35em] size-2.5 flex-none rounded-full bg-acid shadow-[0_0_0_4px_color-mix(in_srgb,var(--acid)_30%,transparent)] motion-safe:animate-pulse" aria-hidden="true" />
        <span>{{ $t('hero.kicker') }}</span>
      </p>

      <!-- Por qué: el nombre accesible es el texto completo de i18n; las tres líneas visuales se ocultan para no duplicarlo -->
      <h1
        id="home-title"
        class="text-[min(9.6cqi,124px)]"
        style="margin: clamp(22px, 4cqi, 44px) 0 clamp(28px, 5cqi, 56px)"
      >
        <span class="sr-only">{{ $t('hero.title') }}</span>
        <span class="block" aria-hidden="true">
          <CrossedHeading class="block whitespace-nowrap" level="span" :text="$t('hero.lines.first')" :cross-index="-1" />
          <CrossedHeading class="block whitespace-nowrap" level="span" :text="$t('hero.lines.second')" :cross-index="headlineCrossIndex('hero.lines.second', $t('hero.lines.second'))" />
          <CrossedHeading class="block whitespace-nowrap" level="span" :text="$t('hero.lines.third')" :cross-index="-1" />
        </span>
      </h1>

      <p class="max-w-[36em] text-[17px] leading-normal sm:text-[18px] lg:text-[20px]">{{ $t('hero.subtitle') }}</p>
      <div class="mt-3.5 flex flex-wrap gap-x-7 gap-y-0.5">
        <ActionLink href="#work" to="go">{{ $t('actions.selectedWork') }}</ActionLink>
        <ActionLink href="#experience" to="go">{{ $t('actions.experience') }}</ActionLink>
        <ActionLink href="#contact" to="go">{{ $t('actions.getInTouch') }}</ActionLink>
        <ActionLink
          v-if="cv"
          :href="cv.href"
          to="download"
          download
          :event="{ name: 'cv-download', data: { language: cv.locale } }"
        >
          {{ cv.fallback ? $t('home.cvOther', { lang: cv.locale.toUpperCase() }) : $t('actions.downloadCv') }}
        </ActionLink>
      </div>
    </div>
  </section>
</template>
