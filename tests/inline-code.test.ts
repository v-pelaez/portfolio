import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { splitInlineCode } from '../app/utils/inlineCode'

describe('splitInlineCode', () => {
  it('devuelve un solo segmento de texto sin backticks', () => {
    expect(splitInlineCode('plain text')).toEqual([{ type: 'text', value: 'plain text' }])
  })

  it('devuelve vacío para una cadena vacía', () => {
    expect(splitInlineCode('')).toEqual([])
  })

  it('separa código en medio del texto', () => {
    expect(splitInlineCode('use `x` here')).toEqual([
      { type: 'text', value: 'use ' },
      { type: 'code', value: 'x' },
      { type: 'text', value: ' here' },
    ])
  })

  it('admite código al inicio, al final y varios tramos', () => {
    expect(splitInlineCode('`a` and `b`')).toEqual([
      { type: 'code', value: 'a' },
      { type: 'text', value: ' and ' },
      { type: 'code', value: 'b' },
    ])
  })

  it('deja un backtick sin cerrar como texto literal', () => {
    expect(splitInlineCode('broken `code')).toEqual([{ type: 'text', value: 'broken `code' }])
  })

  it('cierra el primer par y deja literal el backtick sobrante', () => {
    expect(splitInlineCode('`a` and `b')).toEqual([
      { type: 'code', value: 'a' },
      { type: 'text', value: ' and `b' },
    ])
  })

  it('trata un par vacío como texto literal', () => {
    expect(splitInlineCode('a `` b')).toEqual([{ type: 'text', value: 'a `` b' }])
  })

  it('no interpreta HTML: lo devuelve como valor para que Vue lo escape', () => {
    expect(splitInlineCode('`<b>x</b>`')).toEqual([{ type: 'code', value: '<b>x</b>' }])
  })
})

describe('RichText', () => {
  it('no usa v-html en ningún componente ni página', () => {
    const files = ['../app/components/RichText.vue', '../app/pages/projects/[slug].vue', '../app/components/home/ProjectCard.vue']
    for (const file of files) {
      expect(readFileSync(new URL(file, import.meta.url), 'utf8')).not.toContain('v-html')
    }
  })
})
