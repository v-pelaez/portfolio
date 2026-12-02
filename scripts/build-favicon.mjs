// Genera public/favicon.svg, public/favicon.ico (32 px) y public/apple-touch-icon.png (180 px): monograma VP.
// Uso: npm run build:favicon [-- --preview <dir>] (a mano; no forma parte de generate ni de CI).
// Las letras se convierten a <path> (el SVG no lleva fuentes): subset-font fija los ejes de la
// fuente variable (harfbuzz) y opentype.js saca el trazado. Los PNG se rasterizan con el Edge
// instalado (playwright-core, channel 'msedge'). Unbounded sale de node_modules si existe y, si no,
// se baja el tarball con `npm pack` a un directorio temporal (como build-og-image.mjs).
import { execFileSync, execSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { chromium } from 'playwright-core'
import opentype from 'opentype.js'
import subsetFont from 'subset-font'

const root = resolve(import.meta.dirname, '..')
const pub = join(root, 'public')
const previewIdx = process.argv.indexOf('--preview')
const previewDir = previewIdx > -1 ? resolve(process.argv[previewIdx + 1]) : null

// Paletas (los literales solo viven aquí). V: --fg en claro, --display en oscuro.
const light = { bg: '#fbf1c7', p: '#e03a1e', v: '#1d2021' }
const dark = { bg: '#1d2021', p: '#8ec07c', v: '#fe8019' }

function unboundedFile() {
  const local = join(root, 'node_modules/@fontsource-variable/unbounded/files/unbounded-latin-wght-normal.woff2')
  if (existsSync(local)) return local
  const dir = mkdtempSync(join(tmpdir(), 'favicon-unbounded-'))
  const tgz = execSync('npm pack @fontsource-variable/unbounded --silent', { cwd: dir, encoding: 'utf8' }).trim()
  execFileSync('tar', ['xzf', tgz], { cwd: dir })
  return join(dir, 'package/files/unbounded-latin-wght-normal.woff2')
}

// Instancia la fuente con los ejes fijados y devuelve el path SVG de `text` en (x, y) con `size`.
async function glyphPath(file, axes, text, x, y, size) {
  const ttf = await subsetFont(readFileSync(file), text, { targetFormat: 'truetype', variationAxes: axes })
  const font = opentype.parse(ttf.buffer.slice(ttf.byteOffset, ttf.byteOffset + ttf.byteLength))
  return font.getPath(text, x, y, size).toPathData(2)
}

const fraunces = join(root, 'node_modules/@fontsource-variable/fraunces/files/fraunces-latin-full-italic.woff2')
const pathP = await glyphPath(fraunces, { opsz: 144, wght: 560, SOFT: 0, WONK: 1 }, 'P', 19, 59, 66)
const pathV = await glyphPath(unboundedFile(), { wght: 800 }, 'V', 4, 30, 26)

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
<style>
.bg{fill:${light.bg}}.p{fill:${light.p}}.v{fill:${light.v}}
@media (prefers-color-scheme: dark){.bg{fill:${dark.bg}}.p{fill:${dark.p}}.v{fill:${dark.v}}}
</style>
<rect class="bg" width="64" height="64" rx="12"/>
<path class="p" transform="rotate(-4 36 36)" d="${pathP}"/>
<path class="v" d="${pathV}"/>
</svg>
`
writeFileSync(join(pub, 'favicon.svg'), svg)

// Variante fija (colores literales, sin media query) para rasterizar; `square` quita las esquinas (apple-touch-icon).
const fixed = (c, rx) => svg.replace(/<style>[\s\S]*?<\/style>\n/, '')
  .replace('class="bg"', `fill="${c.bg}"`).replace('class="p"', `fill="${c.p}"`).replace('class="v"', `fill="${c.v}"`)
  .replace('rx="12"', `rx="${rx}"`)

const browser = await chromium.launch({ channel: 'msedge' })
async function png(markup, size) {
  const page = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 })
  await page.setContent(`<style>html,body{margin:0;background:transparent}svg{display:block;width:${size}px;height:${size}px}</style>${markup}`)
  const buf = await page.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: size, height: size } })
  await page.close()
  return buf
}

try {
  const ico32 = await png(fixed(light, 12), 32)
  // ICO con una sola imagen PNG incrustada (válido desde Vista): cabecera 6 B + entrada 16 B + datos.
  const head = Buffer.alloc(22)
  head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(1, 4)
  head[6] = 32; head[7] = 32; head.writeUInt16LE(1, 10); head.writeUInt16LE(32, 12)
  head.writeUInt32LE(ico32.length, 14); head.writeUInt32LE(22, 18)
  writeFileSync(join(pub, 'favicon.ico'), Buffer.concat([head, ico32]))
  // iOS redondea solo: icono a sangre (rx 0) y sin transparencia.
  writeFileSync(join(pub, 'apple-touch-icon.png'), await png(fixed(light, 0), 180))
  if (previewDir) {
    mkdirSync(previewDir, { recursive: true })
    for (const [name, c] of [['light', light], ['dark', dark]]) {
      for (const s of [16, 64]) writeFileSync(join(previewDir, `fav-${name}-${s}.png`), await png(fixed(c, 12), s))
    }
  }
} finally {
  await browser.close()
}
console.log(`wrote ${pub}/favicon.{svg,ico} and apple-touch-icon.png`)
