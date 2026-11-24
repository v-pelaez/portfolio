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
    expect(resolveTheme('light', false)).toBe('light')
    expect(resolveTheme('dark', true)).toBe('dark')
  })
  it('falls back to the system scheme without preference', () => {
    expect(resolveTheme(null, true)).toBe('light')
  })
  it('defaults to dark with nothing known', () => {
    expect(resolveTheme(null, false)).toBe('dark')
    expect(resolveTheme(null, null)).toBe('dark')
  })
  it('ignores invalid stored values', () => {
    expect(resolveTheme('purple', false)).toBe('dark')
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
    expect(resolveTheme(readStoredTheme(throwing), false)).toBe('dark')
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
