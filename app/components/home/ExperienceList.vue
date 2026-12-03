<script setup lang="ts">
import { education, experience, formatPartialDate } from '../../data/experience'
import RichText from '../RichText.vue'
import type { LocaleCode } from '../../types/portfolio'

defineProps<{
  locale: LocaleCode
  // Inyectado desde la página, como en ProjectCard: sin auto-imports de Nuxt y fácil de probar
  localePath: (path: string) => string
}>()

const headingCls = 'font-display text-[11px] leading-[1.4] font-bold tracking-[0.16em] text-muted uppercase'
const dateCls = 'font-display text-xs leading-[1.4] font-bold tracking-[0.08em] text-muted'
</script>

<template>
  <div class="mt-[clamp(36px,6cqi,72px)] grid gap-9 lg:ml-auto lg:w-[min(100%,940px)] lg:grid-cols-2 lg:gap-16">
    <section aria-labelledby="experience-title" class="min-w-0">
      <h3 id="experience-title" :class="headingCls">{{ $t('about.experience.title') }}</h3>
      <ol class="mt-4 grid divide-y divide-line">
        <li v-for="org in experience" :key="org.org" class="py-4 first:pt-0 last:pb-0">
          <p class="font-display text-lg leading-[1.2] font-extrabold">
            {{ org.org }}<span class="font-sans text-[15px] font-normal text-muted">, {{ org.place[locale] }}</span>
          </p>
          <ol class="mt-3 grid gap-4">
            <li v-for="role in org.roles" :key="role.id" :data-testid="role.id" class="min-w-0">
              <p class="font-bold">{{ role.title[locale] }}</p>
              <p :class="dateCls">
                <time :datetime="role.start">{{ formatPartialDate(role.start, locale) }}</time>
                <template v-if="role.end">
                  <span aria-hidden="true"> – </span><span class="sr-only"> {{ $t('about.experience.to') }} </span>
                  <time :datetime="role.end">{{ formatPartialDate(role.end, locale) }}</time>
                </template>
              </p>
              <p v-if="role.note" class="mt-1"><RichText :text="role.note[locale]" :locale-path="localePath" /></p>
              <ul v-if="role.points" class="mt-2 grid list-disc gap-1.5 pl-5 marker:text-muted">
                <li v-for="(point, i) in role.points" :key="i"><RichText :text="point[locale]" :locale-path="localePath" /></li>
              </ul>
            </li>
          </ol>
        </li>
      </ol>
    </section>

    <section aria-labelledby="education-title" class="min-w-0">
      <h3 id="education-title" :class="headingCls">{{ $t('about.experience.education') }}</h3>
      <ol class="mt-4 grid divide-y divide-line">
        <li v-for="item in education" :key="item.id" :data-testid="item.id" class="py-4 first:pt-0 last:pb-0">
          <p class="font-bold">{{ item.title[locale] }}</p>
          <p class="text-muted">{{ item.school }}</p>
          <p :class="dateCls">
            <time :datetime="item.start">{{ formatPartialDate(item.start, locale) }}</time>
            <span aria-hidden="true">–</span><span class="sr-only"> {{ $t('about.experience.to') }} </span>
            <time :datetime="item.end">{{ formatPartialDate(item.end, locale) }}</time>
          </p>
          <p v-if="item.note" class="mt-1"><RichText :text="item.note[locale]" :locale-path="localePath" /></p>
          <ul v-if="item.points" class="mt-2 grid list-disc gap-1.5 pl-5 marker:text-muted">
            <li v-for="(point, i) in item.points" :key="i"><RichText :text="point[locale]" :locale-path="localePath" /></li>
          </ul>
          <p v-if="item.averageGrade" class="mt-2">
            {{ $t('about.experience.averageGrade') }} {{ item.averageGrade[locale] }}
          </p>
          <p v-if="item.finalProject" :class="item.averageGrade ? 'mt-0.5' : 'mt-2'">
            {{ $t('about.experience.finalProject') }}
            (<NuxtLink
              :to="localePath(`/projects/${item.finalProject.slug}`)"
              class="focus-ring text-fg underline underline-offset-[0.25em]"
              >{{ item.finalProject.name }}</NuxtLink
            >) {{ item.finalProject.grade[locale] }}
          </p>
        </li>
      </ol>
    </section>
  </div>
</template>
