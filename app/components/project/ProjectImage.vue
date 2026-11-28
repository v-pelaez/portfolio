<script setup lang="ts">
import { computed } from 'vue'
import type { ImageAsset } from '../../types/portfolio'
import { themedPictures } from '../../utils/projectMedia'
import CaptureMarker from './CaptureMarker.vue'

const props = defineProps<{ image?: ImageAsset; alt: string; pendingLabel: string }>()

const pictures = computed(() => (props.image ? themedPictures(props.image) : []))
</script>

<template>
  <template v-if="pictures.length">
    <!-- Por qué dos <picture> y no <source media="(prefers-color-scheme)">: el tema lo decide el interruptor
         del sitio ([data-theme] en <html>), no el sistema operativo. Por qué ambos van con loading="lazy":
         el tema no se conoce al generar el HTML, y un <img> con display:none y lazy no se descarga, así que
         solo se pide el de la variante visible; uno eager bajaría los dos. -->
    <picture
      v-for="picture in pictures"
      :key="picture.theme"
      class="project-image block"
      :data-theme-variant="pictures.length > 1 ? picture.theme : undefined"
    >
      <source :srcset="picture.sources.avif" type="image/avif" />
      <source :srcset="picture.sources.webp" type="image/webp" />
      <img
        class="block h-auto w-full"
        :src="picture.sources.fallback"
        :width="picture.width"
        :height="picture.height"
        :alt="alt"
        draggable="false"
        loading="lazy"
        decoding="async"
      />
    </picture>
  </template>
  <CaptureMarker v-else :label="pendingLabel" />
</template>

<style scoped>
/* Solo hay variante oscura si existen dos <picture>. display:none los saca también del árbol de accesibilidad. */
.project-image[data-theme-variant='dark'] {
  display: none;
}

[data-theme='dark'] .project-image[data-theme-variant='dark'] {
  display: block;
}

[data-theme='dark'] .project-image[data-theme-variant='light'] {
  display: none;
}
</style>
