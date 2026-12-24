import { describe, expect, it } from 'vitest'
import { education, experience } from '../app/data/experience'
import { projects } from '../app/data/projects'
import type { LocalizedText } from '../app/types/portfolio'
import en from '../i18n/locales/en.json'
import es from '../i18n/locales/es.json'

// Reglas de redacción de los textos. Si una falla, no se «arregla» el test: se corrige el texto.

const LOCALES = ['en', 'es'] as const

interface Field {
  readonly where: string
  readonly text: string
}

function projectFields(p: (typeof projects)[number]): Field[] {
  const out: Field[] = []
  const add = (where: string, t: LocalizedText) => {
    for (const l of LOCALES) out.push({ where: `${p.slug}.${where}.${l}`, text: t[l] })
  }
  add('role', p.role)
  add('summary', p.summary)
  add('context', p.context)
  p.decisions.forEach((d, i) => {
    add(`decisions[${i}].title`, d.title)
    add(`decisions[${i}].description`, d.description)
  })
  p.challenges.forEach((c, i) => add(`challenges[${i}]`, c))
  p.limitations.forEach((c, i) => add(`limitations[${i}]`, c))
  if (p.takeaways) add('takeaways', p.takeaways)
  return out
}

const projectTexts = projects.flatMap(projectFields)

const experienceTexts: Field[] = [
  ...experience.flatMap((o) =>
    o.roles.flatMap((r) =>
      [r.title, r.note, ...(r.points ?? [])].flatMap((t, i) =>
        t ? LOCALES.map((l) => ({ where: `${r.id}[${i}].${l}`, text: t[l] })) : [],
      ),
    ),
  ),
  ...education.flatMap((e) =>
    [e.title, e.note, ...(e.points ?? [])].flatMap((t, i) =>
      t ? LOCALES.map((l) => ({ where: `${e.id}[${i}].${l}`, text: t[l] })) : [],
    ),
  ),
]

const allTexts = [...projectTexts, ...experienceTexts]

function offenders(fields: readonly Field[], re: RegExp) {
  return fields.filter((f) => re.test(f.text)).map((f) => f.where)
}

describe('copy rules', () => {
  it('shows no internal codes, tool names or private jargon', () => {
    expect(offenders(allTexts, /\b(CMP|GFA|RFP|PF)-\d+/)).toEqual([])
    expect(offenders(allTexts, /Agora|Forgejo|Gemini/)).toEqual([])
    expect(offenders(allTexts, /\bGM\b|m[áa]ster|Dungeon Master/)).toEqual([])
    expect(offenders(allTexts, /\bTFG\b|final degree project/i)).toEqual([])
  })

  it('never calls a brand invented and never promises an unchanged look', () => {
    expect(offenders(allTexts, /inventad[ao]|invented|made[- ]up/i)).toEqual([])
    expect(
      offenders(
        allTexts,
        /mismo aspecto|sin cambiar su aspecto|same look|without changing its look|zero visual regressions/i,
      ),
    ).toEqual([])
  })

  it('mentions AI only as a technical decision of gearflow-api', () => {
    const ai =
      /\bAI\b|\bIA\b|artificial intelligence|inteligencia artificial|AI-assisted|asistid[ao]/i
    const hits = offenders(allTexts, ai)
    expect(hits.length).toBeGreaterThan(0)
    for (const where of hits) expect(where).toMatch(/^gearflow-api\.decisions\[\d\]\.description\./)
  })

  it('has no apologies or defensive formulas', () => {
    const apology =
      /desafortunadamente|lamentablemente|perd[oó]n|disculp|unfortunately|sadly|sorry|apolog|admittedly|to be fair/i
    expect(offenders(allTexts, apology)).toEqual([])
    expect(offenders(allTexts, /seg[úu]n mi observaci[óo]n|in my observation/i)).toEqual([])
  })

  it('keeps summary and role free of acronyms beyond SEO, MVP and API', () => {
    const allowed = new Set(['SEO', 'MVP', 'API'])
    const layer = projectTexts.filter((f) => /\.(summary|role)\./.test(f.where))
    const bad = layer
      .filter((f) => (f.text.match(/\b[A-Z]{2,}\b/g) ?? []).some((a) => !allowed.has(a)))
      .map((f) => f.where)
    expect(bad).toEqual([])
  })

  it('does not ship an unverified claim about Hnos. Peláez', () => {
    const p = projects.find((x) => x.slug === 'hnospelaez')!
    expect(offenders(projectFields(p), /gratis|gratuito|free hosting/i)).toEqual([])
    // Solo en mayúsculas: la marca CLIENT no debe salir en el texto, la palabra «cliente/client» sí puede
    expect(offenders(projectFields(p), /CLIENT/)).toEqual([])
    // The owner confirmed the CLIENT and OPEN_SOURCE badges (the licence file is another ticket)
    expect(p.badges).toEqual(['PRODUCTION', 'OPEN_SOURCE', 'CLIENT'])
  })

  it('allows Appian in the education entry and the secondary Focus line, never in project stacks or Focus columns', () => {
    expect(JSON.stringify(projects.map((p) => p.stack))).not.toMatch(/appian/i)
    expect(experienceTexts.some((f) => /Appian/.test(f.text))).toBe(true)
    for (const l of [en, es]) {
      expect(JSON.stringify(l.focus.columns)).not.toMatch(/appian/i)
      expect(l.focus.also).toMatch(/Appian/)
    }
  })
})
