<script setup lang="ts">
import { switchLocaleFullPath } from '../utils/localePath'

defineProps<{ onField?: boolean }>()

const { locale, locales, defaultLocale } = useI18n()
const route = useRoute()

const codes = computed(() => locales.value.map((l) => (typeof l === 'string' ? l : l.code)))

// Por qué: se usan enlaces reales (no botones) para que funcione sin JS en el sitio estático
// y se conserve la ruta actual, con su query, al cambiar de idioma.
// Sin hash a propósito: el hash es la última sección pulsada, no donde está el lector. La sección visible
// la guarda el plugin section-nav en sessionStorage al hacer clic (marca data-switch-locale).
function hrefFor(code: string) {
  const withoutHash = route.fullPath.split('#')[0] ?? '/'
  return switchLocaleFullPath(withoutHash, code, codes.value, defaultLocale)
}
</script>

<template>
  <span
    role="group"
    :aria-label="$t('language.label')"
    class="inline-flex items-center gap-0.5 font-display text-[13px] font-bold tracking-[0.1em]"
  >
    <template v-for="(code, i) in codes" :key="code">
      <span v-if="i > 0" aria-hidden="true">/</span>
      <a
        :href="hrefFor(code)"
        :lang="code"
        data-switch-locale
        :aria-current="locale === code ? 'true' : undefined"
        class="focus-ring inline-flex min-h-11 min-w-11 items-center justify-center"
        :class="[
          // Por qué: field-fg al 70% sobre naranja daba 3.74:1 (falla AA); se mantiene opaco y el idioma activo se marca con subrayado
          onField ? 'text-field-fg' : 'text-muted',
          locale === code && [
            'underline decoration-2 underline-offset-[0.45em]',
            onField ? 'text-field-fg' : 'text-fg',
          ],
        ]"
        >{{ $t(`language.${code}`) }}</a
      >
    </template>
  </span>
</template>
