export type CrossMode = 'letter' | 'word'

export interface CrossedParts {
  before: string
  crossed: string
  after: string
}

// Divide el texto en tres tramos para pintar solo uno en cursiva cruzada.
// Si el índice no existe se devuelve el texto entero sin cruzar (nunca se pierde contenido).
export function splitCrossed(text: string, crossIndex: number, mode: CrossMode = 'letter'): CrossedParts {
  if (!Number.isInteger(crossIndex) || crossIndex < 0) return { before: text, crossed: '', after: '' }

  if (mode === 'letter') {
    // Array.from respeta pares sustitutos (emoji) y no parte caracteres a la mitad
    const chars = Array.from(text)
    if (crossIndex >= chars.length) return { before: text, crossed: '', after: '' }
    return {
      before: chars.slice(0, crossIndex).join(''),
      crossed: chars[crossIndex] ?? '',
      after: chars.slice(crossIndex + 1).join(''),
    }
  }

  // Por palabras: se conservan los espacios originales para que before + crossed + after === text
  const tokens = text.split(/(\s+)/)
  let wordCount = -1
  let at = -1
  tokens.forEach((token, i) => {
    if (token !== '' && !/^\s+$/.test(token)) {
      wordCount++
      if (wordCount === crossIndex) at = i
    }
  })
  if (at === -1) return { before: text, crossed: '', after: '' }
  return {
    before: tokens.slice(0, at).join(''),
    crossed: tokens[at] ?? '',
    after: tokens.slice(at + 1).join(''),
  }
}
