<script setup lang="ts">
import { site } from '../config/site'
import ActionIcon from './home/ActionIcon.vue'
import type { LocaleCode } from '../types/portfolio'

const { locale } = useI18n()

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
      class="focus-ring inline-flex min-h-11 items-center gap-1.5 text-fg underline underline-offset-[0.25em] min-[550px]:ml-auto"
      >{{ $t('footer.sourceCode') }}<ActionIcon kind="reach"
    /></a>
    <p class="flex min-h-11 items-center min-[550px]:ml-auto">{{ $t('footer.builtWith') }}</p>
    <!-- Por qué `ml-auto` sin breakpoint en el dado: si salta solo de fila, a la izquierda su nombre se saldría de la
         pantalla. Los dos `min-[550px]:ml-auto` de arriba hacen que, con todo en una fila, el reparto siga siendo el de
         `justify-between`; 550px cae entre el ancho donde «Built with» deja de abrir fila y el de fila única.
         El giro solo tiene transición al entrar: al salir vuelve sin girar -->
    <a
      :href="site.hexcompass[locale as LocaleCode]"
      target="_blank"
      rel="noopener noreferrer"
      :aria-label="$t('footer.hexcompass')"
      class="focus-ring group relative inline-flex size-11 items-center justify-center hover:text-hot focus-visible:text-hot ml-auto"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linejoin="miter"
        aria-hidden="true"
        class="size-[22px] ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-safe:group-hover:rotate-360 motion-safe:group-hover:transition-[rotate] motion-safe:group-hover:duration-600 motion-safe:group-focus-visible:rotate-360 motion-safe:group-focus-visible:transition-[rotate] motion-safe:group-focus-visible:duration-600"
      >
        <path d="M12 2 21 7v10l-9 5-9-5V7Z" />
        <path d="M12 7l5 8.5H7ZM12 2v5M21 7l-9 0M3 7l9 0M21 7l-4 8.5M3 7l4 8.5M21 17l-4-1.5M3 17l4-1.5M12 22l5-6.5M12 22l-5-6.5" />
      </svg>
      <span
        aria-hidden="true"
        class="pointer-events-none absolute right-0 bottom-full bg-fg px-2 py-[3px] text-xs whitespace-nowrap text-bg opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
        >HexCompass</span
      >
    </a>
  </footer>
</template>
