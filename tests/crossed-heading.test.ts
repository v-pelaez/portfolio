import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { describe, expect, it } from 'vitest'
import CrossedHeading from '../app/components/CrossedHeading.vue'
import { splitCrossed } from '../app/utils/crossedHeading'

describe('splitCrossed', () => {
  it('splits by letter and keeps all the text', () => {
    const parts = splitCrossed('DEVELOPER', 3)
    expect(parts).toEqual({ before: 'DEV', crossed: 'E', after: 'LOPER' })
    expect(parts.before + parts.crossed + parts.after).toBe('DEVELOPER')
  })

  it('splits by word preserving spaces', () => {
    const parts = splitCrossed('TEN YEARS behind', 2, 'word')
    expect(parts).toEqual({ before: 'TEN YEARS ', crossed: 'behind', after: '' })
  })

  it('does not cross anything when the index is out of range', () => {
    expect(splitCrossed('ABC', 9)).toEqual({ before: 'ABC', crossed: '', after: '' })
    expect(splitCrossed('ABC', -1)).toEqual({ before: 'ABC', crossed: '', after: '' })
    expect(splitCrossed('A B', 5, 'word').crossed).toBe('')
  })
})

describe('CrossedHeading', () => {
  const render = (props: Record<string, unknown>) =>
    renderToString(createSSRApp(CrossedHeading, props))

  it('exposes the full text as accessible name and hides the visual pieces', async () => {
    const html = await render({ text: 'Developer', crossIndex: 3, level: 'h1' })
    expect(html).toContain('<h1')
    expect(html).toContain('<span class="sr-only">Developer</span>')
    expect(html).toMatch(/<span aria-hidden="true">Dev<span[^>]*>e<\/span>loper<\/span>/)
  })

  it('renders a span when asked', async () => {
    const html = await render({ text: 'Work', crossIndex: 0, level: 'span' })
    expect(html.startsWith('<span')).toBe(true)
  })
})
