import AxeBuilder from '@axe-core/playwright'
import { chromium } from 'playwright-core'
import type { Browser } from 'playwright-core'
import type { Server } from 'node:http'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { projects } from '../app/data/projects'
import { OFFLINE_ARGS } from './helpers/offline'
import { serveStatic } from './helpers/static-server'

// Requiere `npm run generate` previo (script test:a11y) y Edge instalado (sin descarga de navegador)
let browser: Browser
let server: Server
let base = ''

const slug = projects[0]!.slug
const paths = ['/', '/es', `/projects/${slug}`, '/es/no-existe', `/es/projects/${slug}`]
const themes = ['dark', 'light'] as const

beforeAll(async () => {
  ;({ url: base, server } = await serveStatic('.output/public'))
  browser = await chromium.launch({ channel: 'msedge', args: OFFLINE_ARGS })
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

  it.each([360, 752, 1280])('retrato de "Sobre mí" a %ipx: sin scroll horizontal y la etiqueta no tapa la cara', async (width) => {
    const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce' })
    await context.addInitScript((t) => localStorage.setItem('theme', t), theme)
    const page = await context.newPage()
    await page.goto(base + '/')
    await page.waitForLoadState('networkidle')
    const img = page.locator('#about figure img')
    await img.scrollIntoViewIfNeeded()
    expect(await img.getAttribute('srcset')).toMatch(/580w.*1160w/)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(overflow).toBeLessThanOrEqual(0)
    const fig = (await img.boundingBox())!
    const tag = (await page.locator('[data-testid="portrait-tag"]').boundingBox())!
    // La piel de la cara ocupa, en el retrato volteado, de ~40 % del ancho en adelante y de ~20 % a ~62 % del alto
    const face = { left: fig.x + fig.width * 0.4, top: fig.y + fig.height * 0.2, bottom: fig.y + fig.height * 0.62 }
    const overlapsFace = tag.x + tag.width > face.left && tag.y + tag.height > face.top && tag.y < face.bottom
    expect(overlapsFace).toBe(false)
    expect(tag.x).toBeGreaterThanOrEqual(0)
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
    await page.waitForLoadState('networkidle')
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

// Galería: probada sobre la ficha real de Compendium, que tiene varias capturas
describe.each(themes)('galería en tema %s', (theme) => {
  const open = async (reducedMotion: 'reduce' | 'no-preference' = 'reduce') => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion })
    await context.addInitScript((t) => {
      localStorage.setItem('theme', t)
      // Por qué: guarda los desplazamientos de diseño con sus nodos; el test cuenta solo los de la galería
      // (el texto de la ficha tiene su propio salto por la carga de fuentes, ajeno a este ticket)
      const w = window as unknown as { shifts: { value: number; nodes: Node[] }[] }
      w.shifts = []
      new PerformanceObserver((list) => {
        for (const e of list.getEntries() as unknown as { value: number; hadRecentInput: boolean; sources: { node?: Node }[] }[]) {
          if (!e.hadRecentInput) w.shifts.push({ value: e.value, nodes: e.sources.flatMap((x) => (x.node ? [x.node] : [])) })
        }
      }).observe({ type: 'layout-shift', buffered: true })
    }, theme)
    const page = await context.newPage()
    await page.goto(base + `/projects/${slug}`)
    await page.waitForLoadState('networkidle')
    return { context, page }
  }

  it('contador, botones, teclado y sin avance automático', async () => {
    const { context, page } = await open()
    const count = page.locator('[aria-live="polite"]')
    const prev = page.getByRole('button', { name: 'Previous screenshot' })
    const next = page.getByRole('button', { name: 'Next screenshot' })
    const total = await page.locator('[role="group"][aria-roledescription="slide"]').count()
    expect(total).toBeGreaterThan(1)
    expect(await count.textContent()).toBe(`1 / ${total}`)
    expect(await prev.getAttribute('aria-disabled')).toBe('true')
    await next.click()
    await page.waitForFunction(() => document.querySelector('[aria-live="polite"]')?.textContent?.startsWith('2 /'))
    expect(await prev.getAttribute('aria-disabled')).toBe('false')
    // Flechas del teclado sobre la fila enfocada
    await page.locator('[role="region"][tabindex="0"]').focus()
    await page.keyboard.press('ArrowLeft')
    await page.waitForFunction(() => document.querySelector('[aria-live="polite"]')?.textContent?.startsWith('1 /'))
    for (let i = 1; i < total; i++) await page.keyboard.press('ArrowRight')
    await page.waitForFunction((n) => document.querySelector('[aria-live="polite"]')?.textContent === `${n} / ${n}`, total)
    expect(await next.getAttribute('aria-disabled')).toBe('true')
    // Con aria-disabled el botón sigue enfocable: al llegar al final con Enter el foco no se pierde
    await next.focus()
    await page.keyboard.press('Enter')
    expect(await next.evaluate((el) => el === document.activeElement)).toBe(true)
    // Sin avance automático
    await page.waitForTimeout(1500)
    expect(await count.textContent()).toBe(`${total} / ${total}`)
    await context.close()
  })

  it('CLS 0, solo la primera captura sin lazy, marco girado y sin borde', async () => {
    const { context, page } = await open()
    const cls = await page.evaluate(() => {
      const gallery = document.querySelector('[role="region"]')!.parentElement!.parentElement!
      const w = window as unknown as { shifts: { value: number; nodes: Node[] }[] }
      return w.shifts.filter((s) => s.nodes.some((n) => gallery.contains(n))).reduce((sum, s) => sum + s.value, 0)
    })
    expect(cls).toBe(0)
    const loadings = await page.$$eval('[role="region"] img', (imgs) => imgs.map((i) => i.getAttribute('loading')))
    expect(loadings[0]).toBe('eager')
    expect(loadings.slice(1).every((l) => l === 'lazy')).toBe(true)
    const frame = await page.locator('figure').evaluate((el) => {
      const cs = getComputedStyle(el)
      return { rotate: cs.rotate, border: cs.borderTopWidth }
    })
    expect(frame.border).toBe('0px')
    expect(frame.rotate).toBe('-2deg')
    const ratio = await page.locator('[role="region"]').evaluate((el) => el.clientWidth / el.clientHeight)
    expect(ratio).toBeCloseTo(1600 / 806, 1)
    await context.close()
  })

  it('con prefers-reduced-motion el desplazamiento es instantáneo', async () => {
    const { context, page } = await open('reduce')
    expect(await page.locator('[role="region"]').evaluate((el) => getComputedStyle(el).scrollBehavior)).toBe('auto')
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
    for (const id of ['work', 'experience', 'about', 'contact']) {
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
    for (const id of ['work', 'experience', 'about', 'contact']) expect(html).toContain(`href="/#${id}"`)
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

  it.each(['/', '/es'])('%s: pulsar el logo vuelve arriba del todo, sin cambiar la URL, y el siguiente Tab llega al skip link', async (path) => {
    const context = await browser.newContext({ viewport: desktop, reducedMotion: 'reduce' })
    const page = await context.newPage()
    await page.goto(base + path)
    await page.waitForLoadState('networkidle')
    await page.evaluate(() => window.scrollTo(0, 1500))
    await page.waitForTimeout(100)
    await page.evaluate(() => window.scrollBy(0, -100))
    await page.waitForTimeout(400)
    await page.locator('header a').first().click()
    expect(await page.evaluate(() => ({ y: Math.round(scrollY), url: location.pathname + location.search + location.hash }))).toEqual({
      y: 0,
      url: path,
    })
    await page.keyboard.press('Tab')
    expect(await page.evaluate(() => document.activeElement?.getAttribute('href'))).toBe('#main')
    await context.close()
  })

  it.each(['/', '/es'])('%s: pulsar el logo con #mobile-menu abierto cierra el menú, vuelve arriba y el siguiente Tab llega al skip link', async (path) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 800 }, reducedMotion: 'reduce' })
    const page = await context.newPage()
    await page.goto(base + path)
    await page.waitForLoadState('networkidle')
    await page.evaluate(() => window.scrollTo(0, 1500))
    await page.waitForTimeout(100)
    await page.evaluate(() => window.scrollBy(0, -100))
    await page.waitForTimeout(400)
    const button = page.locator('button[aria-controls="mobile-menu"]')
    await button.click()
    expect(await page.locator('#mobile-menu').isVisible()).toBe(true)
    expect(await button.getAttribute('aria-expanded')).toBe('true')
    await page.locator('header a').first().click()
    expect(await page.locator('#mobile-menu').isVisible()).toBe(false)
    expect(await button.getAttribute('aria-expanded')).toBe('false')
    expect(await page.evaluate(() => ({ y: Math.round(scrollY), url: location.pathname + location.search + location.hash }))).toEqual({
      y: 0,
      url: path,
    })
    await page.keyboard.press('Tab')
    expect(await page.evaluate(() => document.activeElement?.getAttribute('href'))).toBe('#main')
    await context.close()
  })

  it('pulsar el logo desde una ficha navega a la portada, y Ctrl/clic central no se interceptan', async () => {
    const context = await browser.newContext({ viewport: desktop, reducedMotion: 'reduce' })
    const page = await context.newPage()
    await page.goto(base + `/projects/${slug}`)
    await page.waitForLoadState('networkidle')
    await page.locator('header a').first().click()
    await page.waitForURL((u) => u.pathname === '/')
    await page.waitForLoadState('networkidle')
    await page.evaluate(() => window.scrollTo(0, 1500))
    const prevented = await page.evaluate(() => {
      const a = document.querySelector('header a')!
      const ctrl = new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true, button: 0 })
      const mid = new MouseEvent('auxclick', { bubbles: true, cancelable: true, button: 1 })
      a.dispatchEvent(ctrl)
      a.dispatchEvent(mid)
      return { ctrl: ctrl.defaultPrevented, mid: mid.defaultPrevented, y: Math.round(window.scrollY) }
    })
    expect(prevented).toEqual({ ctrl: false, mid: false, y: 1500 })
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

  it.each(['/', '/es'])('%s: pulsar el idioma activo no salta arriba ni deja section-nav:restore pendiente', async (path) => {
    const context = await browser.newContext({ viewport: desktop, reducedMotion: 'reduce' })
    const page = await context.newPage()
    await page.goto(base + path)
    await page.waitForLoadState('networkidle')
    await page.evaluate(() => document.getElementById('about')!.scrollIntoView())
    await page.waitForTimeout(300)
    await Promise.all([
      page.waitForNavigation(),
      page.locator('nav a[data-switch-locale][aria-current="true"]').first().evaluate((a: HTMLElement) => a.click()),
    ])
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(300)
    const s = await state(page)
    expect(new URL(page.url()).pathname).toBe(path)
    expect(s.hash).toBe('')
    expect(s.y).toBeGreaterThan(0)
    expect(await inView(page, 'about')).toBe(true)
    expect(await page.evaluate(() => sessionStorage.getItem('section-nav:restore'))).toBeNull()
    await context.close()
  })

  it('pulsar el idioma activo desde #mobile-menu recarga en la misma sección sin dejar el menú abierto', async () => {
    const context = await browser.newContext({ viewport: { width: 390, height: 800 }, reducedMotion: 'reduce' })
    const page = await context.newPage()
    await page.goto(base + '/')
    await page.waitForLoadState('networkidle')
    await page.evaluate(() => document.getElementById('about')!.scrollIntoView())
    await page.waitForTimeout(100)
    await page.evaluate(() => window.scrollBy(0, -100))
    await page.waitForTimeout(400)
    await page.locator('button[aria-controls="mobile-menu"]').click()
    expect(await page.locator('#mobile-menu').isVisible()).toBe(true)
    await Promise.all([
      page.waitForNavigation(),
      page.locator('#mobile-menu a[data-switch-locale][aria-current="true"]').click(),
    ])
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(300)
    const s = await state(page)
    expect(await page.locator('#mobile-menu').isVisible()).toBe(false)
    expect(s.hash).toBe('')
    expect(s.y).toBeGreaterThan(0)
    expect(await inView(page, 'about')).toBe(true)
    expect(await page.evaluate(() => sessionStorage.getItem('section-nav:restore'))).toBeNull()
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

describe('cabecera y scroll por script', () => {
  const desktop = { width: 1280, height: 800 }
  // Por qué: vigila toda la vida de la página; basta un instante con la cabecera oculta para marcarlo
  const watchHidden = () => {
    ;(window as unknown as { __hiddenSeen: boolean }).__hiddenSeen = false
    const check = () => {
      if (document.querySelector('header.-translate-y-full')) (window as unknown as { __hiddenSeen: boolean }).__hiddenSeen = true
    }
    new MutationObserver(check).observe(document, { subtree: true, attributes: true, childList: true, attributeFilter: ['class'] })
  }
  const hiddenSeen = (page: import('playwright-core').Page) =>
    page.evaluate(() => (window as unknown as { __hiddenSeen: boolean }).__hiddenSeen)

  it('cambiar de idioma desde una sección no oculta la cabecera ni la anima', async () => {
    // Sin reducedMotion: es el caso en que la animación se vería
    const context = await browser.newContext({ viewport: desktop })
    await context.addInitScript(watchHidden)
    const page = await context.newPage()
    await page.goto(base + '/')
    await page.waitForLoadState('networkidle')
    await page.evaluate(() => document.getElementById('about')!.scrollIntoView({ behavior: 'instant' }))
    await page.waitForTimeout(400)
    await page.locator('nav a[data-switch-locale]:not([aria-current])').first().evaluate((a: HTMLElement) => a.click())
    await page.waitForURL(base + '/es')
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(800)
    expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0)
    expect(await hiddenSeen(page)).toBe(false)
    await context.close()
  })

  it('un enlace interno (scroll suave) no oculta la cabecera, y la rueda sigue ocultándola', async () => {
    const context = await browser.newContext({ viewport: desktop })
    await context.addInitScript(watchHidden)
    const page = await context.newPage()
    await page.goto(base + '/')
    await page.waitForLoadState('networkidle')
    await page.locator('nav a[href$="#contact"]').first().click()
    await page.waitForTimeout(1500)
    expect(await page.evaluate(() => scrollY)).toBeGreaterThan(500)
    expect(await hiddenSeen(page)).toBe(false)
    // Scroll del usuario hacia abajo: sí se oculta
    await page.mouse.move(640, 400)
    await page.mouse.wheel(0, -300)
    await page.waitForTimeout(300)
    await page.mouse.wheel(0, 200)
    await page.waitForTimeout(600)
    expect(await hiddenSeen(page)).toBe(true)
    await context.close()
  })
})

describe('texto sin cortes ni desbordes', () => {
  it.each([360, 752, 1280])('ES a %ipx: ningún título de ficha desborda su contenedor', async (width) => {
    const context = await browser.newContext({ viewport: { width, height: 900 } })
    const page = await context.newPage()
    for (const p of projects) {
      await page.goto(base + `/es/projects/${p.slug}`)
      await page.waitForLoadState('networkidle')
      const bad = await page.evaluate(() => {
        const out: string[] = []
        for (const el of document.querySelectorAll<HTMLElement>('h1, h2, h3')) {
          if (el.scrollWidth > el.clientWidth + 1) out.push(`${el.tagName}: ${el.textContent?.trim()}`)
        }
        if (document.documentElement.scrollWidth > document.documentElement.clientWidth) out.push('página con scroll horizontal')
        return out
      })
      expect(bad, `${p.slug} @${width}`).toEqual([])
    }
    await context.close()
  })

  it.each([320, 768, 1024, 1280, 1440])('ES y EN a %ipx: los títulos de sección de case study caben sin partir palabras ni desbordar', async (width) => {
    const context = await browser.newContext({ viewport: { width, height: 900 } })
    const page = await context.newPage()
    for (const prefix of ['', '/es']) {
      for (const p of projects) {
        await page.goto(base + `${prefix}/projects/${p.slug}`)
        await page.waitForLoadState('networkidle')
        const issues = await page.evaluate(() => {
          const out: string[] = []
          for (const h of document.querySelectorAll<HTMLElement>('[data-case-section] h2')) {
            if (h.scrollWidth > h.clientWidth) out.push(`overflow: ${h.textContent?.trim()} (${h.scrollWidth} > ${h.clientWidth})`)
            const node = h.firstChild
            if (!node || node.nodeType !== Node.TEXT_NODE) continue
            const text = node.textContent ?? ''
            for (const m of text.matchAll(/\S+/g)) {
              const r = document.createRange()
              r.setStart(node, m.index!)
              r.setEnd(node, m.index! + m[0].length)
              if (new Set([...r.getClientRects()].map((q) => Math.round(q.top))).size > 1) out.push(`split: ${m[0]}`)
            }
          }
          return out
        })
        expect(issues, `${prefix || '/en'}/projects/${p.slug} @${width}`).toEqual([])
      }
    }
    await context.close()
  })

  it.each([320, 360, 390])('a %ipx: titulares cruzados («ENFOQUE DE INGENIERÍA» / «ENGINEERING FOCUS») no parten palabras ni desbordan', async (width) => {
    const context = await browser.newContext({ viewport: { width, height: 900 } })
    const page = await context.newPage()
    for (const path of ['/', '/es']) {
      await page.goto(base + path)
      await page.waitForLoadState('networkidle')
      const issues = await page.evaluate(() => {
        const out: string[] = []
        const title = document.querySelector<HTMLElement>('#focus-title')
        if (!title) return ['missing #focus-title']
        if (title.scrollWidth > title.clientWidth) {
          out.push(`overflow #focus-title (${title.scrollWidth} > ${title.clientWidth})`)
        }
        const visual = title.querySelector<HTMLElement>('[aria-hidden="true"]')
        if (!visual) return ['missing visual span']
        // Palabras en nodos de texto directos (fuera de whitespace-nowrap)
        for (const node of visual.childNodes) {
          if (node.nodeType !== Node.TEXT_NODE) continue
          const text = node.textContent ?? ''
          for (const m of text.matchAll(/\S+/g)) {
            const r = document.createRange()
            r.setStart(node, m.index!)
            r.setEnd(node, m.index! + m[0].length)
            if (new Set([...r.getClientRects()].map((q) => Math.round(q.top))).size > 1) out.push(`split: ${m[0]}`)
          }
        }
        // Palabra envuelta en whitespace-nowrap: todas sus piezas deben compartir línea
        for (const wrap of visual.querySelectorAll<HTMLElement>('.whitespace-nowrap')) {
          const lineHeight = parseFloat(getComputedStyle(wrap).lineHeight) || parseFloat(getComputedStyle(wrap).fontSize) * 1.05
          const mids: number[] = []
          for (const child of wrap.childNodes) {
            if (child.nodeType === Node.TEXT_NODE && child.textContent?.length) {
              const r = document.createRange()
              r.selectNodeContents(child)
              const rects = [...r.getClientRects()]
              if (new Set(rects.map((q) => Math.round(q.top))).size > 1) out.push(`split-text: ${wrap.textContent}`)
              if (rects[0]) mids.push((rects[0].top + rects[0].bottom) / 2)
            } else if (child.nodeType === Node.ELEMENT_NODE) {
              const rect = (child as HTMLElement).getBoundingClientRect()
              mids.push((rect.top + rect.bottom) / 2)
            }
          }
          if (mids.length > 1 && Math.max(...mids) - Math.min(...mids) > lineHeight * 0.6) {
            out.push(`wrapped-nowrap: ${wrap.textContent}`)
          }
        }
        if (document.documentElement.scrollWidth > document.documentElement.clientWidth) {
          out.push(`page-overflow (${document.documentElement.scrollWidth} > ${document.documentElement.clientWidth})`)
        }
        return out
      })
      expect(issues, `${path} @${width}`).toEqual([])
    }
    await context.close()
  })

  it.each([
    ['/es/', 'RESERVADO'],
    ['/', 'RESERVED'],
  ])('diagrama de gearflow (%s): la etiqueta de la fila cabe entera', async (prefix, _word) => {
    for (const width of [752, 1280]) {
      const context = await browser.newContext({ viewport: { width, height: 900 } })
      const page = await context.newPage()
      await page.goto(base + `${prefix === '/' ? '' : '/es'}/projects/gearflow-api`)
      await page.waitForLoadState('networkidle')
      const cut = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('figure [aria-hidden="true"].grid > span')]
          .filter((s) => s.scrollWidth > s.clientWidth + 1 || s.getBoundingClientRect().right > innerWidth)
          .map((s) => s.textContent?.trim()),
      )
      expect(cut, `${prefix} @${width}`).toEqual([])
      await context.close()
    }
  })
})

describe('cabecera: enlaces, sección activa y 1024px', () => {
  it.each(['/', '/es'])('%s: orden de enlaces, una sola línea a 1024px y sin desborde', async (path) => {
    const context = await browser.newContext({ viewport: { width: 1024, height: 800 } })
    const page = await context.newPage()
    await page.goto(base + path)
    await page.waitForLoadState('networkidle')
    await page.evaluate(() => document.fonts.ready)

    const metrics = await page.evaluate(() => {
      const header = document.querySelector('header')!
      const logo = header.querySelector('a[href]')!
      const desktopNav = header.querySelector<HTMLElement>(':scope > nav')!
      const desktopLinks = [...desktopNav.querySelectorAll<HTMLAnchorElement>(':scope > a')]
      const mobileLinks = [...header.querySelectorAll<HTMLAnchorElement>('#mobile-menu nav a')]
      const allNavItems = [...desktopLinks, ...desktopNav.querySelectorAll<HTMLElement>('a[data-switch-locale], button[aria-pressed]')]
      const tops = allNavItems.map((el) => Math.round(el.getBoundingClientRect().top))
      return {
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        navOverflow: desktopNav.scrollWidth - desktopNav.clientWidth,
        logoRight: Math.round(logo.getBoundingClientRect().right),
        navLeft: Math.round(desktopNav.getBoundingClientRect().left),
        desktopHrefs: desktopLinks.map((a) => a.getAttribute('href')),
        mobileHrefs: mobileLinks.map((a) => a.getAttribute('href')),
        wrappedLinks: desktopLinks.filter((a) => a.getClientRects().length > 1).length,
        distinctTops: new Set(tops).size,
      }
    })

    const prefix = path === '/' ? '/' : '/es'
    const expected = [`${prefix}#work`, `${prefix}#experience`, `${prefix}#about`, `${prefix}#contact`]
    expect(metrics.desktopHrefs).toEqual(expected)
    expect(metrics.mobileHrefs).toEqual(expected)
    expect(metrics.overflow).toBeLessThanOrEqual(0)
    expect(metrics.navOverflow).toBeLessThanOrEqual(0)
    expect(metrics.logoRight).toBeLessThan(metrics.navLeft)
    expect(metrics.wrappedLinks).toBe(0)
    expect(metrics.distinctTops).toBe(1)
    await context.close()
  })

  it.each(['/', '/es'])('%s: aria-current sigue la sección visible (focus marca Experiencia; hero ninguno)', async (path) => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' })
    const page = await context.newPage()
    await page.goto(base + path)
    await page.waitForLoadState('networkidle')

    const readActive = () =>
      page.evaluate(() => {
        const desktop = [...document.querySelectorAll<HTMLAnchorElement>('header > nav > a[aria-current="true"]')]
        const mobile = [...document.querySelectorAll<HTMLAnchorElement>('#mobile-menu nav a[aria-current="true"]')]
        return {
          desktop: desktop.map((a) => a.getAttribute('href')),
          mobile: mobile.map((a) => a.getAttribute('href')),
          underline: desktop[0] ? getComputedStyle(desktop[0]).textDecorationLine : null,
        }
      })

    expect(await readActive()).toEqual({ desktop: [], mobile: [], underline: null })

    const prefix = path === '/' ? '/' : '/es'
    const cases: [string, string][] = [
      ['work', `${prefix}#work`],
      ['experience', `${prefix}#experience`],
      ['focus', `${prefix}#experience`],
      ['about', `${prefix}#about`],
      ['contact', `${prefix}#contact`],
    ]
    for (const [sectionId, expectedHref] of cases) {
      await page.evaluate((id) => document.getElementById(id)!.scrollIntoView({ behavior: 'instant', block: 'center' }), sectionId)
      await page.waitForFunction(
        (href) => document.querySelector('header > nav > a[aria-current="true"]')?.getAttribute('href') === href,
        expectedHref,
      )
      const state = await readActive()
      expect(state.desktop, sectionId).toEqual([expectedHref])
      expect(state.mobile, sectionId).toEqual([expectedHref])
      expect(state.underline, sectionId).toContain('underline')
    }
    await context.close()
  })

  it('fuera de la home ningún enlace de la cabecera tiene aria-current', async () => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } })
    const page = await context.newPage()
    for (const path of [`/projects/${slug}`, `/es/projects/${slug}`, '/es/no-existe']) {
      await page.goto(base + path)
      await page.waitForLoadState('networkidle')
      const count = await page.locator('header > nav > a[aria-current], #mobile-menu nav a[aria-current]').count()
      expect(count, path).toBe(0)
    }
    await context.close()
  })
})

// El dado del pie: enlace a HexCompass (otra aplicación del mismo dominio)
describe.each(themes)('dado del pie en tema %s', (theme) => {
  const open = async (path: string, width: number, reducedMotion: 'reduce' | 'no-preference') => {
    const context = await browser.newContext({ viewport: { width, height: 800 }, reducedMotion })
    await context.addInitScript((t) => localStorage.setItem('theme', t), theme)
    const page = await context.newPage()
    await page.goto(base + path)
    await page.waitForLoadState('networkidle')
    await page.evaluate(() => document.fonts.ready)
    const die = page.locator('footer a').last()
    await die.scrollIntoViewIfNeeded()
    return { context, page, die }
  }
  const look = (die: import('playwright-core').Locator) =>
    die.evaluate((a) => ({
      color: getComputedStyle(a).color,
      rotate: getComputedStyle(a.querySelector('svg')!).rotate,
      name: getComputedStyle(a.querySelector('span')!).opacity,
    }))

  it.each([
    ['/', 'https://vpelaez.com/hexcompass/', 'HexCompass, tabletop RPG tools (opens in a new tab)'],
    ['/es', 'https://vpelaez.com/hexcompass/es/', 'HexCompass, herramientas de rol (se abre en otra pestaña)'],
  ])('%s: enlace en el idioma, en pestaña nueva y con 44 px; el foco muestra el nombre y gira', async (path, href, label) => {
    const { context, page, die } = await open(path, 1280, 'no-preference')
    expect(await die.getAttribute('href')).toBe(href)
    expect(await die.getAttribute('target')).toBe('_blank')
    expect(await die.getAttribute('aria-label')).toBe(label)
    const box = (await die.boundingBox())!
    expect([box.width, box.height]).toEqual([44, 44])
    const rest = await look(die)
    expect(rest).toMatchObject({ rotate: 'none', name: '0' })
    // Por qué: se llega con el teclado para que se aplique :focus-visible
    await page.locator('footer a').first().focus()
    await page.keyboard.press('Tab')
    await page.waitForTimeout(800)
    const focused = await look(die)
    expect(focused).toMatchObject({ rotate: '360deg', name: '1' })
    expect(focused.color).not.toBe(rest.color)
    expect(await die.evaluate((a) => getComputedStyle(a).outlineStyle)).toBe('solid')
    await context.close()
  })

  it('con prefers-reduced-motion muestra el nombre sin girar', async () => {
    const { context, die } = await open('/', 1280, 'reduce')
    await die.hover()
    expect(await look(die)).toMatchObject({ rotate: 'none', name: '1' })
    await context.close()
  })

  it.each(['/', '/es'])('%s: a 320 y 360px el pie no desborda y el nombre cabe en pantalla', async (path) => {
    for (const width of [320, 360]) {
      const { context, page, die } = await open(path, width, 'reduce')
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      expect(overflow, `${width}`).toBeLessThanOrEqual(0)
      const name = (await die.locator('span').boundingBox())!
      expect(name.x, `${width}`).toBeGreaterThanOrEqual(0)
      expect(name.x + name.width, `${width}`).toBeLessThanOrEqual(width)
      // A 360px el dado ocupa el hueco de la fila de «Built with»: el pie no gana una fila
      if (width === 360) {
        const builtWith = (await page.locator('footer p').last().boundingBox())!
        expect((await die.boundingBox())!.y).toBe(builtWith.y)
      }
      await context.close()
    }
  })
})

describe('dado del pie: barrido de anchos', () => {
  // Por qué cada 10px: el ancho donde el pie cambia de filas depende del texto de cada idioma
  it.each(['/', '/es'])('%s: de 320 a 1300px el dado queda a la derecha, su nombre en pantalla y las filas justificadas', async (path) => {
    const context = await browser.newContext({ viewport: { width: 320, height: 800 }, reducedMotion: 'reduce' })
    const page = await context.newPage()
    await page.goto(base + path)
    await page.waitForLoadState('networkidle')
    await page.evaluate(() => document.fonts.ready)
    const bad: string[] = []
    for (let width = 320; width <= 1300; width += 10) {
      await page.setViewportSize({ width, height: 800 })
      const problems = await page.locator('footer').evaluate((footer) => {
        const style = getComputedStyle(footer)
        const box = footer.getBoundingClientRect()
        const left = box.left + parseFloat(style.paddingLeft)
        const right = box.right - parseFloat(style.paddingRight)
        const near = (a: number, b: number) => Math.abs(a - b) < 1
        const items = [...footer.children].map((el) => el.getBoundingClientRect())
        const die = items.at(-1)!
        const name = footer.querySelector('a:last-child span')!.getBoundingClientRect()
        const found: string[] = []
        if (!near(die.right, right)) found.push('die not on the right')
        if (name.left < 0 || name.right > document.documentElement.clientWidth) found.push('name off screen')
        for (const top of new Set(items.map((r) => r.top))) {
          const row = items.filter((r) => r.top === top)
          if (row.length < 2) continue
          const gaps = row.slice(1).map((r, i) => r.left - row[i]!.right)
          if (!near(row[0]!.left, left) || !near(row.at(-1)!.right, right) || !gaps.every((g) => near(g, gaps[0]!))) found.push('row not justified')
        }
        return found
      })
      bad.push(...problems.map((p) => `${width}px: ${p}`))
    }
    expect(bad).toEqual([])
    await context.close()
  })
})

describe('Sobre mí, Enfoque y ticker', () => {
  it.each(themes)('titular de Sobre mí con fondo sólido bg-bg y sin text-shadow en tema %s', async (theme) => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } })
    await context.addInitScript((t) => localStorage.setItem('theme', t), theme)
    const page = await context.newPage()
    await page.goto(base + '/')
    await page.waitForLoadState('networkidle')
    await page.evaluate(() => document.fonts.ready)

    const info = await page.evaluate(() => {
      const bodyBg = getComputedStyle(document.body).backgroundColor
      const h2 = document.getElementById('about-title')!
      const lines = [...h2.querySelectorAll<HTMLElement>(':scope > span[aria-hidden="true"] > span')].map((el) => {
        const cs = getComputedStyle(el)
        return { bg: cs.backgroundColor, zIndex: cs.zIndex, pos: cs.position, width: el.getBoundingClientRect().width }
      })
      return { bodyBg, textShadow: getComputedStyle(h2).textShadow, lines, h2ContainerWidth: h2.parentElement!.getBoundingClientRect().width }
    })

    expect(info.textShadow).toBe('none')
    expect(info.lines).toHaveLength(3)
    for (const line of info.lines) {
      expect(line.bg).toBe(info.bodyBg)
      expect(line.width).toBeLessThan(info.h2ContainerWidth)
    }
    expect(info.lines[2]!.pos).toBe('relative')
    expect(Number(info.lines[2]!.zIndex)).toBeGreaterThanOrEqual(1)
    await context.close()
  })

  it.each([320, 360])('el punto de disponibilidad mide 10x10 px a %ipx', async (width) => {
    const context = await browser.newContext({ viewport: { width, height: 900 } })
    const page = await context.newPage()
    await page.goto(base + '/')
    await page.waitForLoadState('networkidle')

    const dot = await page.evaluate(() => {
      const el = document.querySelector<HTMLElement>('[data-testid="portrait-tag"] i')!
      const r = el.getBoundingClientRect()
      return { offsetW: el.offsetWidth, offsetH: el.offsetHeight, rectW: r.width, rectH: r.height }
    })

    expect(dot.offsetW).toBe(10)
    expect(dot.offsetH).toBe(10)
    expect(Math.abs(dot.rectW - dot.rectH)).toBeLessThanOrEqual(0.1)
    await context.close()
  })

  it.each([
    ['/', ['BACKEND & DATA', 'FRONTEND & UI', 'DELIVERY & QUALITY']],
    ['/es', ['BACKEND Y DATOS', 'FRONTEND Y UI', 'ENTREGA Y CALIDAD']],
  ])('%s: columnas de Enfoque en orden backend, frontend, delivery y ticker empieza por NestJS', async (path, expectedCols) => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } })
    const page = await context.newPage()
    await page.goto(base + path)
    await page.waitForLoadState('networkidle')
    await page.evaluate(() => document.fonts.ready)

    const metrics = await page.evaluate(() => {
      const cols = [...document.querySelectorAll('#focus h3')].map((h) => h.textContent?.trim())
      const uls = [...document.querySelectorAll<HTMLElement>('div.bg-field ul')]
      const lis = [...uls[0]!.querySelectorAll<HTMLLIElement>('li')]
      const pairs = lis.slice(0, -1).map((li, i) => {
        const span = li.querySelector('span')!
        const nextSpan = lis[i + 1]!.querySelector('span')!
        const cs = getComputedStyle(li)
        const spanCs = getComputedStyle(span)
        const afterW = parseFloat(getComputedStyle(li, '::after').width)
        const gap = parseFloat(cs.columnGap)
        const mr = parseFloat(spanCs.marginRight)
        const visualTextEnd = span.getBoundingClientRect().right + mr
        const diamondCenter = visualTextEnd + gap + afterW / 2
        const diamondHalf = (afterW * Math.SQRT2) / 2
        const leftSpace = diamondCenter - diamondHalf - visualTextEnd
        const rightSpace = nextSpan.getBoundingClientRect().left - (diamondCenter + diamondHalf)
        return Math.abs(leftSpace - rightSpace)
      })
      return {
        cols,
        firstTicker: lis[0]?.textContent?.trim(),
        ulWidths: uls.map((u) => u.getBoundingClientRect().width),
        maxDiff: Math.max(...pairs),
      }
    })

    expect(metrics.cols).toEqual(expectedCols)
    expect(metrics.firstTicker).toBe('NestJS')
    expect(Math.abs(metrics.ulWidths[0]! - metrics.ulWidths[1]!)).toBeLessThanOrEqual(0.5)
    expect(metrics.maxDiff).toBeLessThanOrEqual(1)
    await context.close()
  })
})
