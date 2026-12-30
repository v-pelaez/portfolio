import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { extractLinks, extractText, getDocumentProxy } from 'unpdf'
import { ALLOWED_EMAIL, findHtmlLeaks, findLeaks, sanitizeCv } from '../scripts/cv/sanitize.mjs'

// Se lee el texto de los PDF versionados (lo que de verdad se descarga), no el HTML de origen:
// así el test también cazaría un PDF regenerado a mano o con otro script. unpdf es pdf.js
// empaquetado sin dependencias, pensado para Node; el texto del script no serviría para esto.
async function pdfDocument(lang: 'en' | 'es') {
  const data = new Uint8Array(readFileSync(new URL(`../public/cv/victor-pelaez-fullstack-${lang}.pdf`, import.meta.url)))
  return getDocumentProxy(data)
}

async function pdfText(lang: 'en' | 'es') {
  const { text } = await extractText(await pdfDocument(lang), { mergePages: true })
  return text
}

describe.each(['en', 'es'] as const)('CV PDF (%s)', (lang) => {
  it('has no phone number nor any email other than the public one', async () => {
    const text = await pdfText(lang)
    // Solo se comparan tipos y recuentos: si falla, el mensaje no revela el dato
    expect(findLeaks(text)).toEqual([])
    expect(text).toContain(ALLOWED_EMAIL)
  })

  it('does not use the abbreviation TFG', async () => {
    // Terminología: siempre «proyecto final» / «final project»
    expect(await pdfText(lang)).not.toMatch(/\bTFG\b/)
  })

  it('fits on one page', async () => {
    expect((await pdfDocument(lang)).numPages).toBe(1)
  })

  it('lists the gearflow-api project and no Cloudflare hosting', async () => {
    const text = await pdfText(lang)
    expect(text).toContain('gearflow-api')
    expect(text).not.toMatch(/cloudflare/i)
  })

  it('links to the portfolio in its own language', async () => {
    const { links } = await extractLinks(await pdfDocument(lang))
    expect(links.flat()).toContain(lang === 'es' ? 'https://vpelaez.com/es' : 'https://vpelaez.com/')
  })

  it('shows the name as separate words and the role', async () => {
    const text = await pdfText(lang)
    expect(text).toMatch(/Víctor\s+Peláez/)
    expect(text).toContain('Full-Stack')
  })

  it('extracts each section heading directly before its own content', async () => {
    const text = await pdfText(lang)
    const sections: Array<[string, string]> =
      lang === 'es'
        ? [
            ['Perfil Profesional', 'Desarrollador Full-Stack especializado en el ecosistema TypeScript'],
            ['Stack Técnico', 'FRONTEND:'],
            ['Experiencia Técnica', 'STEMDO'],
            ['Proyectos Destacados', 'gearflow-api'],
            ['Experiencia Previa Relevante', 'Movistar Plus+'],
            ['Formación e Idiomas', 'IES San Sebastián'],
          ]
        : [
            ['Professional Profile', 'Full-Stack Developer specialised in the TypeScript ecosystem'],
            ['Tech Stack', 'FRONTEND:'],
            ['Technical Experience', 'STEMDO'],
            ['Featured Projects', 'gearflow-api'],
            ['Relevant Prior Experience', 'Movistar Plus+'],
            ['Education & Languages', 'IES San Sebastián'],
          ]

    let cursor = -1
    for (const [heading, content] of sections) {
      const headingIdx = text.indexOf(heading, cursor + 1)
      expect(headingIdx, `heading "${heading}" after index ${cursor}`).toBeGreaterThan(cursor)
      const contentIdx = text.indexOf(content, headingIdx + heading.length)
      expect(contentIdx, `content "${content}" after "${heading}"`).toBeGreaterThan(headingIdx)
      cursor = contentIdx
    }
  })
})

// Datos inventados (no son del owner): comprueban que el detector salta
describe('findLeaks', () => {
  it('flags phones and foreign emails, but not the public email or dates', () => {
    expect(findLeaks('Call +34 600 00 00 00')).toEqual([{ kind: 'phone', count: 1 }])
    expect(findLeaks('Call 555 010 999')).toEqual([{ kind: 'phone', count: 1 }])
    expect(findLeaks('Write to someone@example.org')).toEqual([{ kind: 'email', count: 1 }])
    expect(findLeaks(`${ALLOWED_EMAIL} · 2014 – 2025 · Feb. 2026 · Plus+ 2014 · 9,9`)).toEqual([])
  })
})

describe('sanitizeCv', () => {
  const fake = `<body>
    <!-- Barra auxiliar solo visible en pantalla para exportar a PDF -->
    <div class="print-toolbar"><span>Activa "Gráficos de fondo"</span><button onclick="window.print()">Exportar PDF</button></div>
    <ul>
      <li class="contact-item"><svg><path d="M1 2a3.000 4.000 0 0 1 5.000 6.000"/></svg><span>+34 600 00 00 00</span></li>
      <li class="contact-item"><a href="mailto:someone@example.org">someone@example.org</a></li>
      <li class="contact-item"><a href="https://github.com/v-pelaez">github.com/v-pelaez</a></li>
    </ul>
  </body>`

  it('drops the phone item and the export bar, and swaps emails for the public one', () => {
    const out = sanitizeCv(fake)
    expect(findHtmlLeaks(fake).map((l) => l.kind)).toEqual(['phone', 'email', 'export bar'])
    expect(findHtmlLeaks(out)).toEqual([])
    expect(out).not.toContain('Gráficos de fondo')
    expect(out).toContain(`href="mailto:${ALLOWED_EMAIL}">${ALLOWED_EMAIL}</a>`)
    expect(out).toContain('github.com/v-pelaez')
    expect(out.match(/<li/g)).toHaveLength(2)
  })
})
