import { describe, expect, it } from 'vitest'
import { projects } from '../app/data/projects'
import { getProject, localized, nextProject, projectIndex } from '../app/utils/projects'

describe('projectIndex', () => {
  it('pads to two digits from a zero-based position', () => {
    expect(projectIndex(0)).toBe('01')
    expect(projectIndex(3)).toBe('04')
    expect(projectIndex(9)).toBe('10')
  })
})

describe('getProject', () => {
  it('returns the project for a known slug', () => {
    expect(getProject('compendium')?.title).toBe('Compendium')
  })
  it('returns undefined for a missing slug', () => {
    expect(getProject('nope')).toBeUndefined()
  })
})

describe('nextProject', () => {
  it('returns the following project', () => {
    expect(nextProject(projects[0]!.slug)?.slug).toBe(projects[1]!.slug)
  })
  it('wraps around from the last to the first', () => {
    expect(nextProject(projects[projects.length - 1]!.slug)?.slug).toBe(projects[0]!.slug)
  })
  it('returns undefined for a missing slug', () => {
    expect(nextProject('nope')).toBeUndefined()
  })
})

describe('localized', () => {
  it('picks the requested locale', () => {
    const text = { en: 'Hello', es: 'Hola' }
    expect(localized(text, 'en')).toBe('Hello')
    expect(localized(text, 'es')).toBe('Hola')
  })
})

describe('catalog', () => {
  it('has unique slugs, 3 decisions and at least 1 challenge per project', () => {
    expect(new Set(projects.map((p) => p.slug)).size).toBe(projects.length)
    for (const p of projects) {
      expect(p.decisions).toHaveLength(3)
      expect(p.challenges.length).toBeGreaterThanOrEqual(1)
    }
  })
  it('every project has at least one limitation with non-empty EN and ES, and none is left in challenges', () => {
    const stale = /^(Limits|What did not improve|Límites|Lo que no mejoró)/
    for (const p of projects) {
      expect(p.limitations.length).toBeGreaterThanOrEqual(1)
      for (const l of p.limitations) {
        expect(l.en.trim()).not.toBe('')
        expect(l.es.trim()).not.toBe('')
      }
      for (const c of p.challenges) {
        expect(c.en).not.toMatch(stale)
        expect(c.es).not.toMatch(stale)
      }
    }
  })

  it('gearflow-api has no swagger link', () => {
    expect(getProject('gearflow-api')?.links.swagger).toBeUndefined()
  })
  it('hnospelaez shows the short title but keeps the full name in the alt', () => {
    const p = getProject('hnospelaez')
    expect(p?.title).toBe('Hnos. Peláez')
    expect(p?.media.alt.en).toContain('Hermanos Peláez')
    expect(p?.media.alt.es).toContain('Hermanos Peláez')
  })
})

describe('rewritten case studies word limits', () => {
  const words = (s: string) => s.trim().split(/\s+/).length
  // Solo los proyectos ya reescritos desde su entrevista; se añaden más al reescribirlos
  const rewritten = projects.filter((p) => ['compendium', 'gearflow-api', 'hnospelaez', 'oasis-climb-ui'].includes(p.slug))

  it('keeps summary <= 40, decisions <= 60 and challenges <= 80 words, in EN and ES', () => {
    for (const p of rewritten) {
      for (const lang of ['en', 'es'] as const) {
        expect(words(p.summary[lang])).toBeLessThanOrEqual(40)
        for (const d of p.decisions) expect(words(d.description[lang])).toBeLessThanOrEqual(60)
        for (const c of p.challenges) expect(words(c[lang])).toBeLessThanOrEqual(80)
      }
    }
  })
})
