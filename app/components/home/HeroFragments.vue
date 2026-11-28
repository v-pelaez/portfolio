<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { heroShotSrc, pickHeroShots, type HeroShot } from '../../utils/heroShots'

// Por qué: vacío en servidor y en la primera pasada del cliente (mismo HTML, sin hydration mismatch);
// la elección al azar ocurre solo al montar, porque el sitio es estático.
const shots = ref<HeroShot[]>([])
onMounted(() => {
  shots.value = pickHeroShots()
})

// Posición de cada hueco (el orden del sorteo decide qué proyecto cae en cuál)
const SLOTS = [
  { box: 'top-[1%] -right-[8cqi] w-[56cqi] rotate-[5deg] sm:-right-[3cqi] sm:top-[3%] sm:w-[36cqi]', drift: '' },
  { box: 'top-[33%] right-[6cqi] w-[44cqi] -rotate-[4deg] sm:top-[36%] sm:right-[22cqi] sm:w-[27cqi]', drift: '[animation-delay:-4s] [animation-direction:alternate-reverse]' },
  { box: '-top-[2%] left-[46cqi] hidden w-[22cqi] rotate-[3deg] sm:block', drift: '[animation-delay:-8s]' },
]
</script>

<template>
  <!-- Fondo decorativo: halo --acid y 3 capturas reales desenfocadas; nunca recibe foco ni punteros -->
  <div class="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
    <div
      class="absolute -top-[10cqi] -right-[20cqi] size-[74cqi] rounded-full blur-[10px]"
      style="background: radial-gradient(closest-side, color-mix(in srgb, var(--acid) 55%, transparent), transparent)"
    />
    <template v-for="(shot, i) in shots" :key="shot.slug">
      <div :class="['absolute opacity-55 blur-[14px]', SLOTS[i]!.box]">
        <div :class="['animate-drift', SLOTS[i]!.drift]">
          <img
            :src="heroShotSrc(shot.slug)"
            :width="shot.width"
            :height="shot.height"
            alt=""
            decoding="async"
            :class="['animate-shot-in block h-auto w-full', shot.dark && 'hero-shot-light']"
          >
          <!-- loading=lazy: con display:none (tema claro) el navegador no la descarga -->
          <img
            v-if="shot.dark"
            :src="heroShotSrc(shot.dark)"
            :width="shot.width"
            :height="shot.height"
            alt=""
            loading="lazy"
            decoding="async"
            class="hero-shot-dark animate-shot-in h-auto w-full"
          >
        </div>
      </div>
    </template>
  </div>
</template>

<!-- Sin scoped: el selector de tema es global y el scoped de Vue lo reescribía mal -->
<style>
.hero-shot-dark {
  display: none;
}
[data-theme='dark'] .hero-shot-dark {
  display: block;
}
[data-theme='dark'] .hero-shot-light {
  display: none;
}
</style>
