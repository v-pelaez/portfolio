// Escribe `version.json` ({ "commit": "<sha completo>" }) en la raíz del sitio que se empaqueta en la imagen.
// Solo lo ejecuta el job `publish-image`: `npm run generate` no lo crea, para que los tests del build
// y la comprobación de enlaces no vean nunca un fichero extra.
// Uso: node scripts/write-version.mjs <carpeta del sitio> <sha de 40 caracteres hex>
import { existsSync, statSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const SHA = /^[0-9a-f]{40}$/

// Contenido exacto del fichero: una sola clave `commit`, con salto de línea final
export function versionJson(sha) {
  if (typeof sha !== 'string' || !SHA.test(sha)) {
    throw new Error(`invalid commit sha (need 40 lowercase hex characters): ${JSON.stringify(sha)}`)
  }
  return `${JSON.stringify({ commit: sha })}\n`
}

export function run(args, log = console.error) {
  const [dir, sha] = args
  if (!dir || !sha) {
    log('usage: node scripts/write-version.mjs <site dir> <commit sha>')
    return 1
  }
  try {
    const body = versionJson(sha)
    if (!existsSync(dir) || !statSync(dir).isDirectory()) throw new Error(`not a directory: ${dir}`)
    writeFileSync(join(dir, 'version.json'), body)
  } catch (error) {
    log(`write-version: ${error.message}`)
    return 1
  }
  return 0
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exit(run(process.argv.slice(2)))
}
