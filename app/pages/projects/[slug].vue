<script setup lang="ts">
import type { LocaleCode } from '~/types/portfolio'
import { getProject, localized, nextProject, projectIndex } from '~/utils/projects'
import { projects } from '~/data/projects'
import { pageTitle } from '~/utils/seo'

const route = useRoute()
const { t, locale } = useI18n()
const localePath = useLocalePath()

const slug = String(route.params.slug)
const project = getProject(slug)
// Por qué: fatal para que el 404 se renderice con error.vue también en el HTML prerenderizado
if (!project) throw createError({ statusCode: 404, fatal: true })

const loc = (text: Parameters<typeof localized>[0]) => localized(text, locale.value as LocaleCode)

const index = projectIndex(projects.findIndex((p) => p.slug === project.slug))
const next = nextProject(project.slug)
const nextIndex = next ? projectIndex(projects.findIndex((p) => p.slug === next.slug)) : ''
const home = computed(() => localePath('/'))

const metaItems = computed(() => [
  { label: t('project.role'), value: loc(project.role) },
  { label: t('project.year'), value: project.year },
  { label: t('project.status'), value: `${t(`project.deployment.${project.deployment}`)} · ${t(`project.repo.${project.repo}`)}` },
  { label: t('project.stack'), value: project.stack.join(', ') },
])

const actions = computed(() =>
  [
    { key: 'live', href: project.links.live, label: t(project.deployment === 'DEMO' ? 'actions.liveDemo' : 'actions.liveSite') },
    { key: 'swagger', href: project.links.swagger, label: t('actions.swagger') },
    { key: 'github', href: project.links.github, label: t('actions.github') },
  ].filter((a): a is { key: string; href: string; label: string } => Boolean(a.href)),
)

// Por qué: summary puede ser un placeholder TODO: mientras no haya contenido real; se publica tal cual, sin recortar en silencio
usePageSeo({
  title: () => pageTitle(project.title, t('site.brand')),
  description: () => loc(project.summary),
  path: `/projects/${project.slug}`,
  type: 'article',
})

// @container en la raíz del template: los titulares usan cqi como el mockup (verificado a 360/752/desktop)
const actionClass =
  'focus-ring group inline-flex min-h-11 items-center gap-[0.55em] font-serif text-[17px] font-semibold tracking-[0.06em] text-fg uppercase italic lg:text-[19px]'
</script>

<template>
  <div class="@container">
    <div class="px-4 pt-2 pb-10 sm:px-8 sm:pb-14 lg:px-12 lg:pb-20">
      <nav :aria-label="t('projectPage.breadcrumb')" class="flex flex-wrap items-center justify-between gap-x-6">
        <ol class="flex flex-wrap items-center gap-x-2.5 font-display text-xs leading-[1.3] font-bold tracking-[0.14em] uppercase">
          <li>
            <NuxtLink :to="`${home}#work`" class="focus-ring inline-flex min-h-11 items-center underline underline-offset-[0.3em]">
              {{ t('project.breadcrumb') }}
            </NuxtLink>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" class="text-muted">{{ index }} — {{ project.title }}</li>
        </ol>
        <NuxtLink :to="`${home}#work`" :class="actionClass">
          <span aria-hidden="true" class="font-sans text-[1.25em] leading-none font-extrabold not-italic text-hot">←</span>
          <span>{{ t('actions.back') }}</span>
        </NuxtLink>
      </nav>

      <CrossedHeading
        :text="project.title"
        :cross-index="project.crossedIndex"
        level="h1"
        class="mt-5 mb-7 text-[min(8.2cqi,100px)] leading-[0.95]! wrap-anywhere sm:mt-8 sm:mb-10"
      />

      <div class="grid gap-7 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16">
        <div>
          <p class="max-w-[32em] text-[clamp(18px,1.4cqi+10px,26px)] leading-[1.35]">{{ loc(project.summary) }}</p>
          <div v-if="actions.length" class="mt-5 flex flex-wrap gap-x-7 gap-y-0.5">
            <a
              v-for="action in actions"
              :key="action.key"
              :href="action.href"
              target="_blank"
              rel="noopener noreferrer"
              :class="actionClass"
            >
              <span class="group-hover:underline group-hover:decoration-2 group-hover:underline-offset-[0.25em]">{{ action.label }}</span>
              <span aria-hidden="true" class="font-sans text-[1.25em] leading-none font-extrabold not-italic text-hot">↗&#xFE0E;</span>
            </a>
          </div>
        </div>
        <ProjectMeta :items="metaItems" />
      </div>
    </div>

    <!-- Visual principal según media.kind -->
    <section
      v-if="project.media.kind === 'diagram'"
      :aria-label="t('projectPage.visual')"
      class="px-4 pb-10 sm:px-8 lg:px-12"
    >
      <ProjectGearflowStateDiagram />
    </section>
    <section
      v-else
      :aria-label="t('projectPage.visual')"
      class="grid place-items-center overflow-hidden bg-field px-4 py-7 text-field-fg sm:px-8 sm:py-14 lg:px-12 lg:py-[min(7cqi,88px)]"
    >
      <figure class="w-[min(100%,920px)] -rotate-2 rounded-md shadow-[0_30px_60px_-20px_rgb(0_0_0/55%)] motion-safe:transition-transform motion-safe:duration-500 motion-safe:hover:rotate-0">
        <ProjectVideo
          v-if="project.media.kind === 'video'"
          :src="project.media.src"
          :src-webm="project.media.srcWebm"
          :poster="project.media.poster"
          :label="loc(project.media.alt)"
          :pending-label="t('projectPage.videoPending')"
        />
        <ProjectImage
          v-else
          :image="project.media.image"
          :alt="loc(project.media.alt)"
          :pending-label="t('projectPage.capturePending')"
        />
      </figure>
    </section>

    <section class="grid gap-7 border-t border-line px-4 py-12 sm:px-8 sm:py-[min(9cqi,104px)] lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:gap-14 lg:px-12">
      <h2 class="font-display text-[clamp(24px,3cqi,40px)] leading-[0.95] font-extrabold tracking-[-0.02em] text-display uppercase wrap-anywhere">
        {{ t('project.context') }}
      </h2>
      <p class="max-w-[60ch] min-w-0 text-lg wrap-anywhere">{{ loc(project.context) }}</p>
    </section>

    <section class="grid gap-7 border-t border-line px-4 py-12 sm:px-8 sm:py-[min(9cqi,104px)] lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:gap-14 lg:px-12">
      <h2 class="font-display text-[clamp(24px,3cqi,40px)] leading-[0.95] font-extrabold tracking-[-0.02em] text-display uppercase wrap-anywhere">
        {{ t('project.decisions') }}
      </h2>
      <ol class="min-w-0">
        <li
          v-for="(decision, i) in project.decisions"
          :key="i"
          class="grid gap-x-6 gap-y-1.5 border-t border-line py-6 last:border-b sm:grid-cols-[clamp(72px,12cqi,140px)_1fr]"
        >
          <span
            aria-hidden="true"
            class="font-serif text-[clamp(48px,8cqi,92px)] leading-[0.85] font-light text-hot italic"
            style="font-variation-settings: 'WONK' 1, 'opsz' 144"
            >{{ projectIndex(i) }}</span
          >
          <div class="min-w-0">
            <h3 class="mb-2.5 font-display text-[clamp(19px,1.6cqi+9px,26px)] leading-[1.1] font-extrabold tracking-[-0.01em] uppercase wrap-anywhere">
              {{ loc(decision.title) }}
            </h3>
            <p class="max-w-[56ch] wrap-anywhere">{{ loc(decision.description) }}</p>
          </div>
        </li>
      </ol>
    </section>

    <section class="grid gap-7 border-t border-line px-4 py-12 sm:px-8 sm:py-[min(9cqi,104px)] lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:gap-14 lg:px-12">
      <h2 class="font-display text-[clamp(24px,3cqi,40px)] leading-[0.95] font-extrabold tracking-[-0.02em] text-display uppercase wrap-anywhere">
        {{ t('project.challenges') }}
      </h2>
      <ul class="min-w-0">
        <li v-for="(challenge, i) in project.challenges" :key="i" class="max-w-[60ch] border-t border-line py-3.5 last:border-b wrap-anywhere">
          {{ loc(challenge) }}
        </li>
      </ul>
    </section>

    <NuxtLink
      v-if="next"
      :to="localePath(`/projects/${next.slug}`)"
      class="focus-ring group relative block border-t border-line px-4 pt-12 pb-10 before:absolute before:-top-px before:left-0 before:h-3 before:w-full before:bg-field sm:px-8 sm:pt-[min(9cqi,104px)] sm:pb-[min(8cqi,96px)] lg:px-12"
    >
      <p class="font-display text-xs leading-[1.4] font-bold tracking-[0.08em] uppercase">{{ t('project.nextProject') }} — {{ nextIndex }}</p>
      <span class="mt-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <CrossedHeading :text="next.title" :cross-index="next.crossedIndex" level="span" class="block min-w-0 text-[min(7.4cqi,96px)] leading-[0.95]! wrap-anywhere" />
        <span aria-hidden="true" class="font-sans text-[min(10.4cqi,124px)] leading-[0.8] font-extrabold text-hot motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:translate-x-2.5">→</span>
      </span>
    </NuxtLink>
  </div>
</template>
