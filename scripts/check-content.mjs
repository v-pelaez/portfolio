// Falla si quedan placeholders `TODO:` en los ficheros de contenido.
// La lista de ficheros es inyectable (argumentos de CLI o parámetro) para poder probarlo con fixtures.
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const MARKER = 'TODO:'
const root = resolve(fileURLToPath(import.meta.url), '..', '..')

export function defaultFiles(base = root) {
  const localesDir = join(base, 'i18n', 'locales')
  const locales = existsSync(localesDir)
    ? readdirSync(localesDir)
        .filter((f) => f.endsWith('.json'))
        .sort()
        .map((f) => join(localesDir, f))
    : []
  return [join(base, 'app/data/projects.ts'), join(base, 'app/config/site.ts'), ...locales]
}

// Devuelve [{ file, line, text }] por cada línea con el marcador
export function findPlaceholders(files) {
  const found = []
  for (const file of files) {
    readFileSync(file, 'utf8')
      .split(/\r?\n/)
      .forEach((text, i) => {
        // Se ignoran líneas de comentario: solo importan los valores de contenido
        if (text.includes(MARKER) && !/^\s*(\/\/|\*|\/\*)/.test(text)) {
          found.push({ file, line: i + 1, text: text.trim() })
        }
      })
  }
  return found
}

// El retrato publicado no puede salir de un fichero `*-placeholder*` (p. ej. portrait-placeholder.png)
export const portraitPage = (base = root) => join(base, 'app/pages/index.vue')

export function findPlaceholderPortrait(page = portraitPage()) {
  if (!existsSync(page)) return []
  const found = []
  readFileSync(page, 'utf8')
    .split(/\r?\n/)
    .forEach((text, i) => {
      if (/^\s*(\/\/|\*|\/\*|<!--)/.test(text)) return
      if (/portrait[^'"`\s]*-placeholder/i.test(text) || /\/about\/[^'"`\s]*-placeholder/i.test(text)) found.push({ file: page, line: i + 1, text: text.trim() })
    })
  return found
}

export function run(files = defaultFiles(), log = console.error, page = portraitPage()) {
  const found = [...findPlaceholders(files), ...findPlaceholderPortrait(page)]
  if (found.length > 0) {
    for (const f of found) log(`${f.file}:${f.line}: ${f.text}`)
    log(`check:content: ${found.length} placeholder(s) ${MARKER} pending`)
    return 1
  }
  return 0
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2)
  process.exit(run(args.length > 0 ? args.map((a) => resolve(a)) : defaultFiles()))
}
