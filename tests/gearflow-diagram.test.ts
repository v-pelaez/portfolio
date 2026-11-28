import { readFileSync } from 'node:fs'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { describe, expect, it } from 'vitest'
import ProjectFigure from '../app/components/project/ProjectFigure.vue'
import { projects } from '../app/data/projects'
import {
  GEARFLOW_DAYS,
  GEARFLOW_I18N_KEYS,
  GEARFLOW_ROWS,
  GEARFLOW_STATES,
  gearflowStateKey,
  GEARFLOW_TRANSITIONS,
} from '../app/utils/gearflowDiagram'

const load = (name: string): unknown =>
  JSON.parse(readFileSync(new URL(`../i18n/locales/${name}.json`, import.meta.url), 'utf8'))

const lookup = (root: unknown, path: string): unknown =>
  path
    .split('.')
    .reduce<unknown>((acc, k) => (acc as Record<string, unknown> | undefined)?.[k], root)

describe('gearflow diagram data', () => {
  const ids = new Set<string>(GEARFLOW_STATES.map((s) => s.id))

  it('every transition references defined states', () => {
    for (const t of GEARFLOW_TRANSITIONS) {
      expect(ids.has(t.from)).toBe(true)
      expect(ids.has(t.to)).toBe(true)
    }
  })

  it('terminal states have no outgoing transitions', () => {
    const terminals = GEARFLOW_STATES.filter((s) => s.terminal).map((s) => s.id as string)
    for (const t of GEARFLOW_TRANSITIONS) expect(terminals).not.toContain(t.from)
  })

  it('exactly one transition is guarded by the exclusion constraint', () => {
    expect(GEARFLOW_TRANSITIONS.filter((t) => t.guarded)).toHaveLength(1)
  })

  it.each(['en', 'es'])('%s defines every diagram i18n key as a non-empty string', (lang) => {
    const locale = load(lang)
    const keys = [
      ...Object.values(GEARFLOW_I18N_KEYS),
      ...GEARFLOW_STATES.filter((s) => s.id !== 'CANCELLED').map((s) => gearflowStateKey(s.id)),
    ]
    for (const key of keys) {
      const v = lookup(locale, key)
      expect(typeof v === 'string' && v.length > 0, `${lang}:${key}`).toBe(true)
    }
  })

  it('has no SQL in the locale strings', () => {
    for (const lang of ['en', 'es']) {
      expect(JSON.stringify(lookup(load(lang), 'diagram.gearflow')), lang).not.toMatch(
        /EXCLUDE|gist|SELECT/,
      )
    }
  })
})

describe('gearflow date collision example', () => {
  it('spans the 12 days from 27 Nov to 8 Dec', () => {
    expect(GEARFLOW_DAYS).toHaveLength(12)
    expect([GEARFLOW_DAYS[0], GEARFLOW_DAYS[11]]).toEqual([27, 8])
  })

  it('has one 200 and a 409 on the same dates (4-7 Dec), and every segment fits the window', () => {
    const [held, first, rest] = GEARFLOW_ROWS
    expect(held!.segments.map((s) => [s.from, s.to])).toEqual([
      [0, 3],
      [4, 4],
    ])
    expect(first!.segments[0]).toMatchObject({ from: 7, to: 10, kind: 'ok', label: '200' })
    expect(rest!.segments[0]).toMatchObject({ from: 7, to: 10, kind: 'conflict', label: '409' })
    for (const r of GEARFLOW_ROWS)
      for (const s of r.segments) {
        expect(s.from).toBeGreaterThanOrEqual(0)
        expect(s.to).toBeLessThan(GEARFLOW_DAYS.length)
      }
    expect(GEARFLOW_DAYS[7]).toBe(4)
    expect(GEARFLOW_DAYS[10]).toBe(7)
  })
})

describe('gearflow figures: diagram vs screenshot', () => {
  const gearflow = projects.find((p) => p.slug === 'gearflow-api')!
  const media = gearflow.media as Extract<typeof gearflow.media, { kind: 'diagram' }>
  const render = (props: Record<string, unknown>) =>
    renderToString(
      createSSRApp({ render: () => h(ProjectFigure, props, { default: () => h('i', 'content') }) }),
    )

  it.each(['en', 'es'])('%s has a visible label for each figure type', (lang) => {
    const pp = lookup(load(lang), 'projectPage') as Record<string, string>
    expect(pp.figureDiagram).toMatch(lang === 'en' ? /^Diagram · drawn for this page$/ : /^Diagrama · hecho para esta página$/)
    expect(pp.figureScreenshot).toMatch(lang === 'en' ? /^Screenshot · \/demo in the repo$/ : /^Captura · \/demo del repo$/)
  })

  it('draws the screenshot in a browser frame with its address, and the diagram without one', async () => {
    expect(media.screenshot?.address).toBe('localhost:3000/demo')
    const shot = await render({ label: 'Screenshot', address: media.screenshot?.address })
    expect(shot).toContain('data-testid="figure-label"')
    expect(shot).toContain('data-testid="browser-frame"')
    expect(shot).toContain('localhost:3000/demo')
    const diagram = await render({ label: 'Diagram' })
    expect(diagram).toContain('data-testid="figure-label"')
    expect(diagram).not.toContain('browser-frame')
  })

  it.each(['en', 'es'])('%s says the API has no screens only once', (lang) => {
    const phrase = lang === 'en' ? /no screens of its own/g : /no tiene pantallas propias/g
    const texts = [
      JSON.stringify(lookup(load(lang), 'diagram.gearflow')),
      JSON.stringify(lookup(load(lang), 'projectPage')),
      JSON.stringify(media.alt),
      JSON.stringify(media.screenshot),
    ].join(' ')
    expect(texts.match(phrase)).toHaveLength(1)
    const drawn = lang === 'en' ? /drawn for this page/gi : /hecho para esta página|dibujado para esta página/gi
    expect(texts.match(drawn)).toHaveLength(1)
  })

  it('alt text of the screenshot says it is a screenshot of /demo', () => {
    expect(media.screenshot?.alt.en).toMatch(/^Screenshot of the \/demo/)
    expect(media.screenshot?.alt.es).toMatch(/^Captura del playground \/demo/)
  })
})
