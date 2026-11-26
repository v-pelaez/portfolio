import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

// Las flechas son iconos Lucide servidos por ActionIcon/ActionLink; ningún .vue de app/ puede llevar flechas en texto
const ARROW_CHARS = /[↓↗→←↘]/

function vueFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    return statSync(path).isDirectory() ? vueFiles(path) : path.endsWith('.vue') ? [path] : []
  })
}

describe('flechas de acción', () => {
  const files = vueFiles(join(process.cwd(), 'app'))

  it('encuentra los componentes de app/', () => {
    expect(files.length).toBeGreaterThan(5)
  })

  it.each(files.map((f) => [f.replace(process.cwd(), ''), f]))('%s no contiene caracteres de flecha', (_n, file) => {
    expect(readFileSync(file, 'utf8')).not.toMatch(ARROW_CHARS)
  })

  it('detecta una flecha añadida', () => {
    expect(ARROW_CHARS.test('<span>→</span>')).toBe(true)
  })
})
