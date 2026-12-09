import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
// @ts-expect-error script .mjs sin tipos
import { run, versionJson } from '../scripts/write-version.mjs'

const SHA = '0123456789abcdef0123456789abcdef01234567'
const quiet = () => {}

describe('write-version', () => {
  it('produces a JSON with only the commit key', () => {
    expect(JSON.parse(versionJson(SHA))).toEqual({ commit: SHA })
    expect(versionJson(SHA)).toBe(`{"commit":"${SHA}"}\n`)
  })

  it('rejects anything that is not a full lowercase sha', () => {
    for (const bad of ['', 'abc123', SHA.slice(1), `${SHA}0`, SHA.toUpperCase(), `${SHA.slice(1)}g`, undefined]) {
      expect(() => versionJson(bad), String(bad)).toThrow(/invalid commit sha/)
    }
  })

  it('writes version.json into the site folder', () => {
    const dir = mkdtempSync(join(tmpdir(), 'version-'))
    expect(run([dir, SHA], quiet)).toBe(0)
    expect(readFileSync(join(dir, 'version.json'), 'utf8')).toBe(`{"commit":"${SHA}"}\n`)
  })

  it('fails with a bad sha, a missing folder or missing arguments, and writes nothing', () => {
    const dir = mkdtempSync(join(tmpdir(), 'version-'))
    expect(run([dir, 'abc'], quiet)).toBe(1)
    expect(() => readFileSync(join(dir, 'version.json'))).toThrow()
    expect(run([join(dir, 'missing'), SHA], quiet)).toBe(1)
    expect(run([dir], quiet)).toBe(1)
    expect(run([], quiet)).toBe(1)
  })
})
