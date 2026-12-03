import { describe, expect, it } from 'vitest'
import { useMenu } from '../app/composables/useMenu'

describe('useMenu', () => {
  it('starts closed and toggles aria-expanded', () => {
    const menu = useMenu()
    expect(menu.ariaExpanded.value).toBe('false')
    menu.toggle()
    expect(menu.open.value).toBe(true)
    expect(menu.ariaExpanded.value).toBe('true')
    menu.toggle()
    expect(menu.ariaExpanded.value).toBe('false')
  })

  it('closes with Escape and reports it', () => {
    const menu = useMenu()
    menu.toggle()
    expect(menu.onKeydown({ key: 'Escape' })).toBe(true)
    expect(menu.ariaExpanded.value).toBe('false')
  })

  it('ignores Escape when closed and other keys when open', () => {
    const menu = useMenu()
    expect(menu.onKeydown({ key: 'Escape' })).toBe(false)
    menu.toggle()
    expect(menu.onKeydown({ key: 'Tab' })).toBe(false)
    expect(menu.open.value).toBe(true)
  })

  it('closes on navigation', () => {
    const menu = useMenu()
    menu.toggle()
    menu.close()
    expect(menu.open.value).toBe(false)
  })
})
