<script setup lang="ts">
// Acción en cursiva mayúscula con flecha Lucide en --hot (sin botones "pastilla"); objetivo táctil >= 44px
// `route` = ruta interna (NuxtLink), `href` = enlace externo o ancla, `to` = tipo de acción (símbolo)
import { track, type AnalyticsEvent } from '../../utils/analytics'
import ActionIcon, { type ActionKind } from './ActionIcon.vue'

// `event` = evento de estadísticas al pulsar; no cancela ni retrasa la navegación
const props = withDefaults(
  defineProps<{ route?: string; href?: string; to?: ActionKind; external?: boolean; download?: boolean; event?: AnalyticsEvent }>(),
  { route: undefined, href: undefined, to: 'go', external: false, download: false, event: undefined },
)

function onClick() {
  if (props.event) track(props.event)
}

const cls =
  'focus-ring group/act inline-flex min-h-11 items-center gap-[0.55em] font-serif text-[17px] font-semibold tracking-[0.06em] text-fg uppercase italic lg:text-[19px]'
const labelCls = 'group-hover/act:underline group-hover/act:decoration-2 group-hover/act:underline-offset-[0.25em]'
</script>

<template>
  <NuxtLink v-if="route" :to="route" :class="cls" @click="onClick">
    <ActionIcon v-if="to === 'back'" :kind="to" />
    <span :class="labelCls"><slot /></span>
    <ActionIcon v-if="to !== 'back'" :kind="to" />
  </NuxtLink>
  <a
    v-else
    :href="href"
    :class="cls"
    :download="download ? '' : undefined"
    :target="external ? '_blank' : undefined"
    :rel="external ? 'noopener noreferrer' : undefined"
    @click="onClick"
  >
    <ActionIcon v-if="to === 'back'" :kind="to" />
    <span :class="labelCls"><slot /></span>
    <ActionIcon v-if="to !== 'back'" :kind="to" />
  </a>
</template>
