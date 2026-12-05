<script setup lang="ts">
import { headlineCrossIndex } from '../../utils/crossedHeadlines'
import CrossedHeading from '../CrossedHeading.vue'
import RichText from '../RichText.vue'

withDefaults(defineProps<{ portraitSrc?: string; portraitSrcset?: string }>(), { portraitSrc: undefined, portraitSrcset: undefined })
</script>

<template>
  <section
    id="about"
    aria-labelledby="about-title"
    class="relative scroll-mt-20 border-t border-line px-4 py-[clamp(56px,11cqi,128px)] sm:px-8 lg:px-12"
  >
    <div class="grid">
      <!-- Retrato tramado (1 bit, #1d2021 sobre #fbf1c7): colores fijos en los dos temas; invertirlo sería un negativo, así que en oscuro solo cambia el borde -->
      <figure
        v-if="portraitSrc"
        class="relative col-start-1 row-start-1 aspect-[4/5] w-[74cqi] justify-self-end sm:w-[min(46cqi,580px)]"
      >
        <img
          :src="portraitSrc"
          :srcset="portraitSrcset"
          sizes="(min-width: 640px) 580px, 74vw"
          width="580"
          height="725"
          :alt="$t('about.portraitAlt')"
          loading="lazy"
          class="block size-full bg-[#fbf1c7] in-data-[theme=dark]:outline in-data-[theme=dark]:outline-1 in-data-[theme=dark]:outline-line"
        />
        <figcaption class="absolute top-3 right-3.5 bg-[#fbf1c7] px-1 font-display text-[11px] leading-[1.3] font-bold tracking-[0.14em] text-[#1d2021] uppercase">
          {{ $t('about.portraitCaption') }}
        </figcaption>
        <!-- Etiqueta de coordenadas sobre la esquina superior izquierda: en escritorio sale hacia la izquierda (fondo, no cara); en ancho táctil queda encima de la esquina -->
        <div
          data-testid="portrait-tag"
          class="absolute top-0 left-0 z-2 grid w-max max-w-[44cqi] sm:max-w-[27cqi] lg:max-w-[62cqi] -translate-x-[16%] -translate-y-[55%] -rotate-2 gap-2.5 bg-field p-[clamp(12px,2.4cqi,22px)] font-display text-field-fg uppercase shadow-[0_18px_36px_-18px_rgb(0_0_0/55%)] sm:top-[8%] sm:-translate-x-[42%] sm:translate-y-0"
        >
          <span class="text-[11px] leading-[1.3] font-bold tracking-[0.16em]">{{ $t('about.portrait.place') }}</span>
          <b class="text-[clamp(16px,2.6cqi,28px)] leading-[0.95] font-extrabold tracking-[-0.02em]">37.2614° N<br />6.9447° W</b>
          <span class="inline-flex items-center gap-2.5 text-xs leading-[1.3] font-bold tracking-[0.12em]">
            <i class="size-2.5 shrink-0 rounded-full bg-field-fg" aria-hidden="true" />{{ $t('about.portrait.available') }}
          </span>
        </div>
      </figure>
      <!-- Sin retrato: bloque 4:5 con coordenadas y disponibilidad para que el diseño no cambie -->
      <div
        v-else
        data-testid="portrait-fallback"
        class="relative col-start-1 row-start-1 aspect-[4/5] w-[74cqi] justify-self-end overflow-hidden bg-field text-field-fg sm:w-[min(46cqi,580px)]"
      >
        <div class="grid content-start gap-3.5 p-[7cqi] font-display uppercase">
          <span class="text-[11px] leading-[1.3] font-bold tracking-[0.16em]">{{ $t('about.portrait.place') }}</span>
          <b class="text-[clamp(18px,3.4cqi,34px)] leading-[0.95] font-extrabold tracking-[-0.02em]">37.2614° N<br />6.9447° W</b>
          <span class="inline-flex items-center gap-2.5 text-xs leading-[1.3] font-bold tracking-[0.12em]">
            <i class="size-2.5 shrink-0 rounded-full bg-field-fg" aria-hidden="true" />{{ $t('about.portrait.available') }}
          </span>
        </div>
      </div>

      <!-- Por qué: se solapa con el retrato (misma celda de la rejilla); el fondo sólido en --bg mantiene legible el texto y z-1 en la 3.ª línea evita que la C serifa quede tapada -->
      <h2
        id="about-title"
        class="relative z-3 col-start-1 row-start-1 -mb-0.5 self-end justify-self-start text-[min(8.2cqi,100px)] leading-[1.05]"
      >
        <span class="sr-only">{{ $t('about.title.first') }} {{ $t('about.title.second') }} {{ $t('about.title.third') }}</span>
        <span class="block" aria-hidden="true">
          <CrossedHeading class="block w-fit whitespace-nowrap bg-bg px-[0.12em]" level="span" :text="$t('about.title.first')" :cross-index="-1" />
          <CrossedHeading class="block w-fit whitespace-nowrap bg-bg px-[0.12em]" level="span" :text="$t('about.title.second')" :cross-index="-1" />
          <CrossedHeading class="relative z-1 block w-fit whitespace-nowrap bg-bg px-[0.12em]" level="span" :text="$t('about.title.third')" :cross-index="headlineCrossIndex('about.title.third', $t('about.title.third'))" />
        </span>
      </h2>
    </div>

    <div class="mt-[clamp(36px,6cqi,72px)] grid gap-9 lg:ml-auto lg:w-[min(100%,940px)] lg:grid-cols-2 lg:gap-16">
      <div class="max-w-[52ch] text-[17px]">
        <p v-for="i in [0, 1]" :key="i" class="mt-4 first:mt-0"><RichText :text="$t(`about.paragraphs[${i}]`)" /></p>
      </div>
      <!-- Sin fila "Ubicación": ya aparece (HUELVA, ES y coordenadas) en la etiqueta del retrato o, sin retrato, en el bloque de respaldo. -->
      <dl class="grid content-start divide-y divide-line">
        <div class="grid gap-1 py-4 first:pt-0 last:pb-0 sm:grid-cols-[9em_1fr] sm:items-center sm:gap-4">
          <dt class="font-display text-[11px] leading-[1.4] font-bold tracking-[0.16em] text-muted uppercase">{{ $t('about.facts.languages') }}</dt>
          <dd>{{ $t('about.languagesValue') }}</dd>
        </div>
        <div class="grid gap-1 py-4 first:pt-0 last:pb-0 sm:grid-cols-[9em_1fr] sm:items-center sm:gap-4">
          <dt class="font-display text-[11px] leading-[1.4] font-bold tracking-[0.16em] text-muted uppercase">{{ $t('about.facts.focus') }}</dt>
          <dd>{{ $t('about.focusValue') }}</dd>
        </div>
      </dl>
    </div>
  </section>
</template>
