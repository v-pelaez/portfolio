import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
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
