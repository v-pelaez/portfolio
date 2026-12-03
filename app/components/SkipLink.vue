<script setup lang="ts">
defineProps<{ targetId: string }>()
</script>

<template>
  <a
    :href="`#${targetId}`"
    class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-field focus:px-4 focus:py-3 focus:font-display focus:text-sm focus:font-bold focus:tracking-widest focus:text-field-fg focus:uppercase"
  >
    {{ $t('site.skipToContent') }}
  </a>
</template>
