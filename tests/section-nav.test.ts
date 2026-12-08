import { describe, expect, it } from 'vitest'
import { mostVisibleSection, navKeyForSection, normalizePath, parseRestore, sameDocumentAnchor, samePageTop, serializeRestore } from '../app/utils/sectionNav'

const at = 'https://x.test/es/'

describe('sameDocumentAnchor', () => {
  it('detects anchors of the same page, with or without trailing slash', () => {
    expect(sameDocumentAnchor('/es#work', at)).toBe('work')
    expect(sameDocumentAnchor('#main', at)).toBe('main')
    expect(sameDocumentAnchor('https://x.test/es/#contact', 'https://x.test/es')).toBe('contact')
  })

  it('ignores other pages, other origins and empty hashes', () => {
    expect(sameDocumentAnchor('/#work', at)).toBeNull()
    expect(sameDocumentAnchor('/projects/a#work', at)).toBeNull()
    expect(sameDocumentAnchor('https://other.test/es#work', at)).toBeNull()
    expect(sameDocumentAnchor('/es', at)).toBeNull()
    expect(sameDocumentAnchor('/es#', at)).toBeNull()
  })
})

describe('samePageTop', () => {
  it('detects links to the current route without a hash, with or without trailing slash', () => {
    expect(samePageTop('/es', at)).toBe(true)
    expect(samePageTop('/es/', at)).toBe(true)
    expect(samePageTop('https://x.test/es/', 'https://x.test/es')).toBe(true)
    expect(samePageTop('/', 'https://x.test/')).toBe(true)
    expect(samePageTop('/es?tab=1', 'https://x.test/es?tab=1')).toBe(true)
  })

  it('ignores links with a hash, other routes, other origins or different query strings', () => {
    expect(samePageTop('/es#work', at)).toBe(false)
    expect(samePageTop('#work', at)).toBe(false)
    expect(samePageTop('/', at)).toBe(false)
    expect(samePageTop('/projects/a', at)).toBe(false)
    expect(samePageTop('https://other.test/es', at)).toBe(false)
    expect(samePageTop('/es?tab=1', at)).toBe(false)
    expect(samePageTop('/es', 'https://x.test/es?tab=1')).toBe(false)
  })
})

describe('mostVisibleSection', () => {
  const rects = [
    { id: 'a', top: -500, bottom: 100 },
    { id: 'b', top: 100, bottom: 700 },
    { id: 'c', top: 700, bottom: 1300 },
  ]
  it('returns the section with the largest visible height', () => {
    expect(mostVisibleSection(rects, 800)).toBe('b')
  })
  it('returns null when nothing is visible', () => {
    expect(mostVisibleSection([{ id: 'z', top: 900, bottom: 1200 }], 800)).toBeNull()
  })
})

describe('restore record', () => {
  const now = 1_000_000
  it('is valid for the same path within the TTL', () => {
    const raw = serializeRestore({ id: 'about', path: '/es', at: now })
    expect(parseRestore(raw, '/es', now + 1000)).toBe('about')
  })
  it('is rejected for another path, when stale or when corrupt', () => {
    const raw = serializeRestore({ id: 'about', path: '/es', at: now })
    expect(parseRestore(raw, '/', now + 1000)).toBeNull()
    expect(parseRestore(raw, '/es', now + 60_000)).toBeNull()
    expect(parseRestore('{oops', '/es', now)).toBeNull()
    expect(parseRestore(null, '/es', now)).toBeNull()
  })
})

describe('normalizePath', () => {
  it('drops trailing slashes but keeps the root', () => {
    expect(normalizePath('/es/')).toBe('/es')
    expect(normalizePath('/')).toBe('/')
  })
})

describe('navKeyForSection', () => {
  it('maps home section ids to header nav keys', () => {
    expect(navKeyForSection('work')).toBe('work')
    expect(navKeyForSection('experience')).toBe('experience')
    expect(navKeyForSection('focus')).toBe('experience')
    expect(navKeyForSection('about')).toBe('about')
    expect(navKeyForSection('contact')).toBe('contact')
  })

  it('returns null for hero, unknown ids and empty values', () => {
    expect(navKeyForSection('top')).toBeNull()
    expect(navKeyForSection('other')).toBeNull()
    expect(navKeyForSection(null)).toBeNull()
    expect(navKeyForSection(undefined)).toBeNull()
    expect(navKeyForSection('')).toBeNull()
  })
})
