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

describe('experience data', () => {
  it('has both Stemdo stages, the bootcamp and DAW with their my-cv dates', () => {
    expect(experience.map((o) => o.org)).toEqual(['Stemdo'])
    expect(role('stemdo-internship')).toMatchObject({ start: '2026-02', end: '2026-04' })
    expect(role('stemdo-rookie')).toMatchObject({ start: '2025-02', end: '2025-03' })
    expect(role('appian-bootcamp')).toMatchObject({ start: '2026-04', end: '2026-06' })
    expect(education).toHaveLength(1)
    expect(education[0]).toMatchObject({
      id: 'daw',
      start: '2024-09',
      end: '2026',
      school: 'IES San Sebastián',
    })
    expect(education[0]!.finalProject.slug).toBe('compendium')
  })

  it('every text exists in EN and ES and none says co-lead', () => {
    const texts = [
      ...experience.flatMap((o) => [
        o.place,
        ...o.roles.flatMap((r) => [r.title, r.note, ...(r.points ?? [])]),
      ]),
      ...education.flatMap((e) => [e.title, e.averageGrade, e.finalProject.grade]),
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
    for (const id of ['stemdo-internship', 'appian-bootcamp', 'stemdo-rookie']) {
      const r = role(id)!
      expect(r.start, id).toBeTruthy()
      expect(r.end, id).toBeTruthy()
      expect(r.note!.en, id).not.toMatch(/(one|two|three) months?/i)
      expect(r.note!.es, id).not.toMatch(/(un|dos|tres) (mes|meses)/i)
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
    for (const d of ['2026-02', '2026-04', '2026-06', '2025-02', '2025-03', '2024-09', '2026']) {
      expect(html).toContain(`datetime="${d}"`)
    }
    expect(html).toContain(locale === 'es' ? 'feb. 2026' : 'Feb 2026')
    expect(html).toContain(role('stemdo-internship')!.title[locale])
    expect(html).toContain(role('stemdo-rookie')!.title[locale])
    expect(html).toContain(role('appian-bootcamp')!.title[locale])
    expect(html).toContain(education[0]!.title[locale])
    expect(html).toContain(`href="${locale === 'es' ? '/es' : ''}/projects/compendium"`)
  })
})

describe('experience labels', () => {
  it('exist in EN and ES with the same keys', () => {
    expect(Object.keys(es.about.experience).sort()).toEqual(Object.keys(en.about.experience).sort())
    for (const l of [en, es])
      for (const v of Object.values(l.about.experience)) expect(v.trim()).not.toBe('')
  })

  it('Appian stays out of the stack, FOCUS and the kicker', () => {
    for (const l of [en, es]) {
      expect(JSON.stringify(l.hero)).not.toMatch(/appian/i)
      expect(l.about.focusValue).not.toMatch(/appian/i)
      expect(JSON.stringify(l.focus)).not.toMatch(/appian/i)
      expect(JSON.stringify(l.ticker)).not.toMatch(/appian/i)
    }
    expect(JSON.stringify(projects.map((p) => p.stack))).not.toMatch(/appian/i)
  })
})
