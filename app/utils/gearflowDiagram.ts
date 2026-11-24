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

export const GEARFLOW_CONSTRAINT_LINES = [
  'EXCLUDE USING gist (',
  'equipment_unit_id WITH =,',
  'blocked_range WITH &&)',
] as const

export const GEARFLOW_I18N_KEYS = {
  title: 'diagram.gearflow.title',
  desc: 'diagram.gearflow.desc',
  guardTitle: 'diagram.gearflow.guardTitle',
  explanationTitle: 'diagram.gearflow.explanationTitle',
  explanation: 'diagram.gearflow.explanation',
} as const
