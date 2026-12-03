<script setup lang="ts">
// Sin `block`: solo texto en línea (títulos, viñetas) sin envoltorio.
// Con `block`: párrafos (\n\n) y listas (líneas con "- ") dentro de un <div>, para que el contenedor
// no sea un <p> (un <p> dentro de <p> es HTML inválido).
import { computed } from 'vue'
import RichInline from './RichInline.vue'
import { parseInline, parseRichText } from '../utils/richText'

const props = defineProps<{ text: string; block?: boolean; localePath?: (path: string) => string }>()
const inline = computed(() => parseInline(props.text))
const blocks = computed(() => (props.block ? parseRichText(props.text) : []))
</script>

<template>
  <div v-if="block" class="rich-text">
    <template v-for="(b, i) in blocks" :key="i">
      <p v-if="b.type === 'paragraph'"><RichInline :nodes="b.inline" :locale-path="localePath" /></p>
      <ul v-else class="rich-list">
        <li v-for="(item, j) in b.items" :key="j"><RichInline :nodes="item" :locale-path="localePath" /></li>
      </ul>
    </template>
  </div>
  <RichInline v-else :nodes="inline" :locale-path="localePath" />
</template>

<style scoped>
.rich-text > * + * {
  margin-top: 0.85em;
}
.rich-list {
  list-style: none;
  padding: 0;
}
.rich-list > li {
  position: relative;
  padding-left: 1.4em;
}
.rich-list > li + li {
  margin-top: 0.4em;
}
/* Rombo como en los retos; decorativo, por eso solo --hot (no es texto) */
.rich-list > li::before {
  content: '';
  position: absolute;
  left: 0.2em;
  top: 0.62em;
  width: 0.45em;
  height: 0.45em;
  transform: rotate(45deg);
  background-color: var(--hot);
}
</style>
