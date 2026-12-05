import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

function keyPaths(value: unknown, prefix = ''): string[] {
  if (Array.isArray(value)) return [prefix]
  if (value !== null && typeof value === 'object') {
    return Object.entries(value).flatMap(([k, v]) => keyPaths(v, prefix ? `${prefix}.${k}` : k))
  }
  return [prefix]
}

const load = (name: string): unknown =>
  JSON.parse(readFileSync(new URL(`../i18n/locales/${name}.json`, import.meta.url), 'utf8'))

describe('locales', () => {
  it('EN and ES have identical key sets', () => {
    expect(keyPaths(load('es')).sort()).toEqual(keyPaths(load('en')).sort())
  })

  it('both locales have the about.experience labels (PF-96)', () => {
    for (const name of ['en', 'es']) {
      expect(keyPaths(load(name)).filter((k) => k.startsWith('about.experience.')).length).toBeGreaterThan(0)
    }
  })

  it('both locales have nav.experience (PF-197)', () => {
    for (const name of ['en', 'es']) {
      const l = load(name) as { nav: Record<string, string> }
      expect(l.nav.experience).toBeTruthy()
    }
  })

  it('the full-stack positioning has no "frontend" in hero.kicker, contact.leadQuestion, contact.leadAnswer or seo.*', () => {
    for (const name of ['en', 'es']) {
      const l = load(name) as {
        hero: { kicker: string }
        contact: { leadQuestion: string; leadAnswer: string }
        seo: Record<string, string>
      }
      const texts = [l.hero.kicker, l.contact.leadQuestion, l.contact.leadAnswer, ...Object.values(l.seo)]
      for (const t of texts) expect(t).not.toMatch(/frontend/i)
      expect(l.contact.leadQuestion).not.toContain('TODO:')
      expect(l.contact.leadAnswer).not.toContain('TODO:')
    }
  })
})
