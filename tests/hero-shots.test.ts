import { existsSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import HeroFragments from '../app/components/home/HeroFragments.vue'
import { HERO_SHOTS, HERO_SHOT_COUNT, heroShotSrc, pickHeroShots } from '../app/utils/heroShots'
import { projects } from '../app/data/projects'
import { mediaImages } from '../app/utils/projectMedia'

const pub = (p: string) => join(import.meta.dirname, '..', 'public', p)

describe('pickHeroShots', () => {
  it('devuelve 3 distintos de la lista con cualquier azar', () => {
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
    // Cada miniatura sale de una captura de public/images/projects (nombre `<proyecto>-<n>` o el playground de gearflow)
    const projectOf = (name: string) => name.replace(/-\d+$/, '')
    expect(HERO_SHOTS.every((s) => slugs.includes(projectOf(s.slug)) || s.slug === 'gearflow-playground')).toBe(true)
    const sizes: number[] = []
    for (const s of HERO_SHOTS) {
      const file = pub(heroShotSrc(s.slug))
      expect(existsSync(file), file).toBe(true)
      expect(statSync(file).size).toBeLessThan(12_000)
      // Por qué: por debajo de 480 px Lighthouse marca la miniatura como imagen de baja resolución (se ve a ~500 px en escritorio)
      expect(s.width, `${s.slug} ancho`).toBeGreaterThanOrEqual(480)
      expect('dark' in s, `${s.slug} declara dark`).toBe(false)
      sizes.push(statSync(file).size)
    }
    // Peor caso: las 3 más pesadas; muy por debajo de 30 KB
    const total = sizes.sort((a, b) => b - a).slice(0, HERO_SHOT_COUNT).reduce((sum, n) => sum + n, 0)
    expect(total).toBeLessThan(30_000)
  })
})

describe('capturas nuevas en el hero (PF-150)', () => {
  it('incluye todas las capturas de la galería de cada proyecto', () => {
    const slugs = new Set(HERO_SHOTS.map((s) => s.slug))
    for (const p of projects) {
      if (p.media.kind !== 'image') continue
      for (const image of mediaImages(p.media)) {
        const name = image.src.replace('/images/projects/', '').replace(/\.jpg$/, '')
        expect(slugs.has(name), `${name} falta en HERO_SHOTS`).toBe(true)
      }
    }
  })

  it('build-hero-shots.mjs lista las mismas capturas que HERO_SHOTS', () => {
    const script = readFileSync(join(import.meta.dirname, '..', 'scripts', 'build-hero-shots.mjs'), 'utf8')
    for (const s of HERO_SHOTS) expect(script, s.slug).toContain(`'${s.slug}'`)
  })

  it('cada miniatura se oculta hasta descargarse y entonces hace el fundido (para no contar como LCP)', () => {
    const vue = readFileSync(join(import.meta.dirname, '..', 'app', 'components', 'home', 'HeroFragments.vue'), 'utf8')
    expect(vue).toContain(`:class="loaded[shot.slug] ? 'animate-shot-in' : 'opacity-0'"`)
    expect(vue).toContain('@load="loaded[shot.slug] = true"')
  })

  it('las miniaturas llevan un borde con el token --line', () => {
    const vue = readFileSync(join(import.meta.dirname, '..', 'app', 'components', 'home', 'HeroFragments.vue'), 'utf8')
    expect(vue).toMatch(/<img[^>]*class="[^"]*border border-line/s)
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
