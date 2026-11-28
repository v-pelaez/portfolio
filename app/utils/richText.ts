import { splitInlineCode } from './inlineCode'

export type RichNode =
  | { readonly type: 'text'; readonly value: string }
  | { readonly type: 'code'; readonly value: string }
  | { readonly type: 'link'; readonly text: string; readonly href: string }

export type RichBlock =
  | { readonly type: 'paragraph'; readonly inline: RichNode[] }
  | { readonly type: 'list'; readonly items: RichNode[][] }

// Solo http(s): cualquier otro esquema (javascript:, data:...) no casa y queda como texto literal
const LINK = /\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g

function splitLinks(text: string): RichNode[] {
  const out: RichNode[] = []
  let last = 0
  for (const m of text.matchAll(LINK)) {
    const start = m.index ?? 0
    if (start > last) out.push({ type: 'text', value: text.slice(last, start) })
    out.push({ type: 'link', text: m[1] ?? '', href: m[2] ?? '' })
    last = start + m[0].length
  }
  if (last < text.length) out.push({ type: 'text', value: text.slice(last) })
  return out
}

/**
 * Texto en línea: código entre backticks (tiene prioridad, así un `[a](b)` dentro de código
 * sigue siendo código) y enlaces `[texto](https://…)` en el resto.
 */
export function parseInline(text: string): RichNode[] {
  return splitInlineCode(text).flatMap((s): RichNode[] => (s.type === 'code' ? [s] : splitLinks(s.value)))
}

const ITEM = /^-\s+(.*)$/

/**
 * Bloques: `\n\n` separa párrafos; las líneas consecutivas que empiezan por `- ` forman una lista.
 * Por qué no v-html ni Markdown completo: el parser solo devuelve datos y Vue escapa cada valor.
 */
export function parseRichText(text: string): RichBlock[] {
  const blocks: RichBlock[] = []
  for (const chunk of text.split(/\n{2,}/)) {
    let prose: string[] = []
    let items: RichNode[][] = []
    const flushProse = () => {
      if (prose.length) blocks.push({ type: 'paragraph', inline: parseInline(prose.join(' ')) })
      prose = []
    }
    const flushItems = () => {
      if (items.length) blocks.push({ type: 'list', items })
      items = []
    }
    for (const raw of chunk.split('\n')) {
      const line = raw.trim()
      if (!line) continue
      const item = ITEM.exec(line)
      if (item) {
        flushProse()
        items.push(parseInline(item[1] ?? ''))
      } else {
        flushItems()
        prose.push(line)
      }
    }
    flushProse()
    flushItems()
  }
  return blocks
}
