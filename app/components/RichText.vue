<script setup lang="ts">
const props = defineProps<{ text: string }>()
const segments = computed(() => splitInlineCode(props.text))
</script>

<template>
  <!-- Sin espacios entre segmentos para no alterar el texto; Vue escapa cada valor -->
  <template v-for="(segment, i) in segments" :key="i"
    ><code v-if="segment.type === 'code'" class="rich-code">{{ segment.value }}</code
    ><template v-else>{{ segment.value }}</template></template
  >
</template>

<style scoped>
/* Fondo sutil sobre --fg: sigue al tema, y el texto --fg mantiene un contraste AA muy holgado en ambos */
.rich-code {
  font-family: var(--font-mono, ui-monospace, 'Cascadia Code', Menlo, Consolas, monospace);
  font-size: 0.9em;
  padding: 0.1em 0.35em;
  border-radius: 0.25em;
  color: var(--fg);
  background-color: color-mix(in srgb, var(--fg) 10%, transparent);
  overflow-wrap: anywhere;
}
</style>
