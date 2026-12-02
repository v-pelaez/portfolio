import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { describe, expect, it } from 'vitest'
import ExperienceList from '../app/components/home/ExperienceList.vue'
import { education, experience, formatPartialDate } from '../app/data/experience'
import { projects } from '../app/data/projects'
import type { LocaleCode } from '../app/types/portfolio'
import en from '../i18n/locales/en.json'
import es from '../i18n/locales/es.json'

const LOCALES: readonly LocaleCode[] = ['en', 'es']

// Sin Nuxt: $t devuelve la clave; NuxtLink se sustituye por un <a>; localePath antepone el prefijo de ES
async function render(locale: LocaleCode) {
  const localePath = (p: string) => (locale === 'es' ? `/es${p}` : p)
  const app = createSSRApp(ExperienceList, { locale, localePath })
  app.config.globalProperties.$t = (k: string) => k
  app.component('NuxtLink', {
    props: ['to'],
    setup:
      (p: { to: string }, { slots }) =>
      () =>
        h('a', { href: p.to }, slots.default?.()),
  })
  return renderToString(app)
}

const roles = experience.flatMap((o) => o.roles)
const role = (id: string) => roles.find((r) => r.id === id)
const edu = (id: string) => education.find((e) => e.id === id)

describe('experience data', () => {
  it('keeps only the Stemdo internship in the roles', () => {
    expect(experience.map((o) => o.org)).toEqual(['Stemdo'])
    expect(roles.map((r) => r.id)).toEqual(['stemdo-internship'])
    expect(role('stemdo-internship')).toMatchObject({ start: '2026-02', end: '2026-04' })
  })

  it('has DAW first and the Appian bootcamp as education, DAW keeping grade and final project', () => {
    expect(education.map((e) => e.id)).toEqual(['daw', 'appian-bootcamp'])
    expect(edu('appian-bootcamp')).toMatchObject({
      school: 'Stemdo',
      start: '2026-04',
      end: '2026-06',
    })
    expect(edu('appian-bootcamp')!.points).toHaveLength(3)
    // el proyecto final del bootcamp fue el sistema Appian: sin enlace a gearflow
    expect(edu('appian-bootcamp')!.finalProject).toBeUndefined()
    expect(edu('appian-bootcamp')!.averageGrade).toBeUndefined()
    expect(edu('daw')).toMatchObject({ start: '2024-09', end: '2026', school: 'IES San Sebastián' })
    expect(edu('daw')!.averageGrade).toBeDefined()
    expect(edu('daw')!.finalProject!.slug).toBe('compendium')
  })

  it('folds the Rookie dual training into a DAW bullet in EN and ES', () => {
    const rookie = edu('daw')!.points!
    expect(rookie).toHaveLength(1)
    expect(rookie[0]!.en).toMatch(/^Dual training at Stemdo \(Feb–Mar 2025\)/)
    expect(rookie[0]!.es).toMatch(/^Formación dual en Stemdo \(feb\.–mar\. 2025\)/)
  })

  it('never mentions the pre-contract', () => {
    expect(JSON.stringify(education)).not.toMatch(/pre-?contrat/i)
  })

  it('every text exists in EN and ES and none says co-lead', () => {
    const texts = [
      ...experience.flatMap((o) => [
        o.place,
        ...o.roles.flatMap((r) => [r.title, r.note, ...(r.points ?? [])]),
      ]),
      ...education.flatMap((e) => [
        e.title,
        e.note,
        ...(e.points ?? []),
        e.averageGrade,
        e.finalProject?.grade,
      ]),
    ].filter((t) => t !== undefined)
    for (const t of texts) {
      for (const l of LOCALES) {
        expect(t[l].trim()).not.toBe('')
        expect(t[l]).not.toMatch(/col[ií]der|co-?lead/i)
      }
    }
    expect(role('stemdo-internship')!.points![0]!.es).toMatch(/^Co-coordinación/)
    expect(role('stemdo-internship')!.points![0]!.en).toMatch(/^Co-coordinated/)
  })

  it('states no durations in the notes: only the dates remain', () => {
    for (const r of [role('stemdo-internship')!, edu('appian-bootcamp')!]) {
      expect(r.start, r.id).toBeTruthy()
      expect(r.end, r.id).toBeTruthy()
      expect(r.note!.en, r.id).not.toMatch(/(one|two|three) months?/i)
      expect(r.note!.es, r.id).not.toMatch(/(un|dos|tres) (mes|meses)/i)
    }
  })

  it('formats months per locale and keeps bare years', () => {
    expect(formatPartialDate('2026-02', 'en')).toBe('Feb 2026')
    expect(formatPartialDate('2026-05', 'es')).toBe('may. 2026')
    expect(formatPartialDate('2024', 'es')).toBe('2024')
    expect(() => formatPartialDate('2026-13', 'en')).toThrow()
  })
})

describe('ExperienceList', () => {
  it.each(LOCALES)('renders semantic lists with <time datetime> in %s', async (locale) => {
    const html = await render(locale)
    expect(html).toMatch(/<ol/)
    for (const d of ['2026-02', '2026-04', '2026-06', '2024-09', '2026']) {
      expect(html).toContain(`datetime="${d}"`)
    }
    expect(html).toContain(locale === 'es' ? 'feb. 2026' : 'Feb 2026')
    expect(html).toContain(role('stemdo-internship')!.title[locale])
    expect(html).not.toContain('stemdo-rookie')
    expect(html).toContain(edu('appian-bootcamp')!.title[locale])
    expect(html).toContain(edu('appian-bootcamp')!.school)
    expect(html).toContain(edu('daw')!.title[locale])
    // Las marcas (**, *) se pintan como <strong>/<em>: se compara el texto plano
    const plain = html.replace(/<!--.*?-->|<[^>]+>/g, '')
    expect(plain).toContain(edu('daw')!.points![0]![locale].replace(/\*/g, ''))
    expect(html).toContain(edu('daw')!.averageGrade![locale])
    expect(html).toContain(`href="${locale === 'es' ? '/es' : ''}/projects/compendium"`)
  })
})

describe('experience labels', () => {
  it('exist in EN and ES with the same keys', () => {
    expect(Object.keys(es.about.experience).sort()).toEqual(Object.keys(en.about.experience).sort())
    for (const l of [en, es])
      for (const v of Object.values(l.about.experience)) expect(v.trim()).not.toBe('')
  })

  it('Appian stays out of the stack, FOCUS columns and the kicker, but lives in the secondary line', () => {
    for (const l of [en, es]) {
      expect(JSON.stringify(l.hero)).not.toMatch(/appian/i)
      expect(l.about.focusValue).not.toMatch(/appian/i)
      expect(JSON.stringify(l.focus.columns)).not.toMatch(/appian/i)
      expect(l.focus.also).toMatch(/Java.*Django.*Laravel.*MongoDB.*SQLite.*Appian/)
      expect(JSON.stringify(l.ticker)).not.toMatch(/appian/i)
    }
    expect(JSON.stringify(projects.map((p) => p.stack))).not.toMatch(/appian/i)
  })
})
