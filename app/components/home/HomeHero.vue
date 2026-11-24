<script setup lang="ts">
import { site } from '../../config/site'
import { projects } from '../../data/projects'
import { pickCv } from '../../utils/cv'
import type { LocaleCode } from '../../types/portfolio'
import ActionLink from './ActionLink.vue'
import HeroFragments from './HeroFragments.vue'
import ShotPlaceholder from './ShotPlaceholder.vue'

const { locale } = useI18n()
const cv = computed(() => pickCv(site.cv, locale.value as LocaleCode))
const featured = projects[0]
</script>

<template>
  <section
    id="top"
    aria-labelledby="home-title"
    class="relative px-4 pt-[clamp(24px,5cqi,56px)] pb-[clamp(56px,9cqi,112px)] sm:px-8 lg:px-12"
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
          <CrossedHeading class="block whitespace-nowrap" level="span" :text="$t('hero.lines.second')" :cross-index="4" />
          <CrossedHeading class="block whitespace-nowrap" level="span" :text="$t('hero.lines.third')" :cross-index="-1" />
        </span>
      </h1>

      <div class="grid gap-2 sm:grid-cols-[0.85fr_1.15fr] sm:items-end sm:gap-8 lg:grid-cols-[5fr_6fr] lg:gap-16">
        <!-- Captura nítida: solo desde 640px, abajo a la izquierda y fuera del texto de lectura -->
        <figure v-if="featured" class="group/sharp hidden max-w-[340px] self-end pb-2 pl-2 sm:block lg:max-w-[440px]">
          <div class="-rotate-3 rounded-md shadow-[0_24px_48px_-14px_rgb(0_0_0/55%)] transition-transform duration-[450ms] group-hover/sharp:rotate-0">
            <ShotPlaceholder kind="c" marked />
          </div>
          <figcaption class="mt-[18px] font-display text-[11px] leading-[1.4] font-bold tracking-[0.14em] text-muted uppercase">
            {{ $t('home.capture.label', { name: featured.title }) }}
          </figcaption>
        </figure>

        <div class="lg:max-w-[560px] lg:justify-self-end">
          <p class="max-w-[36em] text-[17px] leading-normal sm:text-[18px] lg:text-[20px]">{{ $t('hero.subtitle') }}</p>
          <div class="mt-3.5 flex flex-wrap gap-x-7 gap-y-0.5 lg:justify-end">
            <ActionLink href="#work" arrow="↓">{{ $t('actions.selectedWork') }}</ActionLink>
            <ActionLink v-if="cv" :href="cv.href" download>
              {{ cv.fallback ? $t('home.cvOther', { lang: cv.locale.toUpperCase() }) : $t('actions.downloadCv') }}
            </ActionLink>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
