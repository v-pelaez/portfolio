import AxeBuilder from '@axe-core/playwright'
import { chromium } from 'playwright-core'
import type { Browser } from 'playwright-core'
import type { Server } from 'node:http'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { projects } from '../app/data/projects'
import { serveStatic } from './helpers/static-server'

// Requiere `npm run generate` previo (script test:a11y) y Edge instalado (sin descarga de navegador)
let browser: Browser
let server: Server
let base = ''

const slug = projects[0]!.slug
const paths = ['/', '/es', `/projects/${slug}`, '/es/no-existe']
const themes = ['dark', 'light'] as const

beforeAll(async () => {
  ;({ url: base, server } = await serveStatic('.output/public'))
  browser = await chromium.launch({ channel: 'msedge' })
})

afterAll(async () => {
  await browser?.close()
  server?.close()
})

describe('tema por defecto', () => {
  it('primera visita es clara aun con el sistema en oscuro; el toggle pasa a oscuro y se recuerda', async () => {
    const context = await browser.newContext({ colorScheme: 'dark' })
    const page = await context.newPage()
    const isDark = () => page.evaluate(() => document.documentElement.getAttribute('data-theme') === 'dark')
    await page.goto(base + '/')
    await page.waitForLoadState('networkidle')
    expect(await isDark()).toBe(false)
    await page.locator('button[aria-pressed]').first().click()
    expect(await isDark()).toBe(true)
    await page.reload()
    expect(await isDark()).toBe(true)
    await context.close()
  })
})

describe.each(themes)('axe en tema %s', (theme) => {
  it.each(paths)('%s sin violaciones serias o críticas', async (path) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' })
    // Por qué: el script del head lee localStorage.theme antes de pintar
    await context.addInitScript((t) => localStorage.setItem('theme', t), theme)
    const page = await context.newPage()
    await page.goto(base + path)
    await page.waitForLoadState('networkidle')
    expect(await page.evaluate(() => document.documentElement.getAttribute('data-theme') === 'dark')).toBe(theme === 'dark')
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
    const bad = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
    expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ') + ' | ' + (n.any[0]?.message ?? '')).join(' ;; ')}`)).toEqual([])
    // Una sola h1 por vista
    expect(await page.locator('h1').count()).toBe(1)
    await context.close()
  })

  it('200% de zoom (viewport 640px) sin scroll horizontal', async () => {
    const context = await browser.newContext({ viewport: { width: 640, height: 800 } })
    await context.addInitScript((t) => localStorage.setItem('theme', t), theme)
    const page = await context.newPage()
    for (const path of ['/', `/projects/${slug}`]) {
      await page.goto(base + path)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      expect(overflow, path).toBeLessThanOrEqual(0)
    }
    await context.close()
  })

  it('recorrido con teclado: foco visible, sin trampas y menú con Esc', async () => {
    const context = await browser.newContext({ viewport: { width: 390, height: 800 } })
    await context.addInitScript((t) => localStorage.setItem('theme', t), theme)
    const page = await context.newPage()
    for (const path of ['/', `/projects/${slug}`, '/es/no-existe']) {
      await page.goto(base + path)
      await page.waitForLoadState('networkidle')
      const seen = new Set<string>()
      for (let i = 0; i < 80; i++) {
        await page.keyboard.press('Tab')
        const info = await page.evaluate(() => {
          const el = document.activeElement as HTMLElement | null
          if (!el || el === document.body) return null
          const r = el.getBoundingClientRect()
          const cs = getComputedStyle(el)
          return { id: el.tagName + (el.getAttribute('href') ?? el.id), outline: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0, size: r.width * r.height }
        })
        if (!info) break
        expect(info.outline, `${path} sin anillo de foco en ${info.id}`).toBe(true)
        seen.add(info.id)
      }
      expect(seen.size, path).toBeGreaterThan(3)
    }
    // Menú móvil: se abre con Enter, Esc lo cierra y devuelve el foco al botón
    await page.goto(base + '/')
    const button = page.locator('button[aria-controls="mobile-menu"]')
    await button.focus()
    await page.keyboard.press('Enter')
    expect(await page.locator('#mobile-menu').isVisible()).toBe(true)
    await page.keyboard.press('Escape')
    expect(await page.locator('#mobile-menu').isVisible()).toBe(false)
    expect(await button.evaluate((el) => el === document.activeElement)).toBe(true)
    await context.close()
  })
})
