import { describe, expect, it } from 'vitest'
import { nextTheme, readStoredTheme, resolveTheme, writeStoredTheme } from '../app/utils/theme'

const throwing = {
  getItem: () => {
    throw new Error('blocked')
  },
  setItem: () => {
    throw new Error('blocked')
  },
}

describe('resolveTheme', () => {
  it('uses the stored preference first', () => {
    expect(resolveTheme('light')).toBe('light')
    expect(resolveTheme('dark')).toBe('dark')
  })
  it('defaults to light with nothing known (never looks at the system scheme)', () => {
    expect(resolveTheme(null)).toBe('light')
    expect(resolveTheme(undefined)).toBe('light')
  })
  it('ignores invalid stored values', () => {
    expect(resolveTheme('purple')).toBe('light')
  })
})

describe('storage helpers', () => {
  it('reads and writes through storage', () => {
    const data: Record<string, string> = {}
    const storage = {
      getItem: (k: string) => data[k] ?? null,
      setItem: (k: string, v: string) => void (data[k] = v),
    }
    expect(writeStoredTheme(storage, 'light')).toBe(true)
    expect(readStoredTheme(storage)).toBe('light')
  })
  it('does not throw when localStorage throws', () => {
    expect(readStoredTheme(throwing)).toBeNull()
    expect(writeStoredTheme(throwing, 'dark')).toBe(false)
    expect(resolveTheme(readStoredTheme(throwing))).toBe('light')
  })
  it('handles missing storage', () => {
    expect(readStoredTheme(undefined)).toBeNull()
  })
})

describe('nextTheme', () => {
  it('toggles', () => {
    expect(nextTheme('dark')).toBe('light')
    expect(nextTheme('light')).toBe('dark')
  })
})
