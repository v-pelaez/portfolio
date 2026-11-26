import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { describe, expect, it } from 'vitest'
import CrossedHeading from '../app/components/CrossedHeading.vue'
import { CROSSABLE_LETTERS, splitCrossed } from '../app/utils/crossedHeading'
import { crossedHeadlines, headlineCrossIndex } from '../app/utils/crossedHeadlines'
import { projects } from '../app/data/projects'
import en from '../i18n/locales/en.json'
import es from '../i18n/locales/es.json'

describe('splitCrossed', () => {
  it('splits by letter and keeps all the text', () => {
    const parts = splitCrossed('SELECTED WORK', 10)
    expect(parts.before + parts.crossed + parts.after).toBe('SELECTED WORK')
  })

  it('crosses a listed letter', () => {
    expect(splitCrossed('SELECTED WORK', 10)).toEqual({ before: 'SELECTED W', crossed: 'O', after: 'RK' })
  })

  it('does not cross anything when the index is out of range', () => {
    expect(splitCrossed('ABC', 9)).toEqual({ before: 'ABC', crossed: '', after: '' })
    expect(splitCrossed('ABC', -1)).toEqual({ before: 'ABC', crossed: '', after: '' })
  })

  it('throws for a letter outside the list', () => {
    expect(() => splitCrossed('DEVELOPER', 3)).toThrow(/not crossable/)
    expect(() => splitCrossed('404', 1)).toThrow()
  })
})

describe('CrossedHeading', () => {
  const render = (props: Record<string, unknown>) =>
    renderToString(createSSRApp(CrossedHeading, props))

  it('exposes the full text as accessible name and hides the visual pieces', async () => {
    const html = await render({ text: 'Compass', crossIndex: 2, level: 'h1' })
    expect(html).toContain('<h1')
    expect(html).toContain('<span class="sr-only">Compass</span>')
    expect(html).toMatch(/<span aria-hidden="true">Co<span[^>]*>m<\/span>pass<\/span>/)
  })

  it('renders a span when asked', async () => {
    const html = await render({ text: 'Work', crossIndex: 1, level: 'span' })
    expect(html.startsWith('<span')).toBe(true)
  })
})

describe('crossed letter rule (PF-D39)', () => {
  const allowed = [...CROSSABLE_LETTERS] as string[]
  const pick = (obj: unknown, key: string) =>
    key.split('.').reduce<unknown>((o, k) => (o as Record<string, unknown>)[k], obj) as string

  it('keeps the allowed list as agreed', () => {
    expect(allowed).toEqual(['O', 'C', 'G', 'Q', 'A', 'S', 'M', 'W', 'P'])
  })

  for (const [name, messages] of [['en', en], ['es', es]] as const) {
    for (const { key } of crossedHeadlines) {
      it(`${name} ${key} crosses exactly one allowed letter`, () => {
        const text = pick(messages, key)
        const parts = splitCrossed(text, headlineCrossIndex(key, text))
        expect(Array.from(parts.crossed)).toHaveLength(1)
        expect(allowed).toContain(parts.crossed.toUpperCase())
      })
    }
  }

  for (const project of projects) {
    it(`project ${project.slug} crosses exactly one allowed letter`, () => {
      const parts = splitCrossed(project.title, project.crossedIndex)
      expect(Array.from(parts.crossed)).toHaveLength(1)
      expect(allowed).toContain(parts.crossed.toUpperCase())
    })
  }

  it('crosses O in Selected work and in gearflow-api', () => {
    expect(splitCrossed(en.work.title, headlineCrossIndex('work.title', en.work.title)).crossed).toBe('O')
    const gear = projects.find((p) => p.slug === 'gearflow-api')!
    expect(splitCrossed(gear.title, gear.crossedIndex).crossed.toUpperCase()).toBe('O')
  })

  it('paints the crossed letter uppercase, also in lowercase titles', async () => {
    const html = await renderToString(createSSRApp(CrossedHeading, { text: 'gearflow-api', crossIndex: 6 }))
    const crossedSpan = /<span class="([^"]*)"[^>]*>o<\/span>/.exec(html)
    expect(crossedSpan?.[1]?.split(' ')).toContain('uppercase')
    expect(html).not.toContain('normal-case')
  })
})
