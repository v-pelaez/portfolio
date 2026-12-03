<script setup lang="ts">
import { site } from '../config/site'
import ActionIcon from './home/ActionIcon.vue'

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
      target="_blank"
      rel="noopener noreferrer"
      class="focus-ring inline-flex min-h-11 items-center gap-1.5 text-fg underline underline-offset-[0.25em]"
      >{{ $t('footer.sourceCode') }}<ActionIcon kind="reach"
    /></a>
    <p class="flex min-h-11 items-center">{{ $t('footer.builtWith') }}</p>
  </footer>
</template>
