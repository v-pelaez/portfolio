<script setup lang="ts">
import { site } from '../config/site'

// Año fijado en el build: el sitio es estático y se regenera al desplegar
const year = new Date().getFullYear()
</script>

<template>
  <footer
    class="relative flex flex-wrap justify-between gap-x-7 gap-y-1 border-t border-line px-4 pt-[22px] pb-8 text-[13px] text-muted sm:px-8 lg:px-12"
  >
    <p class="flex min-h-11 items-center">{{ $t('footer.copyright', { year }) }}</p>
    <a
      :href="site.sourceRepo"
      rel="noopener"
      class="focus-ring inline-flex min-h-11 items-center text-fg underline underline-offset-[0.25em]"
      >{{ $t('footer.sourceCode') }} ↗&#xFE0E;</a
    >
    <p class="flex min-h-11 items-center">{{ $t('footer.builtWith') }}</p>
  </footer>
</template>
