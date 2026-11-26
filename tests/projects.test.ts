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
