import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { parseInline, parseRichText } from '../app/utils/richText'

describe('parseRichText', () => {
  it('separa párrafos con una línea en blanco', () => {
    const blocks = parseRichText('uno\n\ndos\n\n\ntres')
    expect(blocks.map((b) => b.type)).toEqual(['paragraph', 'paragraph', 'paragraph'])
  })

  it('une las líneas simples de un párrafo', () => {
    expect(parseRichText('a\nb')).toEqual([{ type: 'paragraph', inline: [{ type: 'text', value: 'a b' }] }])
  })

  it('agrupa las líneas con guion en una lista', () => {
    expect(parseRichText('- a\n- b')).toEqual([
      {
        type: 'list',
        items: [[{ type: 'text', value: 'a' }], [{ type: 'text', value: 'b' }]],
      },
    ])
  })

  it('admite texto antes de la lista en el mismo bloque', () => {
    const blocks = parseRichText('Intro:\n- a\n- b')
    expect(blocks.map((b) => b.type)).toEqual(['paragraph', 'list'])
  })

  it('devuelve vacío para texto vacío', () => {
    expect(parseRichText('')).toEqual([])
  })
})

describe('parseInline', () => {
  it('reconoce enlaces http(s)', () => {
    expect(parseInline('ver [ADR](https://example.org/a) ya')).toEqual([
      { type: 'text', value: 'ver ' },
      { type: 'link', text: 'ADR', href: 'https://example.org/a' },
      { type: 'text', value: ' ya' },
    ])
  })

  it('deja como texto los esquemas no http(s)', () => {
    const nodes = parseInline('[x](javascript:alert(1))')
    expect(nodes.every((n) => n.type === 'text')).toBe(true)
  })

  it('combina código y enlaces; el código no se interpreta', () => {
    expect(parseInline('`[a](https://x.io)` y [b](http://y.io)')).toEqual([
      { type: 'code', value: '[a](https://x.io)' },
      { type: 'text', value: ' y ' },
      { type: 'link', text: 'b', href: 'http://y.io' },
    ])
  })

  it('combina todo en un texto con párrafos y listas', () => {
    const blocks = parseRichText('Usa `npm`.\n\n- [doc](https://a.io)\n- `x`')
    expect(blocks).toHaveLength(2)
    expect(blocks[1]).toMatchObject({ type: 'list' })
  })
})

async function render(props: { text: string; block?: boolean }) {
  const { default: RichText } = await import('../app/components/RichText.vue')
  return renderToString(createSSRApp(RichText, props))
}

describe('RichText (render)', () => {
  it('pinta párrafos, lista y enlace externo accesible sin <p> anidados', async () => {
    const html = await render({ block: true, text: 'Uno `c`.\n\nDos [ADR](https://a.io/x)\n\n- a\n- b' })
    expect(html.match(/<p[ >]/g)).toHaveLength(2)
    expect(html).not.toMatch(/<p[^>]*>(?:(?!<\/p>).)*<p[ >]/s)
    expect(html.match(/<li[ >]/g)).toHaveLength(2)
    expect(html).toContain('<ul')
    expect(html).toMatch(/<a href="https:\/\/a\.io\/x" target="_blank" rel="noopener noreferrer"[^>]*>ADR<svg/)
  })

  it('muestra escapado un <script>', async () => {
    const html = await render({ block: true, text: '<script>alert(1)</script>\n\n- <img src=x>' })
    expect(html).not.toContain('<script')
    expect(html).not.toContain('<img')
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;')
  })

  it('no usa v-html', () => {
    for (const f of ['RichText.vue', 'RichInline.vue']) {
      expect(readFileSync(new URL(`../app/components/${f}`, import.meta.url), 'utf8')).not.toContain('v-html')
    }
  })
})
