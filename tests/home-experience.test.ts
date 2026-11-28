import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import en from '../i18n/locales/en.json'
import es from '../i18n/locales/es.json'

const src = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8')

describe('experience on the home (PF-116)', () => {
  it('is its own section after the ticker and before the selected work', () => {
    const page = src('app/pages/index.vue')
    const order = ['<HomeTicker', '<HomeExperienceSection', '<HomeSelectedWork'].map((t) =>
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
})
