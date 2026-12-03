import { readFileSync } from 'node:fs'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { describe, expect, it } from 'vitest'
import ExperienceList from '../app/components/home/ExperienceList.vue'
import { experience } from '../app/data/experience'
import en from '../i18n/locales/en.json'
import es from '../i18n/locales/es.json'

const src = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8')

describe('experience on the home (PF-116)', () => {
  it('is its own section after the selected work and before the focus', () => {
    const page = src('app/pages/index.vue')
    const order = ['<HomeTicker', '<HomeSelectedWork', '<HomeExperienceSection', '<HomeEngineeringFocus'].map((t) =>
      page.indexOf(t),
    )
    expect(order.every((i) => i >= 0)).toBe(true)
    expect([...order].sort((a, b) => a - b)).toEqual(order)
    expect(src('app/components/home/ExperienceSection.vue')).toContain('id="experience"')
  })

  it('no longer renders inside About', () => {
    expect(src('app/components/home/AboutSection.vue')).not.toContain('ExperienceList')
  })

  it('the hero links to it with a short label that names no company', () => {
    expect(src('app/components/home/HomeHero.vue')).toMatch(/href="#experience"/)
    for (const l of [en, es]) {
      expect(l.actions.experience).not.toMatch(/stemdo|appian/i)
      expect(l.actions.experience.split(/\s+/).length).toBeLessThanOrEqual(4)
    }
  })

  it('lists use dividers only between items', () => {
    for (const f of ['ExperienceList', 'AboutSection']) {
      const c = src(`app/components/home/${f}.vue`)
      expect(c).toContain('divide-y divide-line')
      expect(c).not.toContain('border-b')
    }
  })

  it('renders the average grade and the final project in two paragraphs without a dot', () => {
    const c = src('app/components/home/ExperienceList.vue')
    expect(c).toContain('v-if="item.averageGrade"')
    expect(c).toContain('v-if="item.finalProject"')
    expect(c).not.toContain('·')
  })
})

// Sin Nuxt: $t devuelve la clave y NuxtLink se sustituye por un <a>
async function renderList(locale: 'en' | 'es') {
  const localePath = (p: string) => (locale === 'es' ? `/es${p}` : p)
  const app = createSSRApp(ExperienceList, { locale, localePath })
  app.config.globalProperties.$t = (k: string) => k
  app.component('NuxtLink', {
    props: ['to'],
    setup:
      (p: { to: string }, { attrs, slots }) =>
      () =>
        h('a', { href: p.to, ...attrs }, slots.default?.()),
  })
  return renderToString(app)
}

describe('rich text in the experience (PF-157)', () => {
  it.each(['en', 'es'] as const)('%s: has bold text and at most one <strong> per point', async (locale) => {
    const html = await renderList(locale)
    expect(html).toMatch(/<strong[^>]*>/)
    for (const li of html.match(/<li[^>]*>(?:(?!<\/li>).)*<\/li>/gs) ?? []) {
      expect((li.match(/<strong[ >]/g) ?? []).length).toBeLessThanOrEqual(1)
    }
    expect(html).not.toContain('**')
  })

  it('links gearflow-api to its page with the localized path and no new tab', async () => {
    const en = await renderList('en')
    const es = await renderList('es')
    expect(en).toMatch(/<a href="\/projects\/gearflow-api"(?![^>]*target)[^>]*>gearflow-api<\/a>/)
    expect(es).toMatch(/<a href="\/es\/projects\/gearflow-api"(?![^>]*target)[^>]*>gearflow-api<\/a>/)
  })

  it('keeps no markup in the data that is not a recognised mark', () => {
    const texts = experience.flatMap((o) => o.roles.flatMap((r) => (r.points ?? []).flatMap((t) => [t.en, t.es])))
    for (const t of texts) expect((t.match(/\*\*/g) ?? []).length % 2).toBe(0)
  })
})
