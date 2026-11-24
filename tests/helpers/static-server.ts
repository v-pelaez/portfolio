import { createServer } from 'node:http'
import type { Server } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, normalize, resolve } from 'node:path'

const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.xml': 'application/xml',
}

// Por qué: servidor mínimo sobre .output/public (sin dependencias); puerto 0 = el SO elige uno libre
export async function serveStatic(root: string): Promise<{ url: string; server: Server }> {
  const base = resolve(root)
  const server = createServer(async (req, res) => {
    const path = decodeURIComponent((req.url ?? '/').split('?')[0]!.split('#')[0]!)
    const candidates = [join(base, normalize(path)), join(base, normalize(path), 'index.html')]
    for (const file of candidates) {
      if (!file.startsWith(base)) break
      try {
        if ((await stat(file)).isFile()) {
          res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' })
          res.end(await readFile(file))
          return
        }
      } catch {
        // siguiente candidato
      }
    }
    res.writeHead(404, { 'content-type': 'text/html; charset=utf-8' })
    res.end(await readFile(join(base, '404.html')).catch(() => 'not found'))
  })
  await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok))
  const addr = server.address()
  const port = typeof addr === 'object' && addr ? addr.port : 0
  return { url: `http://127.0.0.1:${port}`, server }
}
