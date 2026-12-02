import { splitInlineCode } from './inlineCode'

// Clave de provide/inject con la función localePath (la provee app.vue)
export const LOCALE_PATH_KEY = 'richLocalePath'

export type RichNode =
  | { readonly type: 'text'; readonly value: string }
  | { readonly type: 'code'; readonly value: string }
  | { readonly type: 'strong'; readonly value: string }
  | { readonly type: 'em'; readonly value: string }
  // `internal`: ruta del propio sitio (empieza por `/`); se pinta con NuxtLink y sin pestaña nueva
  | { readonly type: 'link'; readonly text: string; readonly href: string; readonly internal?: boolean }

export type RichBlock =
  | { readonly type: 'paragraph'; readonly inline: RichNode[] }
  | { readonly type: 'list'; readonly items: RichNode[][] }

// Solo http(s) o una ruta interna que empieza por una sola `/` (no `//host` ni `/\host`, porque el navegador
// trata `\` como `/` y saldría del sitio): cualquier otro esquema (javascript:, data:...) no casa y queda literal
const LINK = /\[([^\]\n]+)\]\((https?:\/\/[^\s)]+|\/(?![/\\])[^\s)]*)\)/g
// `**negrita**` y `*cursiva*`; si no cierran, no casan y los asteriscos quedan literales
const STRONG = /\*\*([^*\n]+?)\*\*/g
const EM = /(?<![*\w])\*([^*\s](?:[^*\n]*[^*\s])?)\*(?![*\w])/g

function splitMarks(text: string, re: RegExp, type: 'strong' | 'em', rest: (t: string) => RichNode[]): RichNode[] {
  const out: RichNode[] = []
  let last = 0
  for (const m of text.matchAll(re)) {
    const start = m.index ?? 0
    if (start > last) out.push(...rest(text.slice(last, start)))
    out.push({ type, value: m[1] ?? '' })
    last = start + m[0].length
  }
  if (last < text.length) out.push(...rest(text.slice(last)))
  return out
}

const plain = (t: string): RichNode[] => [{ type: 'text', value: t }]
const splitEm = (t: string) => splitMarks(t, EM, 'em', plain)
const splitEmphasis = (t: string) => splitMarks(t, STRONG, 'strong', splitEm)

function splitLinks(text: string): RichNode[] {
  const out: RichNode[] = []
  let last = 0
  for (const m of text.matchAll(LINK)) {
    const start = m.index ?? 0
    if (start > last) out.push(...splitEmphasis(text.slice(last, start)))
    const href = m[2] ?? ''
    out.push(href.startsWith('/') ? { type: 'link', text: m[1] ?? '', href, internal: true } : { type: 'link', text: m[1] ?? '', href })
    last = start + m[0].length
  }
  if (last < text.length) out.push(...splitEmphasis(text.slice(last)))
  return out
}

/**
 * Texto en línea: código entre backticks (tiene prioridad, así un `[a](b)` o un `**a**` dentro de código
 * sigue siendo código); en el resto, enlaces `[texto](https://…)` o `[texto](/ruta)`, `**negrita**` y `*cursiva*`.
 */
export function parseInline(text: string): RichNode[] {
  return splitInlineCode(text).flatMap((s): RichNode[] => (s.type === 'code' ? [s] : splitLinks(s.value)))
}

/** Texto sin marcas (para meta descripciones y similares): `**a**` pasa a `a`, `[t](/r)` a `t`. */
export function stripMarks(text: string): string {
  return parseInline(text)
    .map((n) => (n.type === 'link' ? n.text : n.value))
    .join('')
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
