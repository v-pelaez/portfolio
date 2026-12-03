<script setup lang="ts">
import { computed } from 'vue'
import type { ShotKind } from '../../utils/capture'

type Tone = 'f' | 'a' | 'b' | 'n' | 'd'
type Rect = [x: number, y: number, w: number, h: number, tone: Tone]

const props = withDefaults(defineProps<{ kind?: ShotKind; marked?: boolean }>(), {
  kind: 'c',
  marked: false,
})

// Por qué: siluetas de interfaz abstractas en colores de la paleta; sin texto ni datos reales
const SHAPES: Record<ShotKind, Rect[]> = {
  c: [
    [8, 24, 28, 3, 'n'], [8, 31, 38, 3, 'n'], [8, 38, 24, 3, 'n'], [8, 45, 34, 3, 'n'],
    [54, 24, 98, 7, 'd'], [54, 36, 98, 22, 'f'], [54, 62, 46, 26, 'n'], [106, 62, 46, 26, 'b'],
  ],
  g: [
    [10, 26, 40, 3, 'f'], [10, 34, 68, 3, 'n'], [10, 42, 54, 3, 'b'], [10, 50, 80, 3, 'n'],
    [10, 58, 34, 3, 'n'], [10, 66, 62, 3, 'f'], [10, 74, 48, 3, 'n'], [10, 82, 68, 3, 'b'],
  ],
  h: [
    [8, 24, 144, 34, 'f'], [8, 64, 44, 26, 'n'], [58, 64, 44, 26, 'b'], [108, 64, 44, 26, 'n'],
  ],
  r: [
    [14, 30, 20, 20, 'f'], [48, 30, 20, 20, 'n'], [82, 30, 20, 20, 'b'], [116, 30, 20, 20, 'n'],
    [8, 62, 68, 28, 'n'], [84, 62, 68, 28, 'f'],
  ],
}

const TONE: Record<Tone, string> = {
  f: 'fill-field',
  a: 'fill-acid',
  b: 'fill-acid',
  n: 'fill-fg/20',
  d: 'fill-fg/30',
}

const rects = computed(() => SHAPES[props.kind])
</script>

<template>
  <svg
    viewBox="0 0 160 100"
    class="block aspect-[16/10] w-full overflow-hidden rounded-md"
    aria-hidden="true"
    focusable="false"
  >
    <rect width="160" height="100" class="fill-bg" />
    <rect width="160" height="100" class="fill-fg/7 stroke-line" stroke-width="1" />
    <rect width="160" height="14" class="fill-fg/16" />
    <circle cx="8" cy="7" r="2.5" class="fill-muted" />
    <circle cx="16" cy="7" r="2.5" class="fill-muted" />
    <circle cx="24" cy="7" r="2.5" class="fill-muted" />
    <rect
      v-for="(r, i) in rects"
      :key="i"
      :x="r[0]"
      :y="r[1]"
      :width="r[2]"
      :height="r[3]"
      rx="2"
      :class="TONE[r[4]]"
    />
    <!-- Marcador de captura pendiente: retícula sobre disco del color de fondo -->
    <g v-if="marked" class="stroke-fg" fill="none" stroke-width="2">
      <circle cx="80" cy="56" r="17" class="fill-bg/80 stroke-none" />
      <circle cx="80" cy="56" r="7" />
      <path d="M80 42v8M80 62v8M66 56h8M86 56h8" />
    </g>
  </svg>
</template>
