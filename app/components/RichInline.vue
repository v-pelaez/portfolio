<script setup lang="ts">
import { inject } from 'vue'
import ActionIcon from './home/ActionIcon.vue'
import { LOCALE_PATH_KEY, type RichNode } from '../utils/richText'

// Los enlaces internos necesitan la ruta localizada (/es/…). Por qué prop + inject: la página la inyecta
// una vez (app.vue) y los tests pueden pasarla directamente sin montar Nuxt.
const props = defineProps<{ nodes: RichNode[]; localePath?: (path: string) => string }>()
const injected = inject(LOCALE_PATH_KEY, null)
const toLocal = (path: string) => (props.localePath ?? injected ?? ((p: string) => p))(path)
</script>

<template>
  <!-- Sin espacios entre nodos para no alterar el texto; Vue escapa cada valor -->
  <template v-for="(n, i) in nodes" :key="i"
    ><code v-if="n.type === 'code'" class="rich-code">{{ n.value }}</code
    ><strong v-else-if="n.type === 'strong'" class="rich-strong">{{ n.value }}</strong
    ><em v-else-if="n.type === 'em'">{{ n.value }}</em
    ><NuxtLink v-else-if="n.type === 'link' && n.internal" :to="toLocal(n.href)" class="rich-link focus-ring">{{ n.text }}</NuxtLink
    ><a v-else-if="n.type === 'link'" :href="n.href" target="_blank" rel="noopener noreferrer" class="rich-link focus-ring"
      >{{ n.text }}<ActionIcon kind="reach" class="rich-link-icon" /></a
    ><template v-else>{{ n.value }}</template></template
  >
</template>

<style scoped>
.rich-code {
  font-family: var(--font-mono, ui-monospace, 'Cascadia Code', Menlo, Consolas, monospace);
  font-size: 0.9em;
  padding: 0.1em 0.35em;
  border-radius: 0.25em;
  color: var(--fg);
  background-color: color-mix(in srgb, var(--fg) 10%, transparent);
  overflow-wrap: break-word;
}
.rich-strong {
  font-weight: 700;
}
.rich-link {
  color: var(--fg);
  text-decoration: underline;
  text-underline-offset: 0.2em;
  overflow-wrap: break-word;
}
.rich-link:hover {
  text-decoration-thickness: 2px;
}
.rich-link-icon {
  display: inline-block;
  margin-left: 0.15em;
  vertical-align: -0.1em;
}
</style>
