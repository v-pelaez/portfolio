// Genera app/assets/fonts/fraunces-italic-latin.woff2: Fraunces cursiva reducida a lo que usa la web.
// Uso: npm run build:fonts (a mano; no forma parte de generate ni de CI; el fichero generado se commitea).
// Por qué: la fuente completa de @fontsource-variable/fraunces pesa ~150 KB y es la descarga más grande de cada
// página (el logo y la letra tachada de los titulares la necesitan al cargar). La web solo usa:
//   - cursiva (nunca redonda), pesos 300 (font-light) y 600 (font-semibold);
//   - los ejes opsz y WONK, pero nunca SOFT (siempre queda en su valor por defecto, 0);
//   - los caracteres de los textos, todos en latín básico, latín-1 y algo de puntuación.
// subset-font (harfbuzz) fija SOFT=0, limita wght a 300-600 y se queda solo con esos caracteres. El resultado
// se ve igual que la fuente completa y pesa ~56 KB. Los caracteres válidos son el `unicode-range` del
// @font-face de main.css (una sola fuente de verdad: tests/fonts.test.ts comprueba que los textos caben en él).
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import subsetFont from 'subset-font'

const root = resolve(import.meta.dirname, '..')
const source = join(root, 'node_modules/@fontsource-variable/fraunces/files/fraunces-latin-full-italic.woff2')
const out = join(root, 'app/assets/fonts/fraunces-italic-latin.woff2')

// Lee el unicode-range del @font-face de Fraunces en main.css y lo convierte en una lista de caracteres
const css = readFileSync(join(root, 'app/assets/css/main.css'), 'utf8')
const range = css.match(/@font-face\s*{[^}]*Fraunces Variable[^}]*}/)?.[0].match(/unicode-range:\s*([^;]+);/)?.[1]
if (!range) throw new Error('main.css no tiene un @font-face de Fraunces Variable con unicode-range')
let text = ''
for (const part of range.split(',')) {
  const [from, to = from] = part.trim().replace(/^U\+/i, '').split('-')
  for (let cp = parseInt(from, 16); cp <= parseInt(to, 16); cp++) text += String.fromCodePoint(cp)
}

const font = await subsetFont(readFileSync(source), text, {
  targetFormat: 'woff2',
  variationAxes: { SOFT: 0, wght: { min: 300, max: 600 } },
})
mkdirSync(join(root, 'app/assets/fonts'), { recursive: true })
writeFileSync(out, font)
console.log(`fraunces-italic-latin.woff2 ${font.length} B (${[...text].length} caracteres pedidos)`)
