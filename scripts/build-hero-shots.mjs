// Genera las miniaturas del fondo del hero en public/images/hero/ (560 px de ancho, webp).
// Uso: npm run build:hero-shots (a mano; los ficheros generados se commitean).
// Por qué sin sharp: no es dependencia; se reescala con el Edge instalado (canvas) vía playwright-core.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { chromium } from 'playwright-core'

const root = resolve(import.meta.dirname, '..')
// Por qué 560 px: la miniatura se ve a ~230 px en móvil y ~500 px en escritorio; con menos ancho Lighthouse avisa de imagen de baja resolución.
// Por qué calidad baja: el CSS la desenfoca 14 px, así que el detalle fino no se ve y se ahorran bytes.
const WIDTH = 560
const QUALITY = 0.2
// Cada nombre es un fichero de public/images/projects/<nombre>.jpg. Debe coincidir con HERO_SHOTS de app/utils/heroShots.ts
const names = [
  'compendium-1',
  'compendium-2',
  'compendium-3',
  'compendium-4',
  'gearflow-playground',
  'hnospelaez-1',
  'oasis-climb-ui-1',
  'oasis-climb-ui-2',
  'oasis-climb-ui-3',
  'oasis-climb-ui-4',
]

const outDir = join(root, 'public', 'images', 'hero')
mkdirSync(outDir, { recursive: true })

const browser = await chromium.launch({ channel: 'msedge' })
try {
  const page = await browser.newPage()
  for (const name of names) {
    const src = `data:image/jpeg;base64,${readFileSync(join(root, 'public', 'images', 'projects', `${name}.jpg`)).toString('base64')}`
    const webp = await page.evaluate(
      async ({ src, width, quality }) => {
        const img = new Image()
        img.src = src
        await img.decode()
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = Math.round((img.naturalHeight * width) / img.naturalWidth)
        const ctx = canvas.getContext('2d')
        ctx.imageSmoothingQuality = 'high'
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        return { data: canvas.toDataURL('image/webp', quality).split(',')[1], h: canvas.height }
      },
      { src, width: WIDTH, quality: QUALITY },
    )
    const buf = Buffer.from(webp.data, 'base64')
    writeFileSync(join(outDir, `${name}.webp`), buf)
    console.log(`${name}.webp ${WIDTH}x${webp.h} ${buf.length} B`)
  }
} finally {
  await browser.close()
}
