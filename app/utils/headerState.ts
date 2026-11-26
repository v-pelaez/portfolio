export const SCROLL_THRESHOLD = 8

export interface HeaderStateInput {
  y: number
  lastY: number
  menuOpen: boolean
  focusInside: boolean
}

export interface HeaderState {
  hidden: boolean
  solid: boolean
}

// Función pura: decide si la cabecera se oculta y si lleva fondo sólido.
// Por qué pura: se prueba en node sin DOM ni scroll real.
export function headerState({ y, lastY, menuOpen, focusInside }: HeaderStateInput): HeaderState {
  // Arriba del todo: visible y transparente
  if (y <= 0) return { hidden: false, solid: false }
  // Con cualquier otro scroll el fondo es sólido (si no, el texto se mezclaría con el contenido)
  const delta = y - lastY
  const goingDown = delta > SCROLL_THRESHOLD
  // Bajando se oculta, salvo con el menú abierto o el foco dentro (teclado)
  const hidden = goingDown && !menuOpen && !focusInside
  return { hidden, solid: true }
}
