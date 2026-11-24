<script setup lang="ts">
import { GEARFLOW_CONSTRAINT_LINES, GEARFLOW_I18N_KEYS, GEARFLOW_STATES } from '~/utils/gearflowDiagram'

const { t } = useI18n()
// useId evita ids duplicados (marcadores, aria-labelledby) si el componente se monta más de una vez
const uid = useId()

// Posiciones de cada estado por variante; los trazos de las flechas se escriben a mano abajo
const H_POS: Record<string, number> = { DRAFT: 4, CONFIRMED: 170, PREPARING: 336, DISPATCHED: 502, RETURNED: 668 }
const V_POS: Record<string, number> = { DRAFT: 10, CONFIRMED: 196, PREPARING: 276, DISPATCHED: 356, RETURNED: 436 }
const mainStates = GEARFLOW_STATES.filter((s) => s.id !== 'CANCELLED')
</script>

<template>
  <figure class="mt-7 border-t border-line pt-5">
    <!-- Variante horizontal: el texto sigue legible desde md; por debajo se usa la vertical (sin scroll lateral a 360) -->
    <svg
      class="hidden h-auto w-full md:block"
      viewBox="0 0 800 310"
      role="img"
      :aria-labelledby="`${uid}-ht ${uid}-hd`"
      focusable="false"
    >
      <title :id="`${uid}-ht`">{{ t(GEARFLOW_I18N_KEYS.title) }}</title>
      <desc :id="`${uid}-hd`">{{ t(GEARFLOW_I18N_KEYS.desc) }}</desc>
      <defs>
        <marker :id="`${uid}-ha`" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto">
          <path class="fill-fg" d="M0 0L10 5L0 10z" />
        </marker>
        <marker :id="`${uid}-hx`" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto">
          <path class="fill-hot" d="M0 0L10 5L0 10z" />
        </marker>
      </defs>

      <!-- Transiciones -->
      <g class="fill-none stroke-fg stroke-2">
        <path d="M132 164H168" :marker-end="`url(#${uid}-ha)`" />
        <path d="M298 164H334" :marker-end="`url(#${uid}-ha)`" />
        <path d="M464 164H500" :marker-end="`url(#${uid}-ha)`" />
        <path d="M630 164H666" :marker-end="`url(#${uid}-ha)`" />
      </g>
      <g class="fill-none stroke-hot stroke-2" stroke-dasharray="6 4">
        <path d="M68 188V248" :marker-end="`url(#${uid}-hx)`" />
        <path d="M234 188V224H68" />
      </g>
      <path class="fill-none stroke-fg stroke-2" stroke-dasharray="3 4" d="M151 140V110" />

      <!-- Estados -->
      <g v-for="s in mainStates" :key="s.id">
        <rect
          class="stroke-fg stroke-2"
          :class="s.terminal ? 'fill-fg/10' : 'fill-bg'"
          :x="H_POS[s.id]"
          y="140"
          width="128"
          height="48"
          rx="10"
        />
        <text
          class="fill-fg font-display text-[11px] font-extrabold tracking-wider"
          text-anchor="middle"
          dominant-baseline="middle"
          :x="(H_POS[s.id] ?? 0) + 64"
          y="165"
        >
          {{ s.id }}
        </text>
      </g>
      <rect class="fill-fg/10 stroke-fg stroke-2" x="4" y="250" width="128" height="48" rx="10" />
      <text
        class="fill-fg font-display text-[11px] font-extrabold tracking-wider"
        text-anchor="middle"
        dominant-baseline="middle"
        x="68"
        y="275"
      >
        CANCELLED
      </text>

      <!-- Barrera EXCLUDE USING gist -->
      <rect class="fill-acid stroke-fg stroke-2" x="31" y="10" width="240" height="100" rx="4" />
      <text class="fill-field-fg font-display text-[11px] font-extrabold tracking-widest" x="45" y="32">
        {{ t(GEARFLOW_I18N_KEYS.guardTitle) }}
      </text>
      <text
        v-for="(line, i) in GEARFLOW_CONSTRAINT_LINES"
        :key="line"
        class="fill-field-fg font-mono text-[12px]"
        x="45"
        :y="56 + i * 20"
      >
        {{ line }}
      </text>
    </svg>

    <!-- Variante vertical para móvil: mismo contenido, viewBox estrecho para que el texto no se encoja -->
    <svg
      class="mx-auto block h-auto w-full max-w-[360px] md:hidden"
      viewBox="0 0 330 490"
      role="img"
      :aria-labelledby="`${uid}-vt ${uid}-vd`"
      focusable="false"
    >
      <title :id="`${uid}-vt`">{{ t(GEARFLOW_I18N_KEYS.title) }}</title>
      <desc :id="`${uid}-vd`">{{ t(GEARFLOW_I18N_KEYS.desc) }}</desc>
      <defs>
        <marker :id="`${uid}-va`" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto">
          <path class="fill-fg" d="M0 0L10 5L0 10z" />
        </marker>
        <marker :id="`${uid}-vx`" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto">
          <path class="fill-hot" d="M0 0L10 5L0 10z" />
        </marker>
      </defs>

      <g class="fill-none stroke-fg stroke-2">
        <path d="M80 54V194" :marker-end="`url(#${uid}-va)`" />
        <path d="M80 240V274" :marker-end="`url(#${uid}-va)`" />
        <path d="M80 320V354" :marker-end="`url(#${uid}-va)`" />
        <path d="M80 400V434" :marker-end="`url(#${uid}-va)`" />
      </g>
      <g class="fill-none stroke-hot stroke-2" stroke-dasharray="6 4">
        <path d="M150 32H260V274" :marker-end="`url(#${uid}-vx)`" />
        <path d="M150 218H260" />
      </g>

      <g v-for="s in mainStates" :key="s.id">
        <rect
          class="stroke-fg stroke-2"
          :class="s.terminal ? 'fill-fg/10' : 'fill-bg'"
          x="10"
          :y="V_POS[s.id]"
          width="140"
          height="44"
          rx="10"
        />
        <text
          class="fill-fg font-display text-[11px] font-extrabold tracking-wider"
          text-anchor="middle"
          dominant-baseline="middle"
          x="80"
          :y="(V_POS[s.id] ?? 0) + 23"
        >
          {{ s.id }}
        </text>
      </g>
      <rect class="fill-fg/10 stroke-fg stroke-2" x="205" y="276" width="115" height="44" rx="10" />
      <text
        class="fill-fg font-display text-[10px] font-extrabold tracking-wider"
        text-anchor="middle"
        dominant-baseline="middle"
        x="262"
        y="299"
      >
        CANCELLED
      </text>

      <!-- La barrera se dibuja encima de la flecha DRAFT -> CONFIRMED: es lo que esa transición debe cruzar -->
      <rect class="fill-acid stroke-fg stroke-2" x="10" y="76" width="220" height="100" rx="4" />
      <text class="fill-field-fg font-display text-[10px] font-extrabold tracking-widest" x="22" y="98">
        {{ t(GEARFLOW_I18N_KEYS.guardTitle) }}
      </text>
      <text
        v-for="(line, i) in GEARFLOW_CONSTRAINT_LINES"
        :key="line"
        class="fill-field-fg font-mono text-[12px]"
        x="22"
        :y="122 + i * 20"
      >
        {{ line }}
      </text>
    </svg>

    <figcaption class="mt-3 text-[13px] text-muted">
      <strong class="font-display text-fg">{{ t(GEARFLOW_I18N_KEYS.explanationTitle) }}</strong>
      {{ t(GEARFLOW_I18N_KEYS.explanation) }}
    </figcaption>
  </figure>
</template>
