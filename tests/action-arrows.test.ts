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

describe('remate de las flechas', () => {
  it('ActionIcon usa remate plano: con square el palo asoma por los lados de la punta', () => {
    const src = readFileSync(join(process.cwd(), 'app/components/home/ActionIcon.vue'), 'utf8')
    expect(src).toContain('stroke-linecap="butt"')
    expect(src).toContain('stroke-linejoin="miter"')
    expect(src).not.toContain('stroke-linecap="square"')
  })
})
