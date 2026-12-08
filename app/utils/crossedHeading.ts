export interface CrossedParts {
  before: string
  crossed: string
  after: string
}

export interface CrossedWordParts {
  lead: string
  wordBefore: string
  crossed: string
  wordAfter: string
  tail: string
}

// Letras que se ven bien cruzadas en mayúscula junto a Unbounded (PF-D39).
export const CROSSABLE_LETTERS = ['O', 'C', 'G', 'Q', 'A', 'S', 'M', 'W', 'P', 'N'] as const

export function isCrossableLetter(char: string): boolean {
  return (CROSSABLE_LETTERS as readonly string[]).includes(char.toUpperCase())
}

// Posición de la primera `letter` (sin distinguir mayúsculas) o -1 si no está (= sin cruce).
export function crossIndexOf(text: string, letter: string): number {
  return Array.from(text.toUpperCase()).indexOf(letter.toUpperCase())
}

// Divide el texto en tres tramos para pintar solo una letra en cursiva cruzada.
// Un índice fuera de rango o negativo devuelve el texto entero sin cruzar (nunca se pierde contenido).
// Una letra fuera de CROSSABLE_LETTERS lanza un error en desarrollo y en tests; en producción
// (build estático) se degrada a "sin cruce" para no romper el sitio publicado.
export function splitCrossed(text: string, crossIndex: number): CrossedParts {
  const none = { before: text, crossed: '', after: '' }
  if (!Number.isInteger(crossIndex) || crossIndex < 0) return none

  // Array.from respeta pares sustitutos (emoji) y no parte caracteres a la mitad
  const chars = Array.from(text)
  if (crossIndex >= chars.length) return none

  const crossed = chars[crossIndex] ?? ''
  if (!isCrossableLetter(crossed)) {
    if (import.meta.env.PROD) return none
    throw new Error(
      `splitCrossed: "${crossed}" (index ${crossIndex} of "${text}") is not crossable. Allowed: ${CROSSABLE_LETTERS.join(' ')}`,
    )
  }
  return {
    before: chars.slice(0, crossIndex).join(''),
    crossed,
    after: chars.slice(crossIndex + 1).join(''),
  }
}

// Separa la palabra que contiene la letra cruzada (desde el último espacio de `before` hasta el
// primer espacio de `after`) para envolverla en `whitespace-nowrap` y no partirla en móvil.
export function splitCrossedWord(text: string, crossIndex: number): CrossedWordParts {
  const { before, crossed, after } = splitCrossed(text, crossIndex)
  if (!crossed) return { lead: before, wordBefore: '', crossed: '', wordAfter: '', tail: '' }

  const prevSpace = before.lastIndexOf(' ')
  const lead = prevSpace === -1 ? '' : before.slice(0, prevSpace + 1)
  const wordBefore = prevSpace === -1 ? before : before.slice(prevSpace + 1)

  const nextSpace = after.indexOf(' ')
  const wordAfter = nextSpace === -1 ? after : after.slice(0, nextSpace)
  const tail = nextSpace === -1 ? '' : after.slice(nextSpace)

  return { lead, wordBefore, crossed, wordAfter, tail }
}
