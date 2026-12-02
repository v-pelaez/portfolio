import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { describe, expect, it } from 'vitest'
import ProjectGallery from '../app/components/project/ProjectGallery.vue'
import { captureOf } from '../app/utils/capture'
import { mediaImages, slideIndex } from '../app/utils/projectMedia'
import type { PortfolioProject } from '../app/types/portfolio'

const image = (n: number) => ({ src: `/img/shot-${n}.jpg`, width: 1600, height: 806 })
const base = {
  alt: 'Screenshot',
  pendingLabel: 'Pending',
  regionLabel: 'Screenshots',
  prevLabel: 'Previous screenshot',
  nextLabel: 'Next screenshot',
  slideLabel: (n: number, total: number) => `${n} of ${total}`,
}
const render = (images: ReturnType<typeof image>[]) => renderToString(createSSRApp(ProjectGallery, { ...base, images }))

describe('ProjectGallery', () => {
  it('renders the counter, labelled controls and the region of the track', async () => {
    const html = await render([1, 2, 3, 4].map(image))
    expect(html).toContain('1 / 4')
    expect(html).toContain('aria-live="polite"')
    expect(html).toContain('aria-label="Previous screenshot"')
    expect(html).toContain('aria-label="Next screenshot"')
    expect(html).toContain('role="region"')
    expect(html).toContain('tabindex="0"')
    expect(html).toContain('aria-label="Screenshots"')
    expect(html).toContain('aria-label="3 of 4"')
    expect(html).toContain('aspect-[1600/806]')
  })

  it('starts with "previous" aria-disabled and "next" enabled', async () => {
    const html = await render([1, 2].map(image))
    const prev = /<button[^>]*aria-label="Previous screenshot"[^>]*>/.exec(html)![0]
    const next = /<button[^>]*aria-label="Next screenshot"[^>]*>/.exec(html)![0]
    expect(prev).toContain('aria-disabled="true"')
    expect(prev).not.toMatch(/ disabled(=|>| )/)
    expect(next).not.toContain('aria-disabled="true"')
  })

  it('renders square 44px buttons (no rounded-full)', async () => {
    const html = await render([1, 2].map(image))
    const prev = /<button[^>]*aria-label="Previous screenshot"[^>]*>/.exec(html)![0]
    const next = /<button[^>]*aria-label="Next screenshot"[^>]*>/.exec(html)![0]
    for (const b of [prev, next]) {
      expect(b).toContain('size-11')
      expect(b).toContain('border-2')
      expect(b).not.toMatch(/rounded/)
    }
  })

  it('with a single image renders just the labelled image: no controls, focus stop, region or slide', async () => {
    // Los comentarios de la plantilla salen en el SSR de test y nombran «tabindex»: se quitan
    const html = (await render([image(1)])).replace(/<!--.*?-->/gs, '')
    expect(html).not.toContain('<button')
    expect(html).not.toContain('1 / 1')
    expect(html).not.toContain('1 of 1')
    expect(html).not.toMatch(/tabindex|role=|aria-roledescription|aria-label=/)
    expect(html).toMatch(/<img[^>]*alt="Screenshot"/)
  })

  it('only the first image loads eagerly; the rest are lazy', async () => {
    const html = await render([1, 2, 3].map(image))
    const loadings = [...html.matchAll(/<img[^>]*loading="(\w+)"/g)].map((m) => m[1])
    expect(loadings).toEqual(['eager', 'lazy', 'lazy'])
  })

  it('has no automatic advance and a motion-safe smooth scroll', async () => {
    const html = await render([1, 2].map(image))
    expect(html).toContain('motion-safe:scroll-smooth')
    expect(html).not.toMatch(/autoplay|setInterval/)
  })

  it('has no border on the frame', async () => {
    const html = await render([1, 2].map(image))
    const figure = /<figure[^>]*>/.exec(html)![0]
    expect(figure).toContain('-rotate-2')
    expect(figure).not.toMatch(/\bborder/)
  })
})

describe('slideIndex', () => {
  it('maps the scroll position to the visible slide and clamps the ends', () => {
    expect(slideIndex(0, 800, 4)).toBe(0)
    expect(slideIndex(790, 800, 4)).toBe(1)
    expect(slideIndex(2400, 800, 4)).toBe(3)
    expect(slideIndex(9999, 800, 4)).toBe(3)
    expect(slideIndex(-50, 800, 4)).toBe(0)
    expect(slideIndex(100, 0, 4)).toBe(0)
  })
  it('first and last slide are the ends where the buttons disable', () => {
    const count = 4
    expect(slideIndex(0, 800, count) === 0).toBe(true)
    expect(slideIndex(2400, 800, count) === count - 1).toBe(true)
  })
})

describe('mediaImages', () => {
  it('accepts one image, a list, or none', () => {
    expect(mediaImages({ image: image(1) })).toEqual([image(1)])
    expect(mediaImages({ images: [image(1), image(2)] })).toHaveLength(2)
    expect(mediaImages({})).toEqual([])
  })
  it('captureOf uses the first of the list', () => {
    const project = { media: { kind: 'image', images: [image(1), image(2)], alt: { en: '', es: '' } } } as unknown as PortfolioProject
    expect(captureOf(project)).toEqual(image(1))
  })
})

describe('per-image alt', () => {
  it('uses the alt of each slide and falls back to the shared one', async () => {
    const html = await renderToString(
      createSSRApp(ProjectGallery, { ...base, images: [1, 2, 3].map(image), alts: ['First alt', undefined, 'Third alt'] }),
    )
    const alts = [...html.matchAll(/<img[^>]*alt="([^"]*)"/g)].map((m) => m[1])
    expect(alts).toEqual(['First alt', 'Screenshot', 'Third alt'])
  })
})
