import { describe, expect, it } from 'vitest'
import { switchLocaleFullPath } from '../app/utils/localePath'

const locales = ['en', 'es']

describe('switchLocaleFullPath', () => {
  it('adds the prefix for non-default locales', () => {
    expect(switchLocaleFullPath('/', 'es', locales, 'en')).toBe('/es')
    expect(switchLocaleFullPath('/projects/foo', 'es', locales, 'en')).toBe('/es/projects/foo')
  })

  it('removes the prefix for the default locale', () => {
    expect(switchLocaleFullPath('/es', 'en', locales, 'en')).toBe('/')
    expect(switchLocaleFullPath('/es/projects/foo', 'en', locales, 'en')).toBe('/projects/foo')
  })

  it('keeps query and hash', () => {
    expect(switchLocaleFullPath('/es/x?a=1#work', 'en', locales, 'en')).toBe('/x?a=1#work')
  })

  it('does not duplicate the prefix when already in the target locale', () => {
    expect(switchLocaleFullPath('/es/x', 'es', locales, 'en')).toBe('/es/x')
  })
})
