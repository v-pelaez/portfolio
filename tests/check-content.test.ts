import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
// @ts-expect-error script .mjs sin tipos
import { run } from '../scripts/check-content.mjs'

describe('check-content', () => {
  it('fails on a fixture with TODO:', () => {
    const dir = mkdtempSync(join(tmpdir(), 'content-'))
    const file = join(dir, 'bad.json')
    writeFileSync(file, '{ "a": "TODO: write me" }')
    expect(run([file], () => {})).toBe(1)
  })

  it('passes on a fixture without TODO:', () => {
    const dir = mkdtempSync(join(tmpdir(), 'content-'))
    const file = join(dir, 'good.json')
    writeFileSync(file, '{ "a": "final copy" }')
    expect(run([file], () => {})).toBe(0)
  })
})
