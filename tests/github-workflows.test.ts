import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const read = (file: string) => readFileSync(join(process.cwd(), file), 'utf8').replace(/\r\n/g, '\n')
const lines = (file: string) => read(file).split(/\r?\n/)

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
})
