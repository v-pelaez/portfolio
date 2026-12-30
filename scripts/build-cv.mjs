// Genera public/cv/victor-pelaez-fullstack-{es,en}.pdf (A4) desde el CV de v-pelaez/my-cv.
// Uso: npm run build:cv (a mano; no forma parte de generate ni de CI). Los PDF se versionan.
// Necesita red y `gh` autenticado con acceso a my-cv. Conduce el Edge instalado con
// playwright-core (channel 'msedge', sin descargar navegador), como build-og-image.mjs.
//
// Privacidad: el HTML original (con teléfono y email personal) solo vive en memoria; nunca se
// escribe en el repo ni se imprime. Se sanea (scripts/cv/sanitize.mjs) y el script aborta si
// queda un teléfono o un email distinto de contact@vpelaez.com. ES es el HTML saneado; EN es
// scripts/cv/cv-fullstack.en.html, traducción a mano de la versión ya saneada.
//
// `--sanitized-out <ruta>` escribe además el HTML ES saneado en esa ruta (fuera del repo) para
// rehacer la traducción EN cuando cambie el commit fijado.
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { isAbsolute, join, relative, resolve, sep } from 'node:path'
import { chromium } from 'playwright-core'
import { findHtmlLeaks, sanitizeCv } from './cv/sanitize.mjs'

const REPO = 'v-pelaez/my-cv'
const FILE = 'cv_victor_pelaez_fullstack_ts-v3.html'
// Commit fijado: el CV publicado solo cambia cuando se cambia esta constante a propósito
const SHA = 'c6d579c'

const root = resolve(import.meta.dirname, '..')
const outDir = join(root, 'public', 'cv')
const enFile = join(import.meta.dirname, 'cv', 'cv-fullstack.en.html')

function fail(message) {
  console.error(`build-cv: ${message}`)
  process.exit(1)
}

function assertClean(label, html) {
  const leaks = findHtmlLeaks(html)
  // Solo el tipo y el número: el valor filtrado nunca se imprime
  if (leaks.length) fail(`${label} still contains: ${leaks.map((l) => `${l.kind} x${l.count}`).join(', ')}`)
}

function download() {
  try {
    return execFileSync(
      'gh',
      ['api', '-H', 'Accept: application/vnd.github.raw', `repos/${REPO}/contents/${FILE}?ref=${SHA}`],
      // stderr se descarta: un error de gh no debe volcar nada del contenido
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 10 * 1024 * 1024 },
    )
  } catch {
    return fail(`could not download ${FILE}@${SHA} from ${REPO} (is gh authenticated?)`)
  }
}

const ATS_CSS_OVERRIDE = `<style>
.candidate-name { letter-spacing: 0; }
.section-title {
  position: static;
  border-bottom: 1px solid var(--rule-subtle);
  border-image: linear-gradient(to right, var(--accent-teal) 26px, var(--rule-subtle) 26px) 1;
}
.section-title::after { content: none; }
</style>`

function patchAtsCss(html) {
  if (!html.includes('</head>')) fail('expected </head> in ES CV HTML to inject ATS CSS override')
  return html.replace('</head>', `${ATS_CSS_OVERRIDE}\n</head>`)
}

const es = patchAtsCss(sanitizeCv(download()))
assertClean('sanitised ES CV', es)

const dumpAt = process.argv.indexOf('--sanitized-out')
if (dumpAt !== -1) {
  const target = resolve(process.argv[dumpAt + 1] ?? fail('--sanitized-out needs a path'))
  // Fuera del repo: subir de nivel («..» o «../…») u otra unidad en Windows (relative devuelve una ruta absoluta).
  // Un nombre como «..cache» sigue dentro del repo.
  const rel = relative(root, target)
  const outside = rel === '..' || rel.startsWith(`..${sep}`) || isAbsolute(rel)
  if (!outside) fail('--sanitized-out must point outside the repo')
  writeFileSync(target, es)
  console.log(`wrote sanitised ES HTML to ${target}`)
}

const en = readFileSync(enFile, 'utf8')
assertClean('EN CV', en)

mkdirSync(outDir, { recursive: true })
const browser = await chromium.launch({ channel: 'msedge' })
try {
  const page = await browser.newPage()
  for (const [lang, html] of [['es', es], ['en', en]]) {
    // networkidle: espera a las fuentes de Google Fonts que enlaza el CV
    await page.setContent(html, { waitUntil: 'networkidle' })
    await page.evaluate(() => document.fonts.ready)
    const out = join(outDir, `victor-pelaez-fullstack-${lang}.pdf`)
    // preferCSSPageSize: respeta el @page A4 y márgenes del propio CV
    await page.pdf({ path: out, format: 'A4', printBackground: true, preferCSSPageSize: true })
    console.log(`wrote ${relative(root, out)}`)
  }
} finally {
  await browser.close()
}
