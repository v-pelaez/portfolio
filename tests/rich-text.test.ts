import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { parseInline, parseRichText, stripMarks } from '../app/utils/richText'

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

describe('parseInline: énfasis y enlaces internos (PF-D154)', () => {
  it('reconoce **negrita**, *cursiva* y [texto](/ruta)', () => {
    expect(parseInline('a **b** c *d* e [f](/projects/x) g')).toEqual([
      { type: 'text', value: 'a ' },
      { type: 'strong', value: 'b' },
      { type: 'text', value: ' c ' },
      { type: 'em', value: 'd' },
      { type: 'text', value: ' e ' },
      { type: 'link', text: 'f', href: '/projects/x', internal: true },
      { type: 'text', value: ' g' },
    ])
  })

  it('el código tiene prioridad sobre las marcas', () => {
    expect(parseInline('`**a**` y `*b*` y **c**')).toEqual([
      { type: 'code', value: '**a**' },
      { type: 'text', value: ' y ' },
      { type: 'code', value: '*b*' },
      { type: 'text', value: ' y ' },
      { type: 'strong', value: 'c' },
    ])
  })

  it('un ** sin cerrar queda literal', () => {
    expect(parseInline('a **b c')).toEqual([{ type: 'text', value: 'a **b c' }])
  })

  it('no crea enlace con javascript:, data:, //host ni /\\host', () => {
    for (const t of ['[x](javascript:alert(1))', '[x](data:text/html,a)', '[x](//evil.io)', '[x](/\\evil.io)', '[x](/\\/evil.io)']) {
      expect(parseInline(t).every((n) => n.type === 'text')).toBe(true)
    }
  })

  it('un enlace externo no es interno', () => {
    expect(parseInline('[a](https://a.io)')).toEqual([{ type: 'link', text: 'a', href: 'https://a.io' }])
  })
})

describe('stripMarks', () => {
  it('quita las marcas y deja el texto', () => {
    expect(stripMarks('a **b** *c* [d](/x) `**e**`')).toBe('a b c d **e**')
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

describe('RichText (énfasis y enlaces internos)', () => {
  it('pinta strong, em y NuxtLink con la ruta localizada y sin target', async () => {
    const { default: RichText } = await import('../app/components/RichText.vue')
    const app = createSSRApp(RichText, { text: '**a** *b* [c](/projects/x)', localePath: (p: string) => `/es${p}` })
    app.component('NuxtLink', {
      props: ['to'],
      setup: (p: { to: string }, { slots }: { slots: { default?: () => unknown } }) => () =>
        h('a', { href: p.to }, slots.default?.() as never),
    })
    const html = await renderToString(app)
    expect(html).toMatch(/<strong[^>]*>a<\/strong>/)
    expect(html).toMatch(/<em[^>]*>b<\/em>/)
    expect(html).toMatch(/<a href="\/es\/projects\/x"[^>]*>c<\/a>/)
    expect(html).not.toContain('target=')
    expect(html).not.toContain('<svg')
  })
})
