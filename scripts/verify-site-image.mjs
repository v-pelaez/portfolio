// Comprueba el contenido de la imagen del sitio ANTES de publicarla.
// Entrada: el tar que genera `docker save <imagen>` y el commit esperado. Falla (exit 1) si:
//   - alguna entrada no es fichero regular ni directorio (enlace simbólico, enlace duro, dispositivo, fifo);
//   - algún componente de ruta es `.git` o empieza por `.env` (`.gitignore` y `.gitattributes` sí valen);
//   - algo queda fuera de `/site/`, o hay marcas de borrado (`.wh.*`);
//   - `/site/version.json` falta, no es JSON con solo la clave `commit`, o su commit no es el esperado.
// Se lee el tar de `docker save` (las capas reales) y no `docker export`, porque el export de un
// contenedor añade `.dockerenv`, `etc/hosts`, `dev/`, `proc/`... que no son de la imagen.
// Sin dependencias: el lector de tar es propio (USTAR, PAX y nombres largos de GNU).
// Uso: node scripts/verify-site-image.mjs <image.tar> <sha de 40 caracteres hex>
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gunzipSync } from 'node:zlib'

const SHA = /^[0-9a-f]{40}$/
const BLOCK = 512

const text = (buf, start, length) => {
  const slice = buf.subarray(start, start + length)
  const end = slice.indexOf(0)
  return slice.subarray(0, end === -1 ? slice.length : end).toString('utf8')
}

// Número de una cabecera: octal en ASCII, o base 256 si el bit alto del primer byte está activo
function number(buf, start, length) {
  if (buf[start] & 0x80) {
    let value = buf[start] & 0x7f
    for (let i = 1; i < length; i++) value = value * 256 + buf[start + i]
    return value
  }
  const raw = text(buf, start, length).trim()
  return raw === '' ? 0 : parseInt(raw, 8)
}

// Registros PAX: "<longitud> <clave>=<valor>\n", donde la longitud cuenta toda la línea en bytes
function pax(data) {
  const out = {}
  let pos = 0
  while (pos < data.length) {
    const space = data.indexOf(0x20, pos)
    if (space === -1) break
    const length = parseInt(data.subarray(pos, space).toString('utf8'), 10)
    if (!(length > 0)) break
    const record = data.subarray(space + 1, pos + length - 1).toString('utf8')
    const eq = record.indexOf('=')
    if (eq !== -1) out[record.slice(0, eq)] = record.slice(eq + 1)
    pos += length
  }
  return out
}

// Devuelve [{ name, type, linkname, data }]. `type` es el typeflag del tar:
// '0' fichero, '1' enlace duro, '2' enlace simbólico, '3'/'4' dispositivo, '5' directorio, '6' fifo
export function parseTar(buf) {
  const entries = []
  let offset = 0
  let next = {}
  while (offset + BLOCK <= buf.length) {
    const header = buf.subarray(offset, offset + BLOCK)
    if (header.every((byte) => byte === 0)) break
    const size = number(header, 124, 12)
    let type = String.fromCharCode(header[156] || 0x30)
    let name = text(header, 0, 100)
    let linkname = text(header, 157, 100)
    if (text(header, 257, 6) === 'ustar') {
      const prefix = text(header, 345, 155)
      if (prefix) name = `${prefix}/${name}`
    }
    const start = offset + BLOCK
    if (start + size > buf.length) throw new Error('truncated tar archive')
    const data = buf.subarray(start, start + size)
    offset = start + Math.ceil(size / BLOCK) * BLOCK

    if (type === 'x') next = { ...next, ...pax(data) }
    else if (type === 'g') continue // cabecera PAX global: no se usa
    else if (type === 'L') next = { ...next, path: text(data, 0, data.length) }
    else if (type === 'K') next = { ...next, linkpath: text(data, 0, data.length) }
    else {
      const meta = next
      next = {}
      if (meta.path !== undefined) name = meta.path
      if (meta.linkpath !== undefined) linkname = meta.linkpath
      if (type === '\0') type = '0'
      entries.push({ name, type, linkname, data: type === '0' ? data : Buffer.alloc(0) })
    }
  }
  return entries
}

const clean = (name) => name.replace(/^(\.\/)+/, '').replace(/^\/+/, '').replace(/\/+$/, '')

const TYPE_NAMES = { 1: 'hard link', 2: 'symlink', 3: 'character device', 4: 'block device', 6: 'fifo' }

// Aplica las reglas a las entradas de todas las capas (en orden). Devuelve la lista de problemas
export function checkEntries(entries, commit) {
  const problems = []
  if (!SHA.test(commit ?? '')) problems.push(`expected commit is not a 40-character sha: ${commit}`)
  let version
  for (const entry of entries) {
    const name = clean(entry.name)
    const type = entry.type === '7' ? '0' : entry.type
    if (type === '5' && name === '') continue // la raíz `./` de una capa
    const label = name || entry.name

    if (type !== '0' && type !== '5') {
      const target = entry.linkname ? ` -> ${entry.linkname}` : ''
      problems.push(`${TYPE_NAMES[type] ?? `entry of type ${type}`}: ${label}${target}`)
    }
    const segments = name.split('/')
    if (segments.includes('..')) problems.push(`path with "..": ${label}`)
    if (segments.includes('.git')) problems.push(`.git in the image: ${label}`)
    if (segments.some((s) => s.startsWith('.env'))) problems.push(`.env file in the image: ${label}`)
    if (segments.some((s) => s.startsWith('.wh.'))) problems.push(`whiteout (deleted file) mark: ${label}`)
    if (name !== 'site' && !name.startsWith('site/')) problems.push(`outside /site/: ${label}`)
    if (name === 'site/version.json' && type === '0') version = entry
  }

  if (!version) {
    problems.push('/site/version.json is missing')
  } else {
    try {
      const parsed = JSON.parse(version.data.toString('utf8'))
      const keys = Object.keys(parsed ?? {})
      if (keys.length !== 1 || keys[0] !== 'commit') {
        problems.push(`/site/version.json must have only the key "commit", it has: ${keys.join(', ')}`)
      } else if (parsed.commit !== commit) {
        problems.push(`/site/version.json commit is ${JSON.stringify(parsed.commit)}, expected ${commit}`)
      }
    } catch {
      problems.push('/site/version.json is not valid JSON')
    }
  }
  return problems
}

const json = (entry) => JSON.parse(entry.data.toString('utf8'))
const gunzipIfNeeded = (buf) => (buf[0] === 0x1f && buf[1] === 0x8b ? gunzipSync(buf) : buf)

// Capas (tars) de la imagen de un `docker save`. Soporta el formato clásico (`manifest.json`) y el
// de OCI (`index.json` + `blobs/`), que es el que escribe docker con el almacén de imágenes containerd
export function readLayers(saved) {
  const files = new Map(parseTar(saved).map((e) => [clean(e.name), e]))
  const get = (name) => {
    const entry = files.get(clean(name))
    if (!entry) throw new Error(`missing in the image archive: ${name}`)
    return entry
  }
  const blob = (digest) => get(`blobs/${digest.replace(':', '/')}`)

  let layerFiles
  if (files.has('manifest.json')) {
    const manifest = json(get('manifest.json'))[0]
    layerFiles = manifest.Layers.map((layer) => get(layer))
  } else {
    // index.json -> (índice ->) manifiesto -> capas; se saltan los manifiestos de atestación de buildkit
    let node = json(get('index.json'))
    for (let depth = 0; node.manifests && depth < 4; depth++) {
      const picked = node.manifests.find(
        (m) => m.annotations?.['vnd.docker.reference.type'] !== 'attestation-manifest',
      )
      if (!picked) throw new Error('no image manifest in index.json')
      node = json(blob(picked.digest))
    }
    if (!node.layers) throw new Error('image manifest without layers')
    layerFiles = node.layers.map((layer) => blob(layer.digest))
  }
  return layerFiles.map((entry) => gunzipIfNeeded(entry.data))
}

export function run(args, log = console.error) {
  const [file, commit] = args
  if (!file || !commit) {
    log('usage: node scripts/verify-site-image.mjs <docker save tar> <commit sha>')
    return 1
  }
  let problems
  let count = 0
  try {
    const layers = readLayers(readFileSync(file))
    const entries = layers.flatMap((layer) => parseTar(layer))
    count = entries.length
    problems = layers.length === 0 ? ['the image has no layers'] : checkEntries(entries, commit)
  } catch (error) {
    problems = [`cannot read the image: ${error.message}`]
  }
  if (problems.length > 0) {
    for (const problem of problems) log(`verify-site-image: ${problem}`)
    log(`verify-site-image: ${problems.length} problem(s), the image must not be published`)
    return 1
  }
  log(`verify-site-image: OK (${count} entries, all under /site/, version.json = ${commit})`)
  return 0
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exit(run(process.argv.slice(2)))
}
