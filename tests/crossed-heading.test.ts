import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { describe, expect, it } from 'vitest'
import CrossedHeading from '../app/components/CrossedHeading.vue'
import { CROSSABLE_LETTERS, splitCrossed, splitCrossedWord } from '../app/utils/crossedHeading'
import { crossedHeadlines, headlineCrossIndex } from '../app/utils/crossedHeadlines'
import { projects } from '../app/data/projects'
import en from '../i18n/locales/en.json'
import es from '../i18n/locales/es.json'

describe('splitCrossed', () => {
  it('splits by letter and keeps all the text', () => {
    const parts = splitCrossed('PROJECTS', 2)
    expect(parts.before + parts.crossed + parts.after).toBe('PROJECTS')
  })

  it('crosses a listed letter', () => {
    expect(splitCrossed('PROJECTS', 2)).toEqual({ before: 'PR', crossed: 'O', after: 'JECTS' })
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

describe('splitCrossedWord', () => {
  it('isolates the word around the crossed letter at the end, start, or middle', () => {
    expect(splitCrossedWord('ENFOQUE DE INGENIERÍA', 13)).toEqual({
      lead: 'ENFOQUE DE ',
      wordBefore: 'IN',
      crossed: 'G',
      wordAfter: 'ENIERÍA',
      tail: '',
    })
    expect(splitCrossedWord('ENGINEERING FOCUS', 2)).toEqual({
      lead: '',
      wordBefore: 'EN',
      crossed: 'G',
      wordAfter: 'INEERING',
      tail: ' FOCUS',
    })
    expect(splitCrossedWord('ONE MAN THREE', 4)).toEqual({
      lead: 'ONE ',
      wordBefore: '',
      crossed: 'M',
      wordAfter: 'AN',
      tail: ' THREE',
    })
    expect(splitCrossedWord('PROJECTS', 2)).toEqual({
      lead: '',
      wordBefore: 'PR',
      crossed: 'O',
      wordAfter: 'JECTS',
      tail: '',
    })
  })

  it('keeps full text in lead when not crossing', () => {
    expect(splitCrossedWord('ABC DEF', -1)).toEqual({
      lead: 'ABC DEF',
      wordBefore: '',
      crossed: '',
      wordAfter: '',
      tail: '',
    })
  })
})

describe('CrossedHeading', () => {
  const render = (props: Record<string, unknown>) =>
    renderToString(createSSRApp(CrossedHeading, props))

  it('exposes the full text as accessible name and wraps the crossed word in whitespace-nowrap', async () => {
    const html = await render({ text: 'Compass', crossIndex: 2, level: 'h1' })
    expect(html).toContain('<h1')
    expect(html).toContain('<span class="sr-only">Compass</span>')
    expect(html).toMatch(/<span aria-hidden="true"><span class="whitespace-nowrap">Co<span[^>]*>m<\/span>pass<\/span><\/span>/)
  })

  it('wraps only the word containing the crossed letter in multi-word headings', async () => {
    const esHtml = await render({
      text: es.focus.title,
      crossIndex: headlineCrossIndex('focus.title', es.focus.title),
      level: 'h2',
    })
    expect(esHtml).toContain(`<span class="sr-only">${es.focus.title}</span>`)
    expect(esHtml).toMatch(
      /<span aria-hidden="true">ENFOQUE DE <span class="whitespace-nowrap">IN<span[^>]*>G<\/span>ENIERÍA<\/span><\/span>/,
    )

    const enHtml = await render({
      text: en.focus.title,
      crossIndex: headlineCrossIndex('focus.title', en.focus.title),
      level: 'h2',
    })
    expect(enHtml).toContain(`<span class="sr-only">${en.focus.title}</span>`)
    expect(enHtml).toMatch(
      /<span aria-hidden="true"><span class="whitespace-nowrap">EN<span[^>]*>G<\/span>INEERING<\/span> FOCUS<\/span>/,
    )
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
    expect(allowed).toEqual(['O', 'C', 'G', 'Q', 'A', 'S', 'M', 'W', 'P', 'N'])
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

  it('crosses O in gearflow-api', () => {
    const gear = projects.find((p) => p.slug === 'gearflow-api')!
    expect(splitCrossed(gear.title, gear.crossedIndex).crossed.toUpperCase()).toBe('O')
  })

  it('paints the crossed letter uppercase, also in lowercase titles', async () => {
    const html = await renderToString(createSSRApp(CrossedHeading, { text: 'gearflow-api', crossIndex: 6 }))
    const crossedSpan = /<span class="([^"]*)"[^>]*>o<\/span>/.exec(html)
    expect(crossedSpan?.[1]?.split(' ')).toContain('uppercase')
    expect(html).not.toContain('normal-case')
  })

  it('crosses the P in EXPERIENCE and EXPERIENCIA (PF-D124)', () => {
    for (const messages of [en, es]) {
      const text = messages.experience.title
      expect(splitCrossed(text, headlineCrossIndex('experience.title', text)).crossed).toBe('P')
    }
  })

  it('never crosses the first letter of a headline or project (PF-D124)', () => {
    for (const messages of [en, es]) {
      for (const { key } of crossedHeadlines) {
        const text = pick(messages, key)
        expect(headlineCrossIndex(key, text), `${key}: ${text}`).toBeGreaterThan(0)
      }
    }
    for (const project of projects) {
      expect(project.crossedIndex, project.slug).toBeGreaterThan(0)
    }
  })

  it('no two projects in the list share a crossed letter (PF-D124)', () => {
    const letters = projects.map((p) => Array.from(p.title)[p.crossedIndex]!.toUpperCase())
    expect(new Set(letters).size).toBe(letters.length)
  })

  it('crosses the N in Compendium', () => {
    const c = projects.find((p) => p.slug === 'compendium')!
    expect(splitCrossed(c.title, c.crossedIndex).crossed.toUpperCase()).toBe('N')
  })

  it('repeats no crossed letter in more than two headlines (PF-D124)', () => {
    const letters = [
      ...crossedHeadlines.map((h) => h.letter),
      ...projects.map((p) => Array.from(p.title)[p.crossedIndex]!.toUpperCase()),
    ]
    const counts = new Map<string, number>()
    for (const l of letters) counts.set(l, (counts.get(l) ?? 0) + 1)
    for (const [letter, n] of counts) expect(n, letter).toBeLessThanOrEqual(2)
  })
})
