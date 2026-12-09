import { createHash } from 'node:crypto'
import { gzipSync } from 'node:zlib'

export type TarEntry = {
  name: string
  // typeflag del tar: '0' fichero, '1' enlace duro, '2' enlace simbólico, '5' directorio...
  type?: string
  content?: string | Buffer
  linkname?: string
  // Escribe el nombre en una cabecera PAX (como hace tar con rutas de más de 100 caracteres)
  pax?: boolean
}

const BLOCK = 512

function header(name: string, type: string, size: number, linkname = ''): Buffer {
  const h = Buffer.alloc(BLOCK)
  h.write(name, 0, 100, 'utf8')
  h.write('0000644\0', 100)
  h.write('0000000\0', 108)
  h.write('0000000\0', 116)
  h.write(`${size.toString(8).padStart(11, '0')}\0`, 124)
  h.write('00000000000\0', 136)
  h.write('        ', 148) // la suma de control se calcula con este campo en blanco
  h.write(type, 156)
  h.write(linkname, 157, 100, 'utf8')
  h.write('ustar\0', 257)
  h.write('00', 263)
  const sum = h.reduce((total, byte) => total + byte, 0)
  h.write(`${sum.toString(8).padStart(6, '0')}\0 `, 148)
  return h
}

function block(name: string, type: string, data: Buffer, linkname?: string): Buffer[] {
  const padding = Buffer.alloc((BLOCK - (data.length % BLOCK)) % BLOCK)
  return [header(name, type, data.length, linkname), data, padding]
}

export function makeTar(entries: TarEntry[]): Buffer {
  const parts: Buffer[] = []
  for (const entry of entries) {
    const type = entry.type ?? (entry.name.endsWith('/') ? '5' : '0')
    const data = Buffer.isBuffer(entry.content) ? entry.content : Buffer.from(entry.content ?? '')
    if (entry.pax) {
      const record = ` path=${entry.name}\n`
      const length = String(record.length + String(record.length).length).length + record.length
      parts.push(...block('PaxHeader', 'x', Buffer.from(`${length}${record}`)))
      parts.push(...block('truncated-name', type, data, entry.linkname))
    } else {
      parts.push(...block(entry.name, type, data, entry.linkname))
    }
  }
  parts.push(Buffer.alloc(BLOCK * 2))
  return Buffer.concat(parts)
}

// Un `docker save`: formato clásico (manifest.json) o de OCI (index.json + blobs/), con capas opcionalmente gzip
export function makeDockerSave(
  layers: Buffer[],
  { format = 'legacy', gzip = false }: { format?: 'legacy' | 'oci'; gzip?: boolean } = {},
): Buffer {
  const sha = (buf: Buffer) => createHash('sha256').update(buf).digest('hex')
  const stored = layers.map((layer) => (gzip ? gzipSync(layer) : layer))
  if (format === 'legacy') {
    const names = stored.map((layer) => `${sha(layer)}/layer.tar`)
    return makeTar([
      ...stored.map((layer, i) => ({ name: names[i]!, content: layer })),
      { name: 'manifest.json', content: JSON.stringify([{ Config: 'c.json', Layers: names }]) },
    ])
  }
  const blobs = stored.map((layer) => ({ digest: `sha256:${sha(layer)}`, layer }))
  const manifest = Buffer.from(
    JSON.stringify({ layers: blobs.map((b) => ({ digest: b.digest })) }),
  )
  const attestation = Buffer.from(JSON.stringify({ layers: [{ digest: 'sha256:' + '0'.repeat(64) }] }))
  const list = Buffer.from(
    JSON.stringify({
      manifests: [
        { digest: `sha256:${sha(attestation)}`, annotations: { 'vnd.docker.reference.type': 'attestation-manifest' } },
        { digest: `sha256:${sha(manifest)}` },
      ],
    }),
  )
  const blobEntry = (buf: Buffer) => ({ name: `blobs/sha256/${sha(buf)}`, content: buf })
  return makeTar([
    { name: 'index.json', content: JSON.stringify({ manifests: [{ digest: `sha256:${sha(list)}` }] }) },
    blobEntry(list),
    blobEntry(manifest),
    blobEntry(attestation),
    ...blobs.map((b) => blobEntry(b.layer)),
  ])
}
