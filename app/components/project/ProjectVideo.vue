<script setup lang="ts">
import type { ImageAsset } from '../../types/portfolio'
import CaptureMarker from './CaptureMarker.vue'

// Presentacional (sin i18n) para poder testearlo en node: los textos llegan por props
defineProps<{
  src?: string
  srcWebm?: string
  poster?: ImageAsset
  label: string
  pendingLabel: string
}>()
</script>

<template>
  <!-- preload="none": no se descarga el vídeo hasta que se pulsa play -->
  <video
    v-if="src"
    id="demo"
    class="block w-full bg-bg"
    controls
    playsinline
    preload="none"
    :poster="poster?.src"
    :aria-label="label"
  >
    <source v-if="srcWebm" :src="srcWebm" type="video/webm" />
    <source :src="src" type="video/mp4" />
  </video>
  <div v-else id="demo">
    <CaptureMarker :label="pendingLabel" />
  </div>
</template>
