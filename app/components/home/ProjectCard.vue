<script setup lang="ts">
import { computed } from 'vue'
import CrossedHeading from '../CrossedHeading.vue'
import { captureAltOf, captureOf, hasDemoVideo, shotKindOf } from '../../utils/capture'
import { projectIndex } from '../../utils/projects'
import type { LocaleCode, PortfolioProject } from '../../types/portfolio'
import ActionLink from './ActionLink.vue'
import ShotPlaceholder from './ShotPlaceholder.vue'

const props = defineProps<{
  project: PortfolioProject
  index: number
  locale: LocaleCode
  // Inyectado desde la página: mantiene el componente libre de auto-imports y fácil de probar
  localePath: (path: string) => string
}>()

const caseHref = computed(() => props.localePath(`/projects/${props.project.slug}`))
const demoHref = computed(() =>
  hasDemoVideo(props.project) ? `${caseHref.value}#demo` : null,
)
const capture = computed(() => captureOf(props.project))
const accent = computed(() => props.index % 2 === 1)
// Inclinación alterna para que la rejilla no se vea mecánica
const tilt = computed(() => ['-3deg', '2deg', '-2deg', '3deg'][props.index % 4])
</script>

<template>
  <article class="group @container min-w-0">
    <div
      class="relative aspect-[4/3] overflow-hidden text-field-fg"
      :class="accent ? 'bg-acid' : 'bg-field'"
    >
      <span
        class="absolute top-[2cqi] left-[6cqi] z-2 font-serif text-[22cqi] leading-none font-light italic"
        style="font-variation-settings: 'WONK' 1, 'opsz' 144"
        aria-hidden="true"
        data-testid="index"
        >{{ projectIndex(index) }}</span
      >
      <!-- Enlace decorativo: el título y «Case study» ya son enlaces, así que no entra en el orden de tabulación ni en el árbol accesible -->
      <NuxtLink
        :to="caseHref"
        tabindex="-1"
        aria-hidden="true"
        data-testid="card-image"
        class="absolute block top-[36%] right-[-8%] left-[30%] rounded-md shadow-[0_22px_40px_-14px_rgb(0_0_0/50%)] transition-transform duration-[450ms] ease-out group-focus-within:-translate-y-[3%] group-focus-within:rotate-0 group-hover:-translate-y-[3%] group-hover:rotate-0 rotate-(--tilt) motion-reduce:transition-none"
        :style="{ '--tilt': tilt }"
      >
        <img
          v-if="capture"
          :src="capture.src"
          :width="capture.width"
          :height="capture.height"
          :alt="captureAltOf(project, locale)"
          loading="lazy"
          class="block h-auto w-full rounded-md"
        />
        <ShotPlaceholder v-else :kind="shotKindOf(project)" marked />
      </NuxtLink>
    </div>

    <div class="pt-5">
      <ul class="flex flex-wrap gap-x-[18px] gap-y-1" :aria-label="$t('home.badgesLabel')">
        <li
          v-for="badge in project.badges"
          :key="badge"
          class="inline-flex items-center gap-2 font-display text-[11px] leading-[1.6] font-bold tracking-[0.08em] text-muted uppercase before:size-2 before:bg-acid before:content-['']"
        >
          {{ $t(`badges.${badge}`) }}
        </li>
      </ul>
      <CrossedHeading
        class="my-3.5 block text-[7.4cqi] leading-[0.95]"
        level="h3"
        :text="project.title"
        :cross-index="project.crossedIndex"
      />
      <p class="max-w-[44ch]"><RichText :text="project.summary[locale]" /></p>
      <div class="mt-2 flex flex-wrap gap-x-7 gap-y-0.5">
        <ActionLink :route="caseHref">{{ $t('actions.caseStudy') }}</ActionLink>
        <ActionLink v-if="demoHref" :route="demoHref">{{ $t('actions.watchDemo') }}</ActionLink>
        <ActionLink v-if="project.links.live" :href="project.links.live" to="reach" external>{{
          project.deployment === 'DEMO' ? $t('actions.liveDemo') : $t('actions.liveSite')
        }}</ActionLink>
        <ActionLink v-if="project.links.swagger" :href="project.links.swagger" to="reach" external>{{
          $t('actions.swagger')
        }}</ActionLink>
        <ActionLink v-if="project.links.github" :href="project.links.github" to="reach" external>{{
          $t('actions.github')
        }}</ActionLink>
      </div>
    </div>
  </article>
</template>
