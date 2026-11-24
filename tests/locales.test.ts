import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

function keyPaths(value: unknown, prefix = ''): string[] {
  if (Array.isArray(value)) return [prefix]
  if (value !== null && typeof value === 'object') {
    return Object.entries(value).flatMap(([k, v]) => keyPaths(v, prefix ? `${prefix}.${k}` : k))
  }
  return [prefix]
}

const load = (name: string): unknown =>
  JSON.parse(readFileSync(new URL(`../i18n/locales/${name}.json`, import.meta.url), 'utf8'))

describe('locales', () => {
  it('EN and ES have identical key sets', () => {
    expect(keyPaths(load('es')).sort()).toEqual(keyPaths(load('en')).sort())
  })
})
