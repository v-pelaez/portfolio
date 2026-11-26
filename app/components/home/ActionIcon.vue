<script setup lang="ts">
// Flecha Lucide afilada (trazo 2.5, remate cuadrado, unión en inglete) en --hot; un símbolo por tipo de acción
import { ArrowDownToLine, ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-vue-next'

export type ActionKind = 'go' | 'reach' | 'download' | 'back'

const props = defineProps<{ kind: ActionKind }>()

const icons = { go: ArrowRight, reach: ArrowUpRight, download: ArrowDownToLine, back: ArrowLeft }
// Clases literales (Tailwind no detecta nombres armados por concatenación)
const motion = {
  go: 'group-hover/act:translate-x-[3px]',
  reach: 'group-hover/act:translate-x-[2px] group-hover/act:-translate-y-[2px]',
  download: 'group-hover/act:translate-y-[3px]',
  back: 'group-hover/act:-translate-x-[3px]',
}
</script>

<template>
  <component
    :is="icons[props.kind]"
    :stroke-width="2.5"
    stroke-linecap="square"
    stroke-linejoin="miter"
    aria-hidden="true"
    class="size-[1.15em] shrink-0 text-hot transition-transform motion-reduce:transition-none"
    :class="motion[props.kind]"
  />
</template>
