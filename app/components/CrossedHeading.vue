<script setup lang="ts">
import { computed } from 'vue'
import { splitCrossed } from '../utils/crossedHeading'
import type { CrossMode } from '../utils/crossedHeading'

const props = withDefaults(
  defineProps<{
    text: string
    crossIndex: number
    level?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'span'
    by?: CrossMode
  }>(),
  { level: 'h2', by: 'letter' },
)

const parts = computed(() => splitCrossed(props.text, props.crossIndex, props.by))
</script>

<template>
  <component
    :is="level"
    class="font-display font-extrabold uppercase leading-[0.86] tracking-[-0.02em] text-display"
  >
    <!-- Por qué: el lector de pantalla lee la palabra entera; las piezas visuales se ocultan para que no la deletree -->
    <span class="sr-only">{{ text }}</span>
    <span aria-hidden="true">{{ parts.before }}<span
        v-if="parts.crossed"
        class="mx-[0.02em] inline-block origin-[50%_70%] -rotate-4 font-serif text-[1.12em] leading-[0.6] font-light tracking-normal text-hot normal-case italic"
        style="font-variation-settings: 'WONK' 1, 'opsz' 144"
        >{{ parts.crossed }}</span
      >{{ parts.after }}</span>
  </component>
</template>
