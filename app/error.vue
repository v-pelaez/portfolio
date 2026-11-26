<script setup lang="ts">
import type { NuxtError } from '#app'
import { errorLocaleFromPath } from '~/utils/errorLocale'
import { pageTitle } from '~/utils/seo'
import ActionLink from '~/components/home/ActionLink.vue'

defineProps<{ error: NuxtError }>()

const route = useRoute()
const { t, locale, locales, defaultLocale, setLocale } = useI18n()
const localePath = useLocalePath()

// Por qué: la ruta fallida no tiene página, así que el idioma se decide por el prefijo de la URL (/es -> ES)
const target = errorLocaleFromPath(
  route.path,
  locales.value.map((l) => (typeof l === 'string' ? l : l.code)),
  defaultLocale,
)
if (locale.value !== target) await setLocale(target as 'en' | 'es')

// Al navegar fuera de la página de error (logo, idioma) hay que limpiar el error o seguiría visible
watch(() => route.fullPath, () => clearError())

const home = computed(() => localePath('/'))
// Por qué: el cero de 404 es un dígito, no una letra de la regla de la letra cruzada, así que se pinta a mano
const big = { before: '4', crossed: '0', after: '4' }
usePageSeo({
  title: () => pageTitle(t('notFound.title'), t('site.brand')),
  description: () => t('seo.notFoundDescription'),
  path: route.path,
  noindex: true,
})

</script>

<template>
  <NuxtLayout name="default">
    <div class="@container">
      <section aria-labelledby="h1-nf" class="relative px-4 pt-6 pb-16 sm:px-8 sm:pt-[min(5cqi,56px)] sm:pb-[min(11cqi,128px)] lg:px-12">
        <p class="flex items-center gap-2.5 font-display text-xs leading-[1.4] font-bold tracking-[0.08em] uppercase">
          <span aria-hidden="true" class="size-2.5 flex-none rounded-full bg-acid shadow-[0_0_0_4px_color-mix(in_srgb,var(--acid)_30%,transparent)]" />
          <span>{{ t('notFound.eyebrow') }}</span>
        </p>
        <div class="mt-5 grid gap-10 sm:mt-[min(4cqi,44px)] lg:grid-cols-[1.2fr_1fr] lg:items-end lg:gap-16">
          <div class="min-w-0">
            <h1 id="h1-nf" class="font-display text-[min(8.2cqi,100px)] leading-[0.95] font-extrabold tracking-[-0.01em] text-display uppercase wrap-anywhere">
              <span class="sr-only">404 {{ t('notFound.heading') }}</span>
              <span aria-hidden="true">
                <span class="mb-[0.08em] block text-[2.2em] leading-[0.8]">{{ big.before }}<span
                    class="relative top-[0.09em] mx-[0.02em] inline-block origin-[50%_50%] -rotate-4 font-serif text-[1.45em] leading-[0.6] font-light tracking-normal text-hot normal-case italic"
                    style="font-variation-settings: 'WONK' 1, 'opsz' 144"
                    >{{ big.crossed }}</span>{{ big.after }}</span>
                <span class="block text-balance">{{ t('notFound.heading') }}</span>
              </span>
            </h1>
            <p class="mt-6 max-w-[34em] text-lg sm:mt-[min(4cqi,40px)]">{{ t('notFound.lead') }}</p>
            <div class="mt-3.5 flex flex-wrap gap-x-7 gap-y-0.5">
              <ActionLink :route="home" to="back">{{ t('notFound.back') }}</ActionLink>
              <ActionLink :route="`${home}#work`" to="go">{{ t('notFound.work') }}</ActionLink>
              <ActionLink :route="`${home}#contact`" to="reach">{{ t('notFound.contact') }}</ActionLink>
            </div>
          </div>
          <div class="relative aspect-[4/3] min-h-65 overflow-hidden bg-field text-field-fg">
            <span aria-hidden="true" class="absolute top-[4%] left-[6%] z-10 font-serif text-[clamp(56px,12cqi,140px)] leading-none font-light italic" style="font-variation-settings: 'WONK' 1, 'opsz' 144">?</span>
            <div class="absolute top-[22%] right-[8%] left-[12%] rotate-4 shadow-[0_22px_40px_-14px_rgb(0_0_0/50%)]">
              <ProjectCaptureMarker :label="t('notFound.capture')" />
            </div>
          </div>
        </div>
      </section>
    </div>
  </NuxtLayout>
</template>
