<script setup lang="ts">
// Figura con etiqueta visible encima. Con `address` el contenido va en un marco de navegador
// (captura de una app real); sin ella va suelto (ilustración dibujada para la página).
defineProps<{ label: string; address?: string }>()
</script>

<template>
  <div class="w-[min(100%,920px)]">
    <p
      data-testid="figure-label"
      class="mb-3 font-display text-[11px] leading-[1.4] font-bold tracking-[0.16em] text-field-fg uppercase"
    >
      {{ label }}
    </p>
    <div
      v-if="address"
      data-testid="browser-frame"
      class="overflow-hidden rounded-md border-2 border-fg bg-bg text-fg"
    >
      <div class="flex items-center gap-3 border-b-2 border-fg px-3 py-2">
        <span class="flex gap-1.5" aria-hidden="true">
          <span v-for="n in 3" :key="n" class="size-2.5 rounded-full border-2 border-fg" />
        </span>
        <span
          class="min-w-0 flex-1 truncate rounded-sm border border-line px-2 py-0.5 font-mono text-xs text-muted"
          >{{ address }}</span
        >
      </div>
      <slot />
    </div>
    <slot v-else />
  </div>
</template>
