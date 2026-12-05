<script setup lang="ts">
import { computed } from 'vue'
import { splitCrossedWord } from '../utils/crossedHeading'

const props = withDefaults(
  defineProps<{
    text: string
    crossIndex: number
    level?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'span'
  }>(),
  { level: 'h2' },
)

const parts = computed(() => splitCrossedWord(props.text, props.crossIndex))
</script>

<template>
  <component
    :is="level"
    class="font-display font-extrabold uppercase leading-[1.05] tracking-[-0.02em] text-display"
  >
    <!-- Por qué: el lector de pantalla lee la palabra entera; las piezas visuales se ocultan para que no la deletree -->
    <span class="sr-only">{{ text }}</span>
    <span aria-hidden="true">{{ parts.lead }}<span v-if="parts.crossed" class="whitespace-nowrap">{{ parts.wordBefore }}<span
          class="relative top-[0.09em] mx-[0.02em] inline-block origin-[50%_50%] -rotate-4 font-serif text-[1.45em] leading-[0.6] font-light tracking-normal text-hot uppercase italic"
          style="font-variation-settings: 'WONK' 1, 'opsz' 144"
          >{{ parts.crossed }}</span
        >{{ parts.wordAfter }}</span>{{ parts.tail }}</span>
  </component>
</template>
