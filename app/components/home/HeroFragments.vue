<script setup lang="ts">
import ShotPlaceholder from './ShotPlaceholder.vue'
</script>

<template>
  <!-- Fondo decorativo: halo --acid y 2-3 capturas desenfocadas; nunca recibe foco ni punteros -->
  <div class="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
    <div
      class="absolute -top-[10cqi] -right-[20cqi] size-[74cqi] rounded-full blur-[10px]"
      style="background: radial-gradient(closest-side, color-mix(in srgb, var(--acid) 55%, transparent), transparent)"
    />
    <div class="absolute top-[1%] -right-[8cqi] w-[56cqi] rotate-[5deg] opacity-55 blur-[14px] sm:-right-[3cqi] sm:top-[3%] sm:w-[36cqi]">
      <div class="animate-drift"><ShotPlaceholder kind="c" /></div>
    </div>
    <div class="absolute top-[33%] right-[6cqi] w-[44cqi] -rotate-[4deg] opacity-55 blur-[14px] sm:top-[36%] sm:right-[22cqi] sm:w-[27cqi]">
      <div class="animate-drift [animation-delay:-4s] [animation-direction:alternate-reverse]"><ShotPlaceholder kind="h" /></div>
    </div>
    <div class="absolute -top-[2%] left-[46cqi] hidden w-[22cqi] rotate-[3deg] opacity-55 blur-[14px] sm:block">
      <div class="animate-drift [animation-delay:-8s]"><ShotPlaceholder kind="g" /></div>
    </div>
  </div>
</template>
