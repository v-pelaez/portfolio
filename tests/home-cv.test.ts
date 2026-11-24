import { describe, expect, it } from 'vitest'
import { pickCv } from '../app/utils/cv'

describe('pickCv', () => {
  it('returns null when there is no PDF at all', () => {
    expect(pickCv({ en: null, es: null }, 'en')).toBeNull()
  })

  it('uses the active locale PDF', () => {
    expect(pickCv({ en: '/cv/en.pdf', es: '/cv/es.pdf' }, 'es')).toEqual({
      href: '/cv/es.pdf',
      locale: 'es',
      fallback: false,
    })
  })

  it('falls back to the other locale and flags it', () => {
    expect(pickCv({ en: null, es: '/cv/es.pdf' }, 'en')).toEqual({
      href: '/cv/es.pdf',
      locale: 'es',
      fallback: true,
    })
  })
})
