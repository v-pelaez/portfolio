<script setup lang="ts">
// Por qué: una sola pieza para Contexto/Decisiones/Retos garantiza el mismo ritmo, la misma línea
// separadora y el mismo alineado en los cuatro case studies.
defineProps<{ index: string; title: string }>()
</script>

<template>
  <section
    data-case-section
    class="grid gap-x-14 gap-y-6 border-t border-line py-12 sm:py-[min(9cqi,104px)] lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]"
  >
    <header class="min-w-0">
      <p class="mb-3 font-display text-xs leading-[1.4] font-bold tracking-[0.16em] text-muted uppercase">{{ index }}</p>
      <h2 class="font-display text-[clamp(20px,2.3cqi,40px)] leading-[1.05] font-extrabold tracking-[-0.02em] text-display uppercase wrap-break-word">
        {{ title }}
      </h2>
    </header>
    <!-- Por qué: en desktop la etiqueta ocupa una fila encima del título; el contenido sube con -mt para
         empezar a la altura del título y no de la etiqueta. -->
    <div class="min-w-0 lg:pt-[calc(1.4*0.75rem+0.75rem)]">
      <slot />
    </div>
  </section>
</template>
