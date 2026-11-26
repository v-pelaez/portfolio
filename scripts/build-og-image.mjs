// Genera public/og-image.png (1200x630): tarjeta tipográfica en claro, sin captura.
// Uso: npm run build:og-image (a mano; no forma parte de generate ni de CI).
// Conduce el Edge instalado con playwright-core (channel 'msedge', sin descargar navegador).
// Las fuentes se incrustan en base64 y no hace falta red al renderizar: Fraunces sale de
// node_modules; Unbounded sale de node_modules si existe y, si no, se baja el tarball con
// `npm pack` a un directorio temporal (sin añadirlo como dependencia).
import { execFileSync, execSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { chromium } from 'playwright-core'
// Node 24 quita los tipos de .ts; así la regla de la letra cruzada (O C G Q A S M W P) también cubre la tarjeta.
import { crossIndexOf, splitCrossed } from '../app/utils/crossedHeading.ts'

const root = resolve(import.meta.dirname, '..')
const out = join(root, 'public', 'og-image.png')

// Paleta de la tarjeta (los valores literales solo viven aquí, no en el código de la app)
const c = { bg: '#fbf1c7', fg: '#3c3836', muted: '#665c54', crossed: '#e03a1e', dot: '#00b894', bar: '#d65d0e' }

const siteSource = readFileSync(join(root, 'app/config/site.ts'), 'utf8')
const domain = /url:\s*'https?:\/\/([^']+)'/.exec(siteSource)?.[1] ?? 'example.com'

function unboundedFile() {
  const local = join(root, 'node_modules/@fontsource-variable/unbounded/files/unbounded-latin-wght-normal.woff2')
  if (existsSync(local)) return local
  const dir = mkdtempSync(join(tmpdir(), 'og-unbounded-'))
  const tgz = execSync('npm pack @fontsource-variable/unbounded --silent', { cwd: dir, encoding: 'utf8' }).trim()
  execFileSync('tar', ['xzf', tgz], { cwd: dir })
  return join(dir, 'package/files/unbounded-latin-wght-normal.woff2')
}

const b64 = (file) => readFileSync(file).toString('base64')
const unbounded = b64(unboundedFile())
const frauncesDir = join(root, 'node_modules/@fontsource-variable/fraunces/files')
const frauncesItalic = b64(join(frauncesDir, 'fraunces-latin-full-italic.woff2'))
const frauncesNormal = b64(join(frauncesDir, 'fraunces-latin-full-normal.woff2'))

// «PELÁEZ» con la P cruzada (siempre mayúscula)
const surname = 'PELÁEZ'
const { before, crossed, after } = splitCrossed(surname, crossIndexOf(surname, 'P'))

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:'U';font-weight:100 900;src:url(data:font/woff2;base64,${unbounded}) format('woff2')}
@font-face{font-family:'F';font-style:italic;font-weight:100 900;src:url(data:font/woff2;base64,${frauncesItalic}) format('woff2')}
@font-face{font-family:'F';font-style:normal;font-weight:100 900;src:url(data:font/woff2;base64,${frauncesNormal}) format('woff2')}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:${c.bg};color:${c.fg};padding:56px 72px 0;position:relative;overflow:hidden}
.kicker{font-family:'U';font-weight:600;font-size:17px;letter-spacing:.14em;color:${c.muted};display:flex;align-items:center;gap:14px}
.kicker i{width:14px;height:14px;border-radius:50%;background:${c.dot};display:block}
h1{font-family:'U';font-weight:800;font-size:158px;line-height:1.04;letter-spacing:-.02em;margin-top:20px;text-transform:uppercase}
h1 .x{font-family:'F';font-style:italic;font-weight:400;color:${c.crossed};text-transform:none;margin-right:.12em;font-size:1.45em;position:relative;top:.09em;font-variation-settings:'WONK' 1,'opsz' 144}
.role{font-family:'U';font-weight:600;font-size:26px;margin-top:26px}
.stack{font-family:'U';font-weight:400;font-size:19px;color:${c.muted};margin-top:10px}
.dom{position:absolute;right:72px;bottom:46px;font-family:'F';font-style:italic;font-weight:400;font-size:34px;color:${c.fg}}
.bar{position:absolute;left:0;right:0;bottom:0;height:18px;background:${c.bar}}
</style></head><body>
<div class="kicker"><i></i>AVAILABLE FOR HIRE · FULL-STACK TYPESCRIPT</div>
<h1>Víctor<br>${before}<span class="x">${crossed}</span>${after}</h1>
<div class="role">Full-stack TypeScript developer</div>
<div class="stack">TypeScript · Vue · Nuxt · Node.js · PostgreSQL</div>
<div class="dom">${domain}</div>
<div class="bar"></div>
</body></html>`

const browser = await chromium.launch({ channel: 'msedge' })
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })
  await page.setContent(html)
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: out })
} finally {
  await browser.close()
}
console.log(`wrote ${out}`)
