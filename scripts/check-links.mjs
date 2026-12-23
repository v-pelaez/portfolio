// Falla si algún enlace externo no responde 200 o si queda un placeholder (`TODO:` o `example.com`).
// Necesita red, por eso NO forma parte de `npm run check` ni de ci.yml: corre en cada push a `main`
// (.forgejo/workflows/publish-image.yml) y se puede lanzar a mano antes de publicar.
// Excepciones: no se pide nada bajo el origen de `site.url` (las páginas nuevas no existen hasta desplegar `main`)
// y se aceptan el 999 y el 429 solo de LinkedIn.
// Los ficheros, el `fetch` y `siteUrl` son inyectables para probarlo sin tocar la red.
import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(fileURLToPath(import.meta.url), '..', '..')
const URL_RE = /https?:\/\/[^\s'"`<>)]+/g
const PLACEHOLDER_RE = /TODO:|example\.com/
const TIMEOUT_MS = 10000
// LinkedIn responde 999 o 429 (límite de peticiones) a los robots aunque el perfil exista
const LINKEDIN_HOSTS = new Set(['linkedin.com', 'www.linkedin.com'])
const LINKEDIN_BOT_STATUSES = new Set([429, 999])

export function defaultFiles(base = root) {
  return [join(base, 'app/config/site.ts'), join(base, 'app/data/projects.ts')]
}

// El dominio propio sale de `site.url` en site.ts. Si no se encuentra, no se excluye nada
export function readSiteUrl(file = join(root, 'app/config/site.ts')) {
  return readFileSync(file, 'utf8').match(/^\s*url:\s*['"`](https?:\/\/[^'"`]+)['"`]/m)?.[1]
}

const isOwnUrl = (url, siteUrl) =>
  Boolean(siteUrl) && URL.canParse(url) && new URL(url).origin === new URL(siteUrl).origin

const isAccepted = (url, status) =>
  status === 200 ||
  (LINKEDIN_BOT_STATUSES.has(status) &&
    URL.canParse(url) &&
    LINKEDIN_HOSTS.has(new URL(url).hostname))

// Devuelve { placeholders: [{file,line,text}], urls: [{file,line,url}] }
export function collect(files) {
  const placeholders = []
  const urls = []
  for (const file of files) {
    readFileSync(file, 'utf8')
      .split(/\r?\n/)
      .forEach((text, i) => {
        // Los comentarios no son contenido publicado
        if (/^\s*(\/\/|\*|\/\*)/.test(text)) return
        if (PLACEHOLDER_RE.test(text)) {
          placeholders.push({ file, line: i + 1, text: text.trim() })
          // Una línea con placeholder ya falla: no se intenta pedir su URL a medio escribir
          return
        }
        // Los esquemas mailto: no coinciden con la regex, así que quedan fuera
        for (const url of text.match(URL_RE) ?? []) urls.push({ file, line: i + 1, url })
      })
  }
  return { placeholders, urls }
}

// Devuelve el status final; HEAD primero y GET de respaldo porque algunos servidores rechazan HEAD
export async function checkUrl(url, fetchFn = fetch) {
  const attempt = async (method) => {
    try {
      const res = await fetchFn(url, {
        method,
        redirect: 'follow',
        signal: AbortSignal.timeout(TIMEOUT_MS),
      })
      return res.status
    } catch {
      return 0
    }
  }
  const head = await attempt('HEAD')
  return head === 200 ? head : attempt('GET')
}

export async function run(
  files = defaultFiles(),
  { fetch: fetchFn = fetch, log = console.error, siteUrl = readSiteUrl() } = {},
) {
  const { placeholders, urls } = collect(files)
  let failures = placeholders.length
  for (const p of placeholders) log(`${p.file}:${p.line}: placeholder: ${p.text}`)
  const seen = new Map()
  for (const { file, line, url } of urls) {
    if (isOwnUrl(url, siteUrl)) continue
    if (!seen.has(url)) seen.set(url, await checkUrl(url, fetchFn))
    const status = seen.get(url)
    if (!isAccepted(url, status)) {
      failures++
      log(`${file}:${line}: ${url} -> ${status || 'no response'}`)
    }
  }
  if (failures > 0) {
    log(`check:links: ${failures} problem(s)`)
    return 1
  }
  return 0
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2)
  process.exit(await run(args.length > 0 ? args.map((a) => resolve(a)) : defaultFiles()))
}
