import { describe, expect, it } from 'vitest'
import { projects } from '../app/data/projects'
import type { PortfolioProject } from '../app/types/portfolio'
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
  it('has unique slugs, 3 or 4 decisions and at least 1 challenge per project', () => {
    expect(new Set(projects.map((p) => p.slug)).size).toBe(projects.length)
    for (const p of projects) {
      expect(p.decisions.length).toBeGreaterThanOrEqual(3)
      expect(p.decisions.length).toBeLessThanOrEqual(4)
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

  it('takeaways: the four projects have both locales, no AI and no TODO', () => {
    expect(projects).toHaveLength(4)
    for (const p of projects) {
      expect(p.takeaways).toBeDefined()
      for (const l of ['en', 'es'] as const) {
        const text = p.takeaways![l]
        expect(text.trim()).not.toBe('')
        expect(text).not.toMatch(/TODO:|\bAI\b|\bIA\b|inteligencia artificial|artificial intelligence/i)
      }
    }
  })

  it('takeaways is an optional field of the type', () => {
    const { takeaways: _omit, ...rest } = projects[0]!
    const without: PortfolioProject = rest
    expect(without.takeaways).toBeUndefined()
  })

  it('gearflow-api links its live demo and API docs', () => {
    const p = getProject('gearflow-api')
    expect(p?.deployment).toBe('DEMO')
    expect(p?.links.live).toBe('https://gearflow.vpelaez.com/demo')
    expect(p?.links.apiDocs).toBe('https://gearflow.vpelaez.com/api/docs')
  })
  it('hnospelaez shows the short title but keeps the full name in the alt', () => {
    const p = getProject('hnospelaez')
    expect(p?.title).toBe('Hnos. Peláez')
    expect(p?.media.alt.en).toContain('Hermanos Peláez')
    expect(p?.media.alt.es).toContain('Hermanos Peláez')
  })
})

describe('card summaries', () => {
  const paragraphs = (text: string) => text.split(/\n\s*\n/).filter((p) => p.trim().length > 0)

  for (const slug of ['compendium', 'gearflow-api', 'oasis-climb-ui', 'hnospelaez']) {
    for (const lang of ['en', 'es'] as const) {
      it(`${slug} summary has at least two paragraphs in ${lang}`, () => {
        const project = getProject(slug)
        expect(project, slug).toBeDefined()
        expect(paragraphs(project!.summary[lang]).length).toBeGreaterThanOrEqual(2)
      })
    }
  }

  it('does not state a number of users in the Compendium summary', () => {
    const summary = getProject('compendium')!.summary
    expect(summary.en).not.toContain('12')
    expect(summary.es).not.toContain('12')
    expect(summary.en).toContain('multiple users')
    expect(summary.es).toContain('varios usuarios')
  })
})
