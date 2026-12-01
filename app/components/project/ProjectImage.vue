<script setup lang="ts">
import { computed } from 'vue'
import type { ImageAsset } from '../../types/portfolio'
import { imageSources } from '../../utils/projectMedia'
import CaptureMarker from './CaptureMarker.vue'

const props = defineProps<{ image?: ImageAsset; alt: string; pendingLabel: string; eager?: boolean }>()

const sources = computed(() => (props.image ? imageSources(props.image) : undefined))
</script>

<template>
  <!-- Las capturas son siempre las del modo oscuro de cada app: no cambian con el tema del porfolio -->
  <picture v-if="image && sources" class="block">
    <source :srcset="sources.avif" type="image/avif" />
    <source :srcset="sources.webp" type="image/webp" />
    <img
      class="block h-auto w-full"
      :src="sources.fallback"
      :width="image.width"
      :height="image.height"
      :alt="alt"
      draggable="false"
      :loading="eager ? 'eager' : 'lazy'"
      decoding="async"
    />
  </picture>
  <CaptureMarker v-else :label="pendingLabel" />
</template>
