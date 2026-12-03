// Datos del diagrama de gearflow-api. Fuente de verdad: RENTAL_TRANSITIONS y la migración
// no_overlapping_active_unit_bookings del repo gearflow-api (los estados del mockup, PENDING/PICKED_UP,
// eran provisionales y no coinciden con el dominio real).
// Vive fuera del .vue para poder probarlo en node sin montar componentes.

export const GEARFLOW_STATES = [
  { id: 'DRAFT', terminal: false },
  { id: 'CONFIRMED', terminal: false },
  { id: 'PREPARING', terminal: false },
  { id: 'DISPATCHED', terminal: false },
  { id: 'RETURNED', terminal: true },
  { id: 'CANCELLED', terminal: true },
] as const

export type GearflowStateId = (typeof GEARFLOW_STATES)[number]['id']

export interface GearflowTransition {
  from: GearflowStateId
  to: GearflowStateId
  // 'cancel' se dibuja punteado en --hot; 'flow' es el camino feliz
  kind: 'flow' | 'cancel'
  // Solo DRAFT -> CONFIRMED bloquea las fechas: ahí actúa la restricción EXCLUDE
  guarded: boolean
}

export const GEARFLOW_TRANSITIONS: readonly GearflowTransition[] = [
  { from: 'DRAFT', to: 'CONFIRMED', kind: 'flow', guarded: true },
  { from: 'CONFIRMED', to: 'PREPARING', kind: 'flow', guarded: false },
  { from: 'PREPARING', to: 'DISPATCHED', kind: 'flow', guarded: false },
  { from: 'DISPATCHED', to: 'RETURNED', kind: 'flow', guarded: false },
  { from: 'DRAFT', to: 'CANCELLED', kind: 'cancel', guarded: false },
  { from: 'CONFIRMED', to: 'CANCELLED', kind: 'cancel', guarded: false },
]

// Ejemplo del playground de gearflow-api: Sony FX6 #PG-01, ventana 27 nov - 8 dic 2026 (12 días).
// Índices de día base 0 sobre esa ventana; `from`..`to` son inclusivos.
export const GEARFLOW_DAYS = [27, 28, 29, 30, 1, 2, 3, 4, 5, 6, 7, 8] as const
// Los 4 primeros días son noviembre y los 8 siguientes diciembre
export const GEARFLOW_MONTHS = [
  { key: 'nov', span: 4 },
  { key: 'dec', span: 8 },
] as const

export interface GearflowSegment {
  from: number
  to: number
  // 'held' = reservado, 'buffer' = margen de preparación, 'ok' = 200, 'conflict' = 409
  kind: 'held' | 'buffer' | 'ok' | 'conflict'
  label?: string
}

export interface GearflowRow {
  id: 'held' | 'first' | 'rest'
  label: string
  segments: readonly GearflowSegment[]
}

export const GEARFLOW_ROWS: readonly GearflowRow[] = [
  {
    id: 'held',
    label: 'Held',
    segments: [
      { from: 0, to: 3, kind: 'held' },
      { from: 4, to: 4, kind: 'buffer' },
    ],
  },
  { id: 'first', label: '#1', segments: [{ from: 7, to: 10, kind: 'ok', label: '200' }] },
  { id: 'rest', label: '#2 – #5', segments: [{ from: 7, to: 10, kind: 'conflict', label: '409' }] },
]

const K = 'diagram.gearflow'

export const GEARFLOW_I18N_KEYS = {
  title: `${K}.title`,
  desc: `${K}.desc`,
  gridTitle: `${K}.gridTitle`,
  monthNov: `${K}.monthNov`,
  monthDec: `${K}.monthDec`,
  held: `${K}.held`,
  legendHeld: `${K}.legendHeld`,
  legendBuffer: `${K}.legendBuffer`,
  legendOk: `${K}.legendOk`,
  legendConflict: `${K}.legendConflict`,
  apiNote: `${K}.apiNote`,
  gridProse: `${K}.gridProse`,
  cancelNote: `${K}.cancelNote`,
  lifecycleProse: `${K}.lifecycleProse`,
} as const

// Descripción de cada estado del ciclo de vida (vista móvil)
export const gearflowStateKey = (id: GearflowStateId): string => `${K}.states.${id}`
