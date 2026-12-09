import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const read = (file: string) => readFileSync(join(process.cwd(), file), 'utf8').replace(/\r\n/g, '\n')
const lines = (file: string) => read(file).split(/\r?\n/)
// Las líneas de instrucción del Dockerfile (sin comentarios ni líneas vacías)
const instructions = (file: string) => lines(file).filter((l) => l.trim() !== '' && !l.startsWith('#'))

describe('site image: Dockerfile and build context', () => {
  it('is FROM scratch plus one COPY into /site/, with nothing that runs or takes arguments', () => {
    expect(instructions('Dockerfile.site')).toEqual(['FROM scratch', 'COPY site-image/ /site/'])
  })

  it('lets only the staging folder into the context, and never .env or .git', () => {
    const rules = instructions('.dockerignore')
    expect(rules[0]).toBe('*')
    expect(rules).toContain('!/site-image')
    // Cualquier regla de re-inclusión distinta de la carpeta de preparación abriría el contexto
    expect(rules.filter((r) => r.startsWith('!'))).toEqual(['!/site-image'])
    // Las exclusiones van después de la re-inclusión: la última regla que coincide es la que vale
    expect(rules.indexOf('**/.env*')).toBeGreaterThan(rules.indexOf('!/site-image'))
    expect(rules.indexOf('**/.git')).toBeGreaterThan(rules.indexOf('!/site-image'))
  })

  it('keeps the staging folder out of git', () => {
    expect(lines('.gitignore')).toContain('site-image')
  })
})

describe('GitHub Actions workflows', () => {
  const dir = '.github/workflows'
  const files = readdirSync(join(process.cwd(), dir)).filter((f) => f.endsWith('.yml'))

  it.each(files)('%s pins every action to a full commit SHA with the version as a comment', (file) => {
    const uses = lines(`${dir}/${file}`).filter((l) => /^\s*-?\s*uses:/.test(l))
    expect(uses.length).toBeGreaterThan(0)
    for (const line of uses) {
      expect(line, line).toMatch(/uses: [\w.-]+\/[\w./-]+@[0-9a-f]{40} # v\d+\.\d+\.\d+\s*$/)
    }
  })

  it('release.yml publishes the image only on push to main, after release-checks, with the needed permissions', () => {
    const text = read(`${dir}/release.yml`)
    const job = text.slice(text.indexOf('\n  publish-image:'))
    expect(job).toMatch(/needs: release-checks\n/)
    expect(job).toMatch(/if: github\.event_name == 'push' && github\.ref == 'refs\/heads\/main'\n/)
    for (const permission of ['contents: read', 'packages: write', 'id-token: write', 'attestations: write']) {
      expect(job).toContain(`      ${permission}\n`)
    }
    expect(job).toMatch(/cancel-in-progress: false/)
    expect(job).not.toMatch(/:latest/)
    expect(job).not.toMatch(/secrets\./)
    // La comprobación de la imagen va antes de iniciar sesión en el registro y de subir nada
    const at = (needle: string) => job.indexOf(needle)
    expect(at('verify-site-image.mjs')).toBeGreaterThan(-1)
    expect(at('verify-site-image.mjs')).toBeLessThan(at('docker/login-action'))
    expect(at('docker/login-action')).toBeLessThan(at('docker push'))
    expect(at('docker push')).toBeLessThan(at('attest-build-provenance'))
    expect(job).toMatch(/push-to-registry: true/)
  })
})
