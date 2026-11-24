import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  GEARFLOW_I18N_KEYS,
  GEARFLOW_STATES,
  GEARFLOW_TRANSITIONS,
} from '../app/utils/gearflowDiagram'

const load = (name: string): unknown =>
  JSON.parse(readFileSync(new URL(`../i18n/locales/${name}.json`, import.meta.url), 'utf8'))

const lookup = (root: unknown, path: string): unknown =>
  path.split('.').reduce<unknown>((acc, k) => (acc as Record<string, unknown> | undefined)?.[k], root)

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
    for (const key of Object.values(GEARFLOW_I18N_KEYS)) {
      const v = lookup(locale, key)
      expect(typeof v === 'string' && v.length > 0, `${lang}:${key}`).toBe(true)
    }
  })
})
