<script setup lang="ts">
import { headlineCrossIndex } from '../../utils/crossedHeadlines'
import CrossedHeading from '../CrossedHeading.vue'
import type { LocaleCode } from '../../types/portfolio'
import ExperienceList from './ExperienceList.vue'

withDefaults(
  defineProps<{ portraitSrc?: string; location: string; locale: LocaleCode; localePath: (path: string) => string }>(),
  { portraitSrc: undefined },
)
</script>

<template>
  <section
    id="about"
    aria-labelledby="about-title"
    class="relative scroll-mt-20 border-t border-line px-4 py-[clamp(56px,11cqi,128px)] sm:px-8 lg:px-12"
  >
    <div class="grid">
      <!-- Retrato en duotono: gris multiplicado sobre --field y capa --field-fg en "lighten" que sube los negros -->
      <figure
        v-if="portraitSrc"
        class="relative isolate col-start-1 row-start-1 aspect-[4/5] w-[74cqi] justify-self-end overflow-hidden bg-field sm:w-[min(46cqi,580px)]"
      >
        <img
          :src="portraitSrc"
          width="800"
          height="1000"
          :alt="$t('about.portraitAlt')"
          loading="lazy"
          class="block size-full object-cover mix-blend-multiply contrast-125 grayscale"
        />
        <span class="pointer-events-none absolute inset-0 bg-field-fg mix-blend-lighten" aria-hidden="true" />
        <figcaption class="absolute top-3.5 left-3.5 font-display text-[11px] leading-[1.3] font-bold tracking-[0.14em] text-field-fg uppercase">
          {{ $t('about.portraitCaption') }}
        </figcaption>
      </figure>
      <!-- Sin retrato: bloque 4:5 con coordenadas y disponibilidad para que el diseño no cambie -->
      <div
        v-else
        data-testid="portrait-fallback"
        class="relative col-start-1 row-start-1 aspect-[4/5] w-[74cqi] justify-self-end overflow-hidden bg-field text-field-fg sm:w-[min(46cqi,580px)]"
      >
        <div class="grid content-start gap-3.5 p-[7cqi] font-display uppercase">
          <span class="text-[11px] leading-[1.3] font-bold tracking-[0.16em]">{{ $t('about.portrait.place') }}</span>
          <b class="text-[clamp(18px,3.4cqi,34px)] leading-[0.95] font-extrabold tracking-[-0.02em]">40.4168° N<br />3.7038° W</b>
          <span class="inline-flex items-center gap-2.5 text-xs leading-[1.3] font-bold tracking-[0.12em]">
            <i class="size-2.5 rounded-full bg-field-fg" aria-hidden="true" />{{ $t('about.portrait.available') }}
          </span>
        </div>
      </div>

      <!-- Por qué: se solapa con el retrato (misma celda de la rejilla); el halo en --bg mantiene legible el texto naranja sobre naranja -->
      <h2
        id="about-title"
        class="relative z-3 col-start-1 row-start-1 -mb-0.5 self-end justify-self-start text-[min(8.2cqi,100px)] leading-[0.95] [text-shadow:0_0_0.1em_var(--bg),0_0_0.05em_var(--bg)]"
      >
        <span class="sr-only">{{ $t('about.title.first') }} {{ $t('about.title.second') }} {{ $t('about.title.third') }}</span>
        <span class="block" aria-hidden="true">
          <CrossedHeading class="block whitespace-nowrap" level="span" :text="$t('about.title.first')" :cross-index="-1" />
          <CrossedHeading class="block whitespace-nowrap" level="span" :text="$t('about.title.second')" :cross-index="-1" />
          <CrossedHeading class="block whitespace-nowrap" level="span" :text="$t('about.title.third')" :cross-index="headlineCrossIndex('about.title.third', $t('about.title.third'))" />
        </span>
      </h2>
    </div>

    <div class="mt-[clamp(36px,6cqi,72px)] grid gap-9 lg:ml-auto lg:w-[min(100%,940px)] lg:grid-cols-2 lg:gap-16">
      <div class="max-w-[52ch] text-[17px]">
        <p v-for="i in [0, 1]" :key="i" class="mt-4 first:mt-0">{{ $t(`about.paragraphs[${i}]`) }}</p>
      </div>
      <dl class="grid content-start border-b border-line">
        <div class="grid gap-1 border-t border-line py-4 sm:grid-cols-[9em_1fr] sm:gap-4">
          <dt class="font-display text-[11px] leading-[1.4] font-bold tracking-[0.16em] text-muted uppercase">{{ $t('about.facts.location') }}</dt>
          <dd>{{ location }}</dd>
        </div>
        <div class="grid gap-1 border-t border-line py-4 sm:grid-cols-[9em_1fr] sm:gap-4">
          <dt class="font-display text-[11px] leading-[1.4] font-bold tracking-[0.16em] text-muted uppercase">{{ $t('about.facts.languages') }}</dt>
          <dd>{{ $t('about.languagesValue') }}</dd>
        </div>
        <div class="grid gap-1 border-t border-line py-4 sm:grid-cols-[9em_1fr] sm:gap-4">
          <dt class="font-display text-[11px] leading-[1.4] font-bold tracking-[0.16em] text-muted uppercase">{{ $t('about.facts.focus') }}</dt>
          <dd>{{ $t('about.focusValue') }}</dd>
        </div>
      </dl>
    </div>

    <!-- Experiencia y formación (PF-96): dentro de About, sin entrada propia en el menú -->
    <ExperienceList :locale="locale" :locale-path="localePath" />
  </section>
</template>
