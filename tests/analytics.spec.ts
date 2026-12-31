import { chromium } from 'playwright-core'
import type { Browser, BrowserContext, Page, Route } from 'playwright-core'
import type { Server } from 'node:http'
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import { site } from '../app/config/site'
import { projects } from '../app/data/projects'
import { OFFLINE_ARGS } from './helpers/offline'
import { serveStatic } from './helpers/static-server'

// Requiere `npm run generate` previo (script test:a11y) y Edge instalado.
// https://vpelaez.com se sirve desde el build local (así location.hostname es el real) y el servidor de
// estadísticas se sustituye por un doble: nada sale a la red.
const SITE = new URL(site.url).origin
const STATS = new URL(site.analytics.src).origin
const slug = projects[0]!.slug

// La misma cabecera que pone nginx en producción
const CSP =
  "default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://stats.vpelaez.com; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self' https://stats.vpelaez.com; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'"

// Doble del rastreador: imita lo documentado (atributos data-*, una vista al cargar y otra cuando
// pushState/replaceState cambian la URL ya normalizada)
type Tracker = 'works' | 'throws' | 'rejects'

const makeStub = (immediate: boolean, tracker: Tracker) => `(() => {
  const script = document.currentScript
  const data = (name) => script.getAttribute('data-' + name)
  const website = data('website-id')
  const domains = (data('domains') || '').split(',').map((d) => d.trim()).filter(Boolean)
  const normalize = (raw) => {
    const url = new URL(raw, location.href)
    if (data('exclude-hash') === 'true') url.hash = ''
    if (data('exclude-search') === 'true') url.search = ''
    return url.toString()
  }
  let current = normalize(location.href)
  const send = (event) => {
    if (domains.length && !domains.includes(location.hostname)) return
    fetch(new URL(script.src).origin + '/api/send', {
      method: 'POST',
      keepalive: true,
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ type: 'event', payload: { website, hostname: location.hostname, url: current, ...event } }),
    })
  }
  window.umami = {
    track: (name, data) => {
      if ('${tracker}' === 'throws') throw new Error('tracker failure')
      if ('${tracker}' === 'rejects') return Promise.reject(new Error('tracker failure'))
      send({ name, data })
    },
  }
  for (const method of ['pushState', 'replaceState']) {
    const original = history[method]
    history[method] = function (state, title, url) {
      original.apply(this, [state, title, url])
      if (!url) return
      const next = normalize(url)
      if (next === current) return
      current = next
      send()
    }
  }
  if (${immediate}) send()
  else if (document.readyState === 'complete') send()
  else addEventListener('load', () => send())
})()`

const cors = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'POST, OPTIONS',
  'access-control-allow-headers': '*',
}

let browser: Browser
let server: Server
let base = ''
let open: BrowserContext | undefined

beforeAll(async () => {
  ;({ url: base, server } = await serveStatic('.output/public'))
  browser = await chromium.launch({ channel: 'msedge', args: OFFLINE_ARGS })
})

afterEach(async () => {
  await open?.close()
  open = undefined
})

afterAll(async () => {
  await browser?.close()
  server?.close()
})

async function visit({ scriptFails = false, scriptHangs = false, scriptImmediate = false, tracker = 'works' as Tracker } = {}) {
  const context = (open = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' }))
  const scripts: string[] = []
  const views: { website: string; hostname: string; url: string }[] = []
  const events: { name: string; data?: Record<string, string> }[] = []
  const external: string[] = []
  const problems: string[] = []
  // Peticiones del rastreador que se dejan sin respuesta: la prueba las corta al acabar
  const hung: Route[] = []

  // La primera ruta registrada es la última en mirarse: recoge todo lo que no sea local
  await context.route('**/*', (route) => {
    const url = route.request().url()
    if (url.startsWith(base)) return route.continue()
    external.push(url)
    return route.abort()
  })
  await context.route(`${SITE}/**`, async (route) => {
    const { pathname, search } = new URL(route.request().url())
    const response = await fetch(base + pathname + search)
    const headers: Record<string, string> = { 'content-type': response.headers.get('content-type')! }
    if (headers['content-type']!.startsWith('text/html')) headers['content-security-policy'] = CSP
    await route.fulfill({ status: response.status, headers, body: Buffer.from(await response.arrayBuffer()) })
  })
  await context.route(`${STATS}/**`, async (route) => {
    const request = route.request()
    const { pathname } = new URL(request.url())
    if (pathname === '/script.js') {
      scripts.push(request.url())
      if (scriptFails) return route.abort()
      if (scriptHangs) return void hung.push(route)
      return route.fulfill({ status: 200, contentType: 'application/javascript', headers: cors, body: makeStub(scriptImmediate, tracker) })
    }
    if (pathname === '/api/send') {
      if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors })
      const { payload } = request.postDataJSON() as { payload: (typeof views)[number] & { name?: string; data?: Record<string, string> } }
      if (payload.name) events.push({ name: payload.name, ...(payload.data && { data: payload.data }) })
      else views.push(payload)
      return route.fulfill({ status: 200, contentType: 'application/json', headers: cors, body: '{}' })
    }
    external.push(request.url())
    return route.abort()
  })

  await context.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', (e) => console.error(`CSP violation: ${e.violatedDirective} ${e.blockedURI}`))
  })
  const page = await context.newPage()
  page.on('pageerror', (error) => problems.push(error.message))
  page.on('console', (message) => {
    if (/Content Security Policy|CSP violation/i.test(message.text())) problems.push(message.text())
  })
  return { page, scripts, views, events, external, problems, hung }
}

// Espera a que la app termine y deja un margen para que llegue cualquier envío de más
async function settle(page: Page) {
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(500)
}

describe('statistics tracker', () => {
  it('one page view at load and one more on navigating to a project, without CSP errors', async () => {
    const { page, scripts, views, external, problems } = await visit()
    await page.goto(`${SITE}/`)
    await settle(page)
    expect(scripts).toEqual([site.analytics.src])
    expect(views).toEqual([{ website: site.analytics.websiteId, hostname: 'vpelaez.com', url: `${SITE}/` }])

    await page.locator(`main a[href="/projects/${slug}"]`).first().click()
    await page.waitForURL(`${SITE}/projects/${slug}`)
    await settle(page)
    expect(views.map((v) => v.url)).toEqual([`${SITE}/`, `${SITE}/projects/${slug}`])
    expect(scripts).toHaveLength(1)
    expect(external).toEqual([])
    expect(problems).toEqual([])
  })

  it('arriving at /#work counts once and section links count nothing', async () => {
    const { page, views, problems } = await visit()
    await page.goto(`${SITE}/#work`)
    await page.waitForFunction(() => document.activeElement?.id === 'work')
    await settle(page)
    expect(views.map((v) => v.url)).toEqual([`${SITE}/`])

    for (const id of ['experience', 'contact', 'work']) {
      await page.locator(`nav a[href$="#${id}"]`).first().click()
      await page.waitForFunction((i) => document.activeElement?.id === i, id)
    }
    await settle(page)
    expect(views).toHaveLength(1)
    expect(problems).toEqual([])
  })

  it.each(['?utm_source=x', '?gclid=x', '?fbclid=x'])('arriving at /%s counts once', async (query) => {
    const { page, views, external, problems } = await visit()
    await page.goto(`${SITE}/${query}`)
    await settle(page)
    expect(views).toEqual([{ website: site.analytics.websiteId, hostname: 'vpelaez.com', url: `${SITE}/` }])
    expect(external).toEqual([])
    expect(problems).toEqual([])
  })

  it.each(['/', '/#work', '/?utm_source=x', '/?gclid=x', '/?fbclid=x'])(
    'arriving at %s counts once when the tracker script runs immediately',
    async (path) => {
      const { page, views, external, problems } = await visit({ scriptImmediate: true })
      await page.goto(`${SITE}${path}`)
      await settle(page)
      expect(views).toEqual([{ website: site.analytics.websiteId, hostname: 'vpelaez.com', url: `${SITE}/` }])
      expect(external).toEqual([])
      expect(problems).toEqual([])
    },
  )

  it('sends nothing from another hostname', async () => {
    const { page, scripts, views, external } = await visit()
    await page.goto(`${base}/`)
    await settle(page)
    await page.locator(`main a[href="/projects/${slug}"]`).first().click()
    await page.waitForURL(`${base}/projects/${slug}`)
    await settle(page)
    expect(scripts).toHaveLength(1)
    expect(views).toEqual([])
    expect(external).toEqual([])
  })

  it('the site still works if the tracker fails to load', async () => {
    const { page, scripts, views, problems } = await visit({ scriptFails: true })
    await page.goto(`${SITE}/`)
    await settle(page)
    expect(await page.locator('h1').isVisible()).toBe(true)
    await page.locator(`main a[href="/projects/${slug}"]`).first().click()
    await page.waitForURL(`${SITE}/projects/${slug}`)
    await page.locator('h1').waitFor()
    expect(scripts).toHaveLength(1)
    expect(views).toEqual([])
    expect(problems).toEqual([])
  })

  it('the app mounts and reacts while the tracker request never answers', async () => {
    const { page, hung, problems } = await visit({ scriptHangs: true })
    // Ni `load` ni `networkidle`: no llegan mientras la petición siga abierta
    await page.goto(`${SITE}/`, { waitUntil: 'commit' })
    const toggle = page.locator('header button[aria-pressed]').first()
    // El botón ya viene en el HTML, pero solo responde con la app montada: se pulsa hasta que cambie el tema
    await expect
      .poll(
        async () => {
          const theme = () => page.evaluate(() => document.documentElement.getAttribute('data-theme'))
          if ((await theme()) !== 'dark') await toggle.click({ timeout: 1000 })
          return theme()
        },
        { timeout: 5000, interval: 200 },
      )
      .toBe('dark')
    expect(hung).toHaveLength(1)
    expect(problems).toEqual([])
    await hung[0]!.abort()
  })
})

// Pulsa un enlace o botón y devuelve si la app canceló la acción por defecto. La prueba la cancela después, para
// no salir a la red ni abrir el programa de correo (salvo en las descargas y la navegación interna)
async function press(page: Page, selector: string, { follow = false } = {}) {
  await page.evaluate((keep) => {
    window.addEventListener(
      'click',
      (event) => {
        document.body.dataset.prevented = String(event.defaultPrevented)
        if (!keep) event.preventDefault()
      },
      { once: true },
    )
  }, follow)
  await page.locator(selector).first().click()
  return page.evaluate(() => document.body.dataset.prevented === 'true')
}

async function downloadCv(page: Page, selector: string) {
  const download = page.waitForEvent('download')
  expect(await press(page, selector, { follow: true })).toBe(false)
  return (await download).suggestedFilename()
}

const gearflow = projects.find((p) => p.links.apiDocs)!
const card = (href: string) => `#work a[href="${href}"]`

describe('statistics events', () => {
  it.each([
    ['/', 'en'],
    ['/es', 'es'],
  ])('%s counts CV downloads from the hero and the contact section, and they download', async (path, language) => {
    const { page, events, problems } = await visit()
    await page.goto(`${SITE}${path}`)
    await settle(page)
    const file = `victor-pelaez-fullstack-${language}.pdf`
    for (const section of ['#top', '#contact']) {
      expect(await downloadCv(page, `${section} a[download]`)).toBe(file)
    }
    await settle(page)
    expect(events).toEqual([
      { name: 'cv-download', data: { language } },
      { name: 'cv-download', data: { language } },
    ])
    expect(problems).toEqual([])
  })

  it('counts email, copy, LinkedIn and GitHub in the contact section', async () => {
    const { page, events, problems } = await visit()
    await page.goto(`${SITE}/`)
    await settle(page)
    for (const selector of [
      `#contact a[href="mailto:${site.email}"]`,
      '#contact button',
      `#contact a[href="${site.linkedin}"]`,
      `#contact a[href="${site.github}"]`,
    ]) {
      expect(await press(page, selector)).toBe(false)
    }
    await settle(page)
    expect(events).toEqual([
      { name: 'contact-email', data: { method: 'link' } },
      { name: 'contact-email', data: { method: 'copy' } },
      { name: 'contact-linkedin' },
      { name: 'contact-github' },
    ])
    expect(problems).toEqual([])
  })

  it.each([
    ['card', '/', '#work'],
    ['page', `/projects/${gearflow.slug}`, 'main'],
  ])('counts demo, API docs and GitHub with the project from the project %s', async (_, path, scope) => {
    const { page, events, problems } = await visit()
    await page.goto(`${SITE}${path}`)
    await settle(page)
    const { live, apiDocs, github } = gearflow.links
    for (const href of [live, apiDocs, github]) {
      expect(await press(page, `${scope} a[href="${href}"]`)).toBe(false)
    }
    await settle(page)
    const data = { project: gearflow.slug }
    expect(events).toEqual([
      { name: 'project-demo', data },
      { name: 'project-api-docs', data },
      { name: 'project-github', data },
    ])
    expect(problems).toEqual([])
  })

  it.each([
    ['is missing', { scriptFails: true }],
    ['throws', { tracker: 'throws' as const }],
    ['rejects', { tracker: 'rejects' as const }],
  ])('links and buttons still work when the tracker %s', async (_, options) => {
    const { page, events, problems } = await visit(options)
    await page.goto(`${SITE}/`)
    await settle(page)
    expect(await downloadCv(page, '#top a[download]')).toBe('victor-pelaez-fullstack-en.pdf')
    expect(await press(page, `#contact a[href="mailto:${site.email}"]`)).toBe(false)
    expect(await press(page, '#contact button')).toBe(false)
    // El botón responde: copiado o, sin permiso de portapapeles, el aviso de fallo
    await expect.poll(() => page.locator('#contact [data-testid="status"]').textContent()).not.toBe('')
    const popup = page.waitForEvent('popup')
    await page.locator(card(gearflow.links.github!)).click()
    await (await popup).close()
    await page.locator(`main a[href="/projects/${slug}"]`).first().click()
    await page.waitForURL(`${SITE}/projects/${slug}`)
    await settle(page)
    expect(events).toEqual([])
    expect(problems).toEqual([])
  })
})
