<script setup lang="ts">
import type { LocaleCode } from '~/types/portfolio'
import { getProject, localized, nextProject, projectIndex } from '~/utils/projects'
import { projects } from '~/data/projects'
import { pageTitle } from '~/utils/seo'
import { stripMarks } from '~/utils/richText'
import ActionIcon from '~/components/home/ActionIcon.vue'
import ActionLink from '~/components/home/ActionLink.vue'
import { mediaImages } from '~/utils/projectMedia'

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
const galleryImages = project.media.kind === 'image' ? mediaImages(project.media) : []
const home = computed(() => localePath('/'))

const metaItems = computed(() => [
  { label: t('project.role'), value: loc(project.role) },
  { label: t('project.year'), value: project.year },
  { label: t('project.status'), value: `${t(`project.deployment.${project.deployment}`)} · ${t(`project.repo.${project.repo}`)}` },
  { label: t('project.stack'), value: project.stack.join(', ') },
])

const actions = computed(() =>
  [
    { key: 'live', event: 'project-demo' as const, href: project.links.live, label: t(project.deployment === 'DEMO' ? 'actions.liveDemo' : 'actions.liveSite') },
    { key: 'apiDocs', event: 'project-api-docs' as const, href: project.links.apiDocs, label: t('actions.apiDocs') },
    { key: 'github', event: 'project-github' as const, href: project.links.github, label: t('actions.github') },
  ].flatMap(({ href, event, ...action }) =>
    href ? [{ ...action, href, event: { name: event, data: { project: project.slug } } }] : [],
  ),
)

// Por qué: summary puede ser un placeholder TODO: mientras no haya contenido real; se publica tal cual, sin recortar en silencio
usePageSeo({
  title: () => pageTitle(project.title, t('site.brand')),
  description: () => stripMarks(loc(project.summary)).replace(/\n+/g, ' '),
  path: `/projects/${project.slug}`,
  type: 'article',
})

</script>

<template>
  <div class="@container">
    <div class="mx-auto w-full max-w-[1280px] px-4 pt-2 pb-10 sm:px-8 sm:pb-14 lg:px-12 lg:pb-20">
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
        <ActionLink :route="`${home}#work`" to="back">{{ t('actions.back') }}</ActionLink>
      </nav>

      <CrossedHeading
        :text="project.title"
        :cross-index="project.crossedIndex"
        level="h1"
        class="mt-5 mb-7 text-[min(8.2cqi,100px)] leading-[1.05]! wrap-break-word sm:mt-8 sm:mb-10"
      />

      <div class="grid gap-7 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16">
        <div>
          <RichText block class="max-w-[32em] text-[clamp(18px,1.4cqi+10px,26px)] leading-[1.35]" :text="loc(project.summary)" />
          <div v-if="actions.length" class="mt-5 flex flex-wrap gap-x-7 gap-y-0.5">
            <ActionLink
              v-for="action in actions"
              :key="action.key"
              :href="action.href"
              to="reach"
              external
              :event="action.event"
              >{{ action.label }}</ActionLink
            >
          </div>
        </div>
        <ProjectMeta :items="metaItems" />
      </div>
    </div>

    <!-- Visual principal según media.kind -->
    <section
      v-if="project.media.kind === 'diagram'"
      :aria-label="t('projectPage.visual')"
      class="grid place-items-center gap-8 overflow-hidden bg-field px-4 py-7 text-field-fg sm:px-8 sm:py-14 lg:px-12 lg:py-[min(7cqi,88px)]"
    >
      <!-- Por qué: mismo marco (fondo --field, figura de 920px con esquinas redondeadas) que el visual de los demás proyectos -->
      <!-- Por qué: etiqueta sobre cada figura y marco distinto, para no confundir el dibujo con la app real. El diagrama va sin marco de navegador -->
      <ProjectFigure :label="t('projectPage.figureDiagram')">
        <div class="rounded-md bg-bg p-5 text-fg">
          <ProjectGearflowStateDiagram />
        </div>
      </ProjectFigure>
      <ProjectFigure
        v-if="project.media.screenshot"
        :label="t('projectPage.figureScreenshot')"
        :address="project.media.screenshot.address"
      >
        <figure class="overflow-hidden rounded-md">
          <ProjectImage
            :image="project.media.screenshot.image"
            :alt="loc(project.media.screenshot.alt)"
            :pending-label="t('projectPage.capturePending')"
          />
          <figcaption v-if="project.media.screenshot.caption" class="mt-3 text-sm" :class="{ 'px-3 pb-3': project.media.screenshot.address }">
            <RichText :text="loc(project.media.screenshot.caption)" />
          </figcaption>
        </figure>
      </ProjectFigure>
    </section>
    <section
      v-else
      :aria-label="t('projectPage.visual')"
      class="grid place-items-center overflow-hidden bg-field px-4 py-7 text-field-fg sm:px-8 sm:py-14 lg:px-12 lg:py-[min(7cqi,88px)]"
    >
      <ProjectGallery
        v-if="galleryImages.length > 1"
        :images="galleryImages"
        :alt="loc(project.media.alt)"
        :alts="galleryImages.map((image) => (image.alt ? loc(image.alt) : undefined))"
        :pending-label="t('projectPage.capturePending')"
        :region-label="t('projectPage.galleryLabel')"
        :prev-label="t('projectPage.galleryPrev')"
        :next-label="t('projectPage.galleryNext')"
        :slide-label="(n, total) => t('projectPage.gallerySlide', { n, total })"
      />
      <figure v-else class="w-[min(100%,920px)] -rotate-2 rounded-md shadow-[0_30px_60px_-20px_rgb(0_0_0/55%)] motion-safe:transition-transform motion-safe:duration-500 motion-safe:hover:rotate-0">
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
          :image="galleryImages[0]"
          :alt="galleryImages[0]?.alt ? loc(galleryImages[0].alt) : loc(project.media.alt)"
          :pending-label="t('projectPage.capturePending')"
        />
      </figure>
    </section>

    <div class="mx-auto w-full max-w-[1280px] px-4 sm:px-8 lg:px-12">
      <ProjectCaseSection :index="projectIndex(0)" :title="t('project.context')">
        <RichText block class="max-w-[60ch] text-lg hyphens-auto wrap-break-word" :text="loc(project.context)" />
      </ProjectCaseSection>

      <ProjectCaseSection :index="projectIndex(1)" :title="t('project.decisions')">
        <ol>
          <li
            v-for="(decision, i) in project.decisions"
            :key="i"
            class="grid gap-x-6 gap-y-1.5 pb-8 last:pb-0 sm:grid-cols-[clamp(72px,12cqi,140px)_1fr]"
          >
            <span
              aria-hidden="true"
              class="font-serif text-[clamp(48px,8cqi,92px)] leading-[0.85] font-light text-hot italic"
              style="font-variation-settings: 'WONK' 1, 'opsz' 144"
              >{{ projectIndex(i) }}</span
            >
            <div class="min-w-0">
              <h3 class="mb-2.5 font-display text-[clamp(19px,1.6cqi+9px,26px)] leading-[1.1] font-extrabold tracking-[-0.01em] uppercase wrap-break-word">
                <RichText :text="loc(decision.title)" />
              </h3>
              <RichText block class="max-w-[56ch] hyphens-auto wrap-break-word" :text="loc(decision.description)" />
            </div>
          </li>
        </ol>
      </ProjectCaseSection>

      <ProjectCaseSection :index="projectIndex(2)" :title="t('project.challenges')">
        <ul>
          <li v-for="(challenge, i) in project.challenges" :key="i" class="flex max-w-[60ch] gap-3 pb-4 last:pb-0 hyphens-auto wrap-break-word">
            <span aria-hidden="true" class="mt-[0.6em] size-2 shrink-0 rotate-45 bg-hot"></span>
            <span class="min-w-0"><RichText :text="loc(challenge)" /></span>
          </li>
        </ul>
      </ProjectCaseSection>

      <ProjectCaseSection :index="projectIndex(3)" :title="t('project.limitations')">
        <ul>
          <li v-for="(limitation, i) in project.limitations" :key="i" class="flex max-w-[60ch] gap-3 pb-4 last:pb-0 hyphens-auto wrap-break-word">
            <span aria-hidden="true" class="mt-[0.6em] size-2 shrink-0 rotate-45 bg-hot"></span>
            <span class="min-w-0"><RichText :text="loc(limitation)" /></span>
          </li>
        </ul>
      </ProjectCaseSection>

      <ProjectCaseSection v-if="project.takeaways" :index="projectIndex(4)" :title="t('project.takeaways')">
        <RichText block class="max-w-[60ch] text-lg hyphens-auto wrap-break-word" :text="loc(project.takeaways)" />
      </ProjectCaseSection>
    </div>

    <NuxtLink
      v-if="next"
      :to="localePath(`/projects/${next.slug}`)"
      class="focus-ring group relative block border-t border-line px-4 pt-12 pb-10 before:absolute before:-top-px before:left-0 before:h-3 before:w-full before:bg-field sm:px-8 sm:pt-[min(9cqi,104px)] sm:pb-[min(8cqi,96px)] lg:px-12"
    >
      <p class="font-display text-xs leading-[1.4] font-bold tracking-[0.08em] uppercase">{{ t('project.nextProject') }} — {{ nextIndex }}</p>
      <span class="mt-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <CrossedHeading :text="next.title" :cross-index="next.crossedIndex" level="span" class="block min-w-0 text-[min(7.4cqi,96px)] leading-[1.05]! wrap-break-word" />
        <ActionIcon kind="go" class="size-[min(10.4cqi,124px)]! motion-safe:duration-300 motion-safe:group-hover:translate-x-2.5" />
      </span>
    </NuxtLink>
  </div>
</template>
