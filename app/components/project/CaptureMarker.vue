<script setup lang="ts">
// Campo de color con marca de captura pendiente: reserva el espacio (sin CLS) hasta que exista el asset
defineProps<{ label: string; ratio?: string }>()
</script>

<template>
  <div
    class="grid w-full place-items-center content-center gap-2 border-2 border-dashed border-field-fg bg-bg/80 p-4 text-center font-display text-[11px] leading-[1.3] font-bold tracking-[0.14em] text-fg uppercase"
    :style="{ aspectRatio: ratio ?? '16 / 10' }"
  >
    <svg class="size-[30px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
      <circle cx="12" cy="12" r="7" />
      <path d="M12 2v6M12 16v6M2 12h6M16 12h6" />
    </svg>
    <span>{{ label }}</span>
  </div>
</template>
