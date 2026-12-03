<script setup lang="ts">
import {
  GEARFLOW_DAYS,
  GEARFLOW_I18N_KEYS as K,
  GEARFLOW_MONTHS,
  GEARFLOW_ROWS,
  GEARFLOW_STATES,
  gearflowStateKey,
} from '~/utils/gearflowDiagram'
import type { GearflowSegment } from '~/utils/gearflowDiagram'

const { t } = useI18n()
// useId evita ids duplicados si el componente se monta más de una vez
const uid = useId()

// CANCELLED no es un paso del camino: se cuenta aparte en una nota
const steps = GEARFLOW_STATES.filter((s) => s.id !== 'CANCELLED')

// Por qué: estilos por tipo de tramo; el 409 lleva borde discontinuo en --hot
const SEGMENT_CLASS: Record<GearflowSegment['kind'], string> = {
  held: 'bg-field',
  buffer: 'border-2 border-dashed border-fg',
  ok: 'bg-fg text-bg',
  conflict: 'border-2 border-dashed border-hot text-fg',
}

// +2: la columna 1 es la etiqueta de la fila y las rejillas CSS empiezan en 1
const place = (s: GearflowSegment) => ({ gridColumn: `${s.from + 2} / span ${s.to - s.from + 1}` })
const legend = [
  { kind: 'held', key: K.legendHeld },
  { kind: 'buffer', key: K.legendBuffer },
  { kind: 'ok', key: K.legendOk },
  { kind: 'conflict', key: K.legendConflict },
] as const
</script>

<template>
  <figure>
    <!-- Una sola imagen accesible para las dos vistas; el texto largo va en un nodo oculto referenciado -->
    <div role="img" :aria-label="t(K.title)" :aria-describedby="`${uid}-desc`">
      <!-- Móvil (< 752 px): solo el ciclo de vida -->
      <div class="min-[752px]:hidden">
        <ol class="m-0 list-none p-0">
          <li v-for="(s, i) in steps" :key="s.id" class="flex gap-4">
            <!-- Raíl: columna de 16 px; el tramo de línea llena el resto de la fila y arranca 5 px bajo el punto -->
            <div class="flex w-4 shrink-0 flex-col items-center" aria-hidden="true">
              <span
                class="box-border size-4 rounded-full border-2"
                :class="[
                  s.id === 'RETURNED' ? 'border-fg bg-fg' : 'bg-bg',
                  s.id === 'CONFIRMED' ? 'border-hot' : 'border-fg',
                ]"
              />
              <span
                v-if="i < steps.length - 1"
                class="mt-[5px] w-0.5 flex-1"
                :class="s.id === 'DRAFT' ? 'bg-hot' : 'bg-fg'"
              />
            </div>
            <div class="min-w-0 pb-6" :class="{ 'pb-0': i === steps.length - 1 }">
              <div class="flex items-baseline gap-3">
                <span class="font-serif text-base text-muted italic">{{
                  String(i + 1).padStart(2, '0')
                }}</span>
                <span
                  class="font-display text-lg leading-tight font-extrabold tracking-wide text-fg"
                  >{{ s.id }}</span
                >
              </div>
              <p class="mt-1 text-sm text-muted">{{ t(gearflowStateKey(s.id)) }}</p>
            </div>
          </li>
        </ol>
        <p class="mt-5 border-t border-dashed border-hot pt-4 text-sm text-fg">
          {{ t(K.cancelNote) }}
        </p>
      </div>

      <!-- Desde 752 px: solo la colisión de fechas -->
      <div class="hidden min-[752px]:block">
        <p class="m-0 font-display text-sm font-extrabold tracking-wide text-fg">
          {{ t(K.gridTitle) }}
        </p>
        <div
          class="mt-4 grid grid-cols-[max-content_repeat(12,minmax(0,1fr))] gap-y-2"
          aria-hidden="true"
        >
          <template v-for="m in GEARFLOW_MONTHS" :key="m.key">
            <span
              v-if="m.key === 'nov'"
              class="col-start-2 border-b border-line pb-1 text-sm font-semibold text-muted"
              :style="{ gridColumnEnd: `span ${m.span}` }"
            >
              {{ t(K.monthNov) }}
            </span>
            <span
              v-else
              class="border-b border-line pb-1 text-sm font-semibold text-muted"
              :style="{ gridColumnEnd: `span ${m.span}` }"
            >
              {{ t(K.monthDec) }}
            </span>
          </template>
          <span />
          <span v-for="d in GEARFLOW_DAYS" :key="d" class="text-center text-sm text-muted">{{
            d
          }}</span>
          <template v-for="row in GEARFLOW_ROWS" :key="row.id">
            <span class="col-start-1 self-center pr-3 font-display text-sm font-extrabold text-fg">
              {{ row.id === 'held' ? t(K.held) : row.label }}
            </span>
            <span
              v-for="s in row.segments"
              :key="s.kind"
              class="box-border flex h-9 items-center justify-center rounded-sm text-sm font-semibold"
              :class="SEGMENT_CLASS[s.kind]"
              :style="place(s)"
            >
              {{ s.label }}
            </span>
          </template>
        </div>
        <ul
          class="mt-4 flex list-none flex-wrap gap-x-5 gap-y-2 p-0 text-sm text-fg"
          aria-hidden="true"
        >
          <li v-for="l in legend" :key="l.kind" class="flex items-center gap-2">
            <span class="box-border size-4 rounded-sm" :class="SEGMENT_CLASS[l.kind]" />
            {{ t(l.key) }}
          </li>
        </ul>
      </div>
    </div>
    <span :id="`${uid}-desc`" class="sr-only">{{ t(K.desc) }}</span>

    <figcaption class="mt-4 text-sm text-muted">
      <!-- Por qué: la aclaración va una sola vez; las dos prosas son la misma figura en dos anchos -->
      <span class="mb-1 block font-semibold text-fg">{{ t(K.apiNote) }}</span>
      <span class="min-[752px]:hidden">{{ t(K.lifecycleProse) }}</span>
      <span class="hidden min-[752px]:inline">{{ t(K.gridProse) }}</span>
    </figcaption>
  </figure>
</template>
