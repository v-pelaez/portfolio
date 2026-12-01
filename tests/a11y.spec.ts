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

  it('la ficha muestra «Takeaways» justo después de «Scope and next steps»', async () => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } })
    await context.addInitScript((t) => localStorage.setItem('theme', t), theme)
    const page = await context.newPage()
    await page.goto(base + `/projects/${slug}`)
    const h = await page.$$eval('main h2', (els) => els.map((e) => e.textContent?.trim()))
    const i = h.indexOf('Scope and next steps')
    expect(i).toBeGreaterThanOrEqual(0)
    expect(h[i + 1]).toBe('Takeaways')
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

// Navegación por secciones: URL sin hash, sin saltos al cambiar tema o idioma
describe('navegación por secciones', () => {
  const desktop = { width: 1280, height: 800 }
  const state = (page: import('playwright-core').Page) =>
    page.evaluate(() => ({ y: Math.round(scrollY), hash: location.hash, active: document.activeElement?.id ?? '' }))
  const inView = (page: import('playwright-core').Page, id: string) =>
    page.evaluate((i) => {
      const r = document.getElementById(i)!.getBoundingClientRect()
      return r.top < innerHeight && r.bottom > 0
    }, id)

  it.each(['/', '/es'])('%s: un enlace interno deja la URL sin hash, con la sección a la vista y con foco', async (path) => {
    const context = await browser.newContext({ viewport: desktop, reducedMotion: 'reduce' })
    const page = await context.newPage()
    await page.goto(base + path)
    await page.waitForLoadState('networkidle')
    for (const id of ['work', 'about', 'contact']) {
      await page.locator(`nav a[href$="#${id}"]`).first().click()
      await page.waitForTimeout(200)
      const s = await state(page)
      expect(s.hash, id).toBe('')
      expect(s.active, id).toBe(id)
      expect(await inView(page, id), id).toBe(true)
    }
    // El botón de la portada también
    await page.evaluate(() => scrollTo(0, 0))
    await page.locator('#top a[href="#work"]').click()
    await page.waitForTimeout(200)
    expect((await state(page)).hash).toBe('')
    expect(await inView(page, 'work')).toBe(true)
    await context.close()
  })

  it('el HTML generado conserva href con hash en los enlaces internos', async () => {
    const context = await browser.newContext()
    const page = await context.newPage()
    const response = await page.request.get(base + '/')
    const html = await response.text()
    for (const id of ['work', 'about', 'contact']) expect(html).toContain(`href="/#${id}"`)
    for (const id of ['work', 'experience', 'contact']) expect(html).toContain(`href="#${id}"`) // portada
    expect(html).toMatch(/href="#main"/)
    await context.close()
  })

  it('el skip link sigue funcionando y deja la URL limpia', async () => {
    const context = await browser.newContext({ viewport: desktop })
    const page = await context.newPage()
    await page.goto(base + '/')
    await page.waitForLoadState('networkidle')
    await page.keyboard.press('Tab')
    await page.keyboard.press('Enter')
    await page.waitForTimeout(300)
    const s = await state(page)
    expect(s.active).toBe('main')
    expect(s.hash).toBe('')
    await context.close()
  })

  it.each(themes)('cambiar el tema (a %s) tras desplazarse no mueve el scroll', async (target) => {
    const context = await browser.newContext({ viewport: desktop, reducedMotion: 'reduce' })
    await context.addInitScript((t) => localStorage.setItem('theme', t === 'dark' ? 'light' : 'dark'), target)
    const page = await context.newPage()
    await page.goto(base + '/')
    await page.waitForLoadState('networkidle')
    await page.locator('nav a[href$="#contact"]').first().click()
    await page.evaluate(() => scrollTo(0, 3000))
    await page.waitForTimeout(300)
    await page.evaluate(() => scrollBy(0, -40)) // al subir la cabecera reaparece
    await page.waitForTimeout(500)
    const before = await state(page)
    await page.locator('nav button[aria-pressed]').first().click()
    await page.waitForTimeout(500)
    expect(await page.evaluate(() => document.documentElement.getAttribute('data-theme') === 'dark')).toBe(target === 'dark')
    const after = await state(page)
    expect(after.y).toBe(before.y)
    expect(after.hash).toBe('')
    await context.close()
  })

  it.each([
    ['/', '/es', 'about'],
    ['/es', '/', 'work'],
  ])('cambiar idioma desde %s a %s abre la misma sección, sin hash', async (from, to, id) => {
    const context = await browser.newContext({ viewport: desktop, reducedMotion: 'reduce' })
    const page = await context.newPage()
    await page.goto(base + from)
    await page.waitForLoadState('networkidle')
    // La última sección pulsada es "contact", pero el lector está en `id`
    await page.locator('nav a[href$="#contact"]').first().click()
    await page.evaluate((i) => document.getElementById(i)!.scrollIntoView(), id)
    await page.waitForTimeout(300)
    // Por qué .click() del DOM: con la cabecera oculta al bajar, el clic de Playwright desplazaría la página para llegar al enlace
    await page.locator('nav a[data-switch-locale]:not([aria-current])').first().evaluate((a: HTMLElement) => a.click())
    await page.waitForURL(base + to)
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(300)
    const s = await state(page)
    expect(s.hash).toBe('')
    expect(await inView(page, id)).toBe(true)
    expect(await inView(page, 'contact')).toBe(false)
    await context.close()
  })

  it('desde una ficha de proyecto el menú lleva a la sección de la portada con la URL limpia', async () => {
    const context = await browser.newContext({ viewport: desktop, reducedMotion: 'reduce' })
    const page = await context.newPage()
    await page.goto(base + `/projects/${slug}`)
    await page.waitForLoadState('networkidle')
    await page.locator('nav a[href$="#work"]').first().click()
    await page.waitForURL((u) => u.pathname === '/')
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(500)
    const s = await state(page)
    expect(new URL(page.url()).pathname).toBe('/')
    expect(s.hash).toBe('')
    expect(s.active).toBe('work')
    expect(await inView(page, 'work')).toBe(true)
    await context.close()
  })

  // Por qué: el scrollBehavior del router no debe saltar al hash antes de que la página nueva esté pintada
  it.each([
    ['migas de pan', 'main nav ol a[href$="#work"]'],
    ['volver', 'main nav a[href$="#work"]:not(ol a)'],
  ])('desde una ficha de proyecto, el enlace «%s» cae en la sección con la URL limpia', async (_name, selector) => {
    const context = await browser.newContext({ viewport: desktop, reducedMotion: 'reduce' })
    const page = await context.newPage()
    await page.goto(base + `/projects/${slug}`)
    await page.waitForLoadState('networkidle')
    await page.locator(selector).first().click()
    await page.waitForURL((u) => u.pathname === '/')
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(500)
    const s = await state(page)
    expect(s.hash).toBe('')
    expect(s.y).toBeGreaterThan(0)
    expect(await inView(page, 'work')).toBe(true)
    await context.close()
  })
})
