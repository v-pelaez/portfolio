<script setup lang="ts">
import { computed } from 'vue'
import CrossedHeading from '../CrossedHeading.vue'
import { captureAltOf, captureOf, hasDemoVideo, shotKindOf } from '../../utils/capture'
import { projectIndex } from '../../utils/projects'
import ProjectImage from '../project/ProjectImage.vue'
import RichText from '../RichText.vue'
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
      <!-- group-has-[:focus-visible] y no group-focus-within: un clic de ratón enfoca este enlace (tabindex -1) y la tarjeta se quedaba elevada; así solo eleva el foco de teclado. draggable=false evita el arrastre nativo del enlace.
           Enlace decorativo: el título y «Case study» ya son enlaces, así que no entra en el orden de tabulación ni en el árbol accesible -->
      <NuxtLink
        :to="caseHref"
        tabindex="-1"
        draggable="false"
        aria-hidden="true"
        data-testid="card-image"
        class="absolute block overflow-hidden top-[36%] right-[-8%] left-[30%] rounded-md shadow-[0_22px_40px_-14px_rgb(0_0_0/50%)] transition-transform duration-[450ms] ease-out group-has-[:focus-visible]:-translate-y-[3%] group-has-[:focus-visible]:rotate-0 group-hover:-translate-y-[3%] group-hover:rotate-0 rotate-(--tilt) motion-reduce:transition-none"
        :style="{ '--tilt': tilt }"
      >
        <ProjectImage
          v-if="capture"
          :image="capture"
          :alt="captureAltOf(project, locale)"
          pending-label=""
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
        class="my-3.5 block text-[7.4cqi] leading-[1.05]"
        level="h3"
        :text="project.title"
        :cross-index="project.crossedIndex"
      />
      <RichText block class="max-w-[44ch]" :text="project.summary[locale]" />
      <div class="mt-2 flex flex-wrap gap-x-7 gap-y-0.5">
        <ActionLink :route="caseHref">{{ $t('actions.caseStudy') }}</ActionLink>
        <ActionLink v-if="demoHref" :route="demoHref" :event="{ name: 'project-demo', data: { project: project.slug } }">{{ $t('actions.watchDemo') }}</ActionLink>
        <ActionLink
          v-if="project.links.live"
          :href="project.links.live"
          to="reach"
          external
          :event="{ name: 'project-demo', data: { project: project.slug } }"
          >{{
          project.deployment === 'DEMO' ? $t('actions.liveDemo') : $t('actions.liveSite')
        }}</ActionLink>
        <ActionLink
          v-if="project.links.apiDocs"
          :href="project.links.apiDocs"
          to="reach"
          external
          :event="{ name: 'project-api-docs', data: { project: project.slug } }"
          >{{
          $t('actions.apiDocs')
        }}</ActionLink>
        <ActionLink
          v-if="project.links.github"
          :href="project.links.github"
          to="reach"
          external
          :event="{ name: 'project-github', data: { project: project.slug } }"
          >{{
          $t('actions.github')
        }}</ActionLink>
      </div>
    </div>
  </article>
</template>
