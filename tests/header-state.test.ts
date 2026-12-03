import { describe, expect, it } from 'vitest'
import { headerState } from '../app/utils/headerState'

const base = { y: 300, lastY: 200, menuOpen: false, focusInside: false }

describe('headerState', () => {
  it('con y = 0 es visible y transparente', () => {
    expect(headerState({ ...base, y: 0, lastY: 100 })).toEqual({ hidden: false, solid: false })
    expect(headerState({ ...base, y: 0, lastY: 0, menuOpen: true })).toEqual({ hidden: false, solid: false })
  })
  it('al bajar se oculta', () => {
    expect(headerState(base)).toEqual({ hidden: true, solid: true })
  })
  it('al bajar con el menú abierto no se oculta', () => {
    expect(headerState({ ...base, menuOpen: true })).toEqual({ hidden: false, solid: true })
  })
  it('al bajar con el foco dentro no se oculta', () => {
    expect(headerState({ ...base, focusInside: true })).toEqual({ hidden: false, solid: true })
  })
  it('al subir es visible y sólida', () => {
    expect(headerState({ ...base, y: 150, lastY: 300 })).toEqual({ hidden: false, solid: true })
  })
  it('respeta el umbral de 8 px', () => {
    expect(headerState({ ...base, y: 208, lastY: 200 }).hidden).toBe(false)
    expect(headerState({ ...base, y: 209, lastY: 200 }).hidden).toBe(true)
    expect(headerState({ ...base, y: 192, lastY: 200 })).toEqual({ hidden: false, solid: true })
  })
})
