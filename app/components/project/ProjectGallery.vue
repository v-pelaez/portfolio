<script setup lang="ts">
import { computed, ref } from 'vue'
import type { ImageAsset } from '../../types/portfolio'
import { slideIndex } from '../../utils/projectMedia'
import ProjectImage from './ProjectImage.vue'

const props = defineProps<{
  images: readonly ImageAsset[]
  // Texto alternativo común; `alts[i]` lo sustituye en la captura i si existe
  alt: string
  alts?: readonly (string | undefined)[]
  pendingLabel: string
  regionLabel: string
  prevLabel: string
  nextLabel: string
  slideLabel: (n: number, total: number) => string
}>()

const track = ref<HTMLElement>()
const current = ref(0)
const total = computed(() => props.images.length)
// Por qué: con una sola imagen no hay nada que desplazar; sin región, foco ni diapositiva queda solo la imagen con su `alt`
const isCarousel = computed(() => total.value > 1)

// Por qué: el índice sale de la posición real de la fila, así el contador y los botones siguen
// al dedo (deslizar), al teclado y a los botones por igual, sin estado duplicado
function sync() {
  const el = track.value
  if (el) current.value = slideIndex(el.scrollLeft, el.clientWidth, total.value)
}

// Por qué: scrollTo sin `behavior` respeta el CSS (`motion-safe:scroll-smooth`): instantáneo con prefers-reduced-motion
function go(delta: number) {
  const el = track.value
  if (!el) return
  // Por qué: se parte de la posición real (no de `current`) para que pulsaciones seguidas, antes de que llegue el evento scroll, avancen una a una
  const from = slideIndex(el.scrollLeft, el.clientWidth, total.value)
  const target = Math.min(total.value - 1, Math.max(0, from + delta))
  // Por qué: los botones usan aria-disabled (no `disabled`) para no perder el foco en el extremo; ahí go() no hace nada
  if (target === from) return
  el.scrollTo({ left: target * el.clientWidth })
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'ArrowRight') go(1)
  else if (event.key === 'ArrowLeft') go(-1)
  else return
  event.preventDefault()
}

const button =
  'inline-grid size-11 place-items-center border-2 border-field-fg bg-transparent text-field-fg outline-field-fg focus-visible:outline-3 focus-visible:outline-offset-3 aria-disabled:opacity-35 not-aria-disabled:cursor-pointer not-aria-disabled:hover:bg-field-fg not-aria-disabled:hover:text-field'
</script>

<template>
  <div class="grid w-[min(100%,920px)] justify-items-center gap-8">
    <figure class="w-full -rotate-2 overflow-hidden rounded-md bg-bg shadow-[0_30px_60px_-20px_rgb(0_0_0/55%)] motion-safe:transition-transform motion-safe:duration-500 motion-safe:hover:rotate-0">
      <!-- Sin JS la fila sigue siendo desplazable con el dedo o la rueda; tabindex 0 la hace alcanzable con teclado (solo si hay carrusel) -->
      <div
        ref="track"
        :role="isCarousel ? 'region' : undefined"
        :tabindex="isCarousel ? 0 : undefined"
        :aria-label="isCarousel ? regionLabel : undefined"
        class="flex aspect-[1600/806] snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] outline-field focus-visible:outline-3 focus-visible:-outline-offset-3 motion-safe:scroll-smooth [&::-webkit-scrollbar]:hidden"
        @scroll.passive="sync"
        @keydown="onKeydown"
      >
        <div
          v-for="(image, i) in images"
          :key="image.src"
          :role="isCarousel ? 'group' : undefined"
          :aria-roledescription="isCarousel ? 'slide' : undefined"
          :aria-label="isCarousel ? slideLabel(i + 1, total) : undefined"
          class="aspect-[1600/806] w-full shrink-0 snap-start [&_img]:h-full [&_img]:object-cover [&_picture]:h-full"
        >
          <ProjectImage :image="image" :alt="alts?.[i] ?? alt" :pending-label="pendingLabel" :eager="i === 0" />
        </div>
      </div>
    </figure>

    <div v-if="isCarousel" class="flex items-center gap-3.5 font-display text-[13px] font-bold tracking-[0.1em] text-field-fg">
      <button type="button" :class="button" :aria-label="prevLabel" :aria-disabled="current === 0" @click="go(-1)">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="square" aria-hidden="true">
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </button>
      <span class="min-w-[4.5em] text-center tabular-nums" aria-live="polite">{{ current + 1 }} / {{ total }}</span>
      <button type="button" :class="button" :aria-label="nextLabel" :aria-disabled="current === total - 1" @click="go(1)">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="square" aria-hidden="true">
          <path d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  </div>
</template>
