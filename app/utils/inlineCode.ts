export interface InlineSegment {
  readonly type: 'text' | 'code'
  readonly value: string
}

/**
 * Parte un texto en segmentos de texto y de código en línea (`así`).
 * Por qué: los textos de proyecto marcan el código con backticks y se pintan sin v-html.
 * Un backtick sin cerrar, o un par vacío (``), se conserva como texto literal.
 */
export function splitInlineCode(text: string): InlineSegment[] {
  const segments: InlineSegment[] = []
  let buffer = ''
  let i = 0
  while (i < text.length) {
    if (text[i] === '`') {
      const end = text.indexOf('`', i + 1)
      if (end > i + 1) {
        if (buffer) segments.push({ type: 'text', value: buffer })
        buffer = ''
        segments.push({ type: 'code', value: text.slice(i + 1, end) })
        i = end + 1
        continue
      }
    }
    buffer += text[i]
    i += 1
  }
  if (buffer) segments.push({ type: 'text', value: buffer })
  return segments
}
