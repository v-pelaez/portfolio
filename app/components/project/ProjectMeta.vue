<script setup lang="ts">
defineProps<{ items: readonly { label: string; value: string }[] }>()
</script>

<template>
  <dl class="grid content-start">
    <div
      v-for="item in items"
      :key="item.label"
      class="grid gap-1 border-t border-line py-[18px] last:border-b sm:grid-cols-[8em_1fr] sm:items-center sm:gap-4"
    >
      <dt class="font-display text-[11px] leading-[1.4] font-bold tracking-[0.16em] text-muted uppercase">
        {{ item.label }}
      </dt>
      <dd class="m-0 min-w-0 wrap-break-word">{{ item.value }}</dd>
    </div>
  </dl>
</template>
