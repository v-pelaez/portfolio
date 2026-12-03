// Genera el retrato tramado de "Sobre mí" en public/images/about/ (580 y 1160 px de ancho, PNG, 4:5).
// Uso: npm run build:portrait (a mano; los ficheros generados se commitean).
// Lee scripts/portrait/portrait*.jpg: foto local, ignorada por git (la original no se publica).
// Por qué sin sharp: no es dependencia; se procesa con el Edge instalado (canvas) vía playwright-core.
// Por qué se tramado a cada tamaño final: un tramado reescalado después mezcla puntos y pierde el 1 bit.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { chromium } from 'playwright-core'

const root = resolve(import.meta.dirname, '..')
const srcDir = join(root, 'scripts', 'portrait')
const outDir = join(root, 'public', 'images', 'about')
const WIDTHS = [580, 1160]
// Recorte 4:5 de la cabeza al pecho: alto = 0,76 H, centro vertical al 42 % de H, centrado en horizontal
const CROP_HEIGHT = 0.76
const CROP_CENTER_Y = 0.42
// Niveles (l-18)/(232-18) y gamma 0,78
const BLACK = 18
const WHITE = 232
const GAMMA = 0.78
const INK = [0x1d, 0x20, 0x21]
const PAPER = [0xfb, 0xf1, 0xc7]

// En un clon limpio la carpeta no existe: la foto no está en el repo
const files = existsSync(srcDir) ? readdirSync(srcDir).filter((f) => /^portrait.*\.jpg$/i.test(f)).sort() : []
if (files.length === 0) throw new Error(`No hay scripts/portrait/portrait*.jpg en ${srcDir}`)
const file = files[0]
const src = `data:image/jpeg;base64,${readFileSync(join(srcDir, file)).toString('base64')}`

mkdirSync(outDir, { recursive: true })
const browser = await chromium.launch({ channel: 'msedge' })
try {
  const page = await browser.newPage()
  for (const width of WIDTHS) {
    const out = await page.evaluate(
      async ({ src, width, cfg }) => {
        const img = new Image()
        img.src = src
        await img.decode()
        const W = img.naturalWidth
        const H = img.naturalHeight
        let ch = cfg.cropHeight * H
        let cw = (ch * 4) / 5
        if (cw > W) {
          cw = W
          ch = (cw * 5) / 4
        }
        const sx = (W - cw) / 2
        const sy = Math.min(Math.max(cfg.centerY * H - ch / 2, 0), H - ch)
        const height = Math.round((width * 5) / 4)
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        ctx.imageSmoothingQuality = 'high'
        // Volteo horizontal
        ctx.translate(width, 0)
        ctx.scale(-1, 1)
        ctx.drawImage(img, sx, sy, cw, ch, 0, 0, width, height)
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        const px = ctx.getImageData(0, 0, width, height)
        const d = px.data
        const g = new Float32Array(width * height)
        for (let i = 0; i < g.length; i++) {
          const l = 0.2126 * d[i * 4] + 0.7152 * d[i * 4 + 1] + 0.0722 * d[i * 4 + 2]
          const n = Math.min(1, Math.max(0, (l - cfg.black) / (cfg.white - cfg.black)))
          g[i] = Math.pow(n, cfg.gamma) * 255
        }
        // Floyd–Steinberg a 1 bit
        for (let y = 0; y < height; y++) {
          for (let x = 0; x < width; x++) {
            const i = y * width + x
            const o = g[i]
            const v = o < 128 ? 0 : 255
            const e = o - v
            g[i] = v
            if (x + 1 < width) g[i + 1] += (e * 7) / 16
            if (y + 1 < height) {
              if (x > 0) g[i + width - 1] += (e * 3) / 16
              g[i + width] += (e * 5) / 16
              if (x + 1 < width) g[i + width + 1] += e / 16
            }
          }
        }
        for (let i = 0; i < g.length; i++) {
          const c = g[i] === 0 ? cfg.ink : cfg.paper
          d[i * 4] = c[0]
          d[i * 4 + 1] = c[1]
          d[i * 4 + 2] = c[2]
          d[i * 4 + 3] = 255
        }
        ctx.putImageData(px, 0, 0)
        return { data: canvas.toDataURL('image/png').split(',')[1], h: height }
      },
      { src, width, cfg: { cropHeight: CROP_HEIGHT, centerY: CROP_CENTER_Y, black: BLACK, white: WHITE, gamma: GAMMA, ink: INK, paper: PAPER } },
    )
    const buf = Buffer.from(out.data, 'base64')
    writeFileSync(join(outDir, `portrait-${width}.png`), buf)
    console.log(`portrait-${width}.png ${width}x${out.h} ${buf.length} B (from ${file})`)
  }
} finally {
  await browser.close()
}
