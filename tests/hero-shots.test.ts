import { existsSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import HeroFragments from '../app/components/home/HeroFragments.vue'
import { HERO_SHOTS, HERO_SHOT_COUNT, heroShotSrc, pickHeroShots } from '../app/utils/heroShots'
import { projects } from '../app/data/projects'

const pub = (p: string) => join(import.meta.dirname, '..', 'public', p)

describe('pickHeroShots', () => {
  it('devuelve 3 distintos de los 4 con cualquier azar', () => {
    for (const r of [0, 0.2, 0.5, 0.74, 0.999]) {
      const picked = pickHeroShots(HERO_SHOTS, HERO_SHOT_COUNT, () => r)
      expect(picked).toHaveLength(3)
      expect(new Set(picked.map((s) => s.slug)).size).toBe(3)
    }
  })

  it('con Math.random cubre todos los proyectos y varios órdenes', () => {
    const slugs = new Set<string>()
    const orders = new Set<string>()
    for (let i = 0; i < 300; i++) {
      const picked = pickHeroShots()
      picked.forEach((s) => slugs.add(s.slug))
      orders.add(picked.map((s) => s.slug).join())
    }
    expect(slugs.size).toBe(HERO_SHOTS.length)
    expect(orders.size).toBeGreaterThan(5)
  })

  it('no muta la lista de origen', () => {
    const before = HERO_SHOTS.map((s) => s.slug)
    pickHeroShots(HERO_SHOTS, 3, () => 0)
    expect(HERO_SHOTS.map((s) => s.slug)).toEqual(before)
  })
})

describe('miniaturas del hero', () => {
  it('cubren los proyectos con captura y existen, pesando poco', () => {
    const slugs = projects.map((p) => p.slug)
    expect(HERO_SHOTS.every((s) => slugs.includes(s.slug) || s.slug === 'gearflow-playground')).toBe(true)
    let total = 0
    for (const s of HERO_SHOTS) {
      for (const name of [s.slug, s.dark].filter((n): n is string => Boolean(n))) {
        const file = pub(heroShotSrc(name))
        expect(existsSync(file), file).toBe(true)
        expect(statSync(file).size).toBeLessThan(8000)
      }
      total += statSync(pub(heroShotSrc(s.slug))).size
    }
    // Peor caso: las 3 más pesadas (+ la oscura de Compendium); muy por debajo de 30 KB
    expect(total).toBeLessThan(30_000)
  })
})

describe('HeroFragments', () => {
  it('el HTML de servidor es determinista y no incluye capturas (sin hydration mismatch)', async () => {
    const s1 = await renderToString(createSSRApp(HeroFragments))
    const s2 = await renderToString(createSSRApp(HeroFragments))
    expect(s1).toBe(s2)
    expect(s1).not.toContain('<img')
    expect(s1).toContain('aria-hidden="true"')
    expect(s1).toContain('pointer-events-none')
  })
})
