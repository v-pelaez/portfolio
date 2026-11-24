// Genera public/og-image.png (1200x630) con Edge headless. Uso: node scripts/og-image.mjs
// Las fuentes se incrustan en base64: Unbounded sale de node_modules si existe; si no, se baja
// el tarball con `npm pack` a un directorio temporal (sin añadirlo como dependencia del proyecto).
import { execFileSync, execSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const root = resolve(import.meta.dirname, '..')
const out = join(root, 'public', 'og-image.png')
const EDGE = process.env.EDGE_PATH ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'

// Paleta del tema (los valores literales solo viven aquí, no en el código de la app)
const palette = { bg: '#1d2021', headline: '#ff8a1a', crossed: '#2bffd5', fg: '#ebdbb2', muted: '#a89984' }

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
const fraunces = b64(join(root, 'node_modules/@fontsource-variable/fraunces/files/fraunces-latin-full-italic.woff2'))

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:'U';font-weight:100 900;src:url(data:font/woff2;base64,${unbounded}) format('woff2')}
@font-face{font-family:'F';font-style:italic;font-weight:100 900;src:url(data:font/woff2;base64,${fraunces}) format('woff2')}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:${palette.bg};color:${palette.fg};padding:64px 72px;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden}
h1{font-family:'U';font-weight:800;text-transform:uppercase;color:${palette.headline};font-size:92px;line-height:.98;letter-spacing:-.01em}
h1 .x{font-family:'F';font-style:italic;font-weight:300;text-transform:none;color:${palette.crossed};display:inline-block;font-size:1.55em;margin:0 .02em;transform:rotate(-4deg);font-variation-settings:'WONK' 1,'opsz' 144;line-height:.6}
.name{font-family:'U';font-weight:800;font-size:40px;text-transform:uppercase}
.role{font-family:'U';font-weight:500;font-size:24px;color:${palette.muted};margin-top:8px}
.foot{display:flex;justify-content:space-between;align-items:flex-end}
.dom{font-family:'U';font-weight:700;font-size:22px;color:${palette.crossed}}
</style></head><body>
<h1>Full-stack<br>TypeScript<br>Devel<span class="x">o</span>per</h1>
<div class="foot"><div><div class="name">Víctor Peláez</div><div class="role">Full-Stack TypeScript Developer</div></div><div class="dom">${domain}</div></div>
</body></html>`

const tmp = mkdtempSync(join(tmpdir(), 'og-html-'))
const htmlFile = join(tmp, 'og.html')
writeFileSync(htmlFile, html)
execFileSync(EDGE, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', `--screenshot=${out}`, '--window-size=1200,630', '--virtual-time-budget=3000', pathToFileURL(htmlFile).href], { stdio: 'ignore' })
console.log(`wrote ${out}`)
