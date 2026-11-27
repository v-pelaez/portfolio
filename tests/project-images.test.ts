import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { projects } from '../app/data/projects'
import type { ImageAsset } from '../app/types/portfolio'
import { imageSources, themedPictures } from '../app/utils/projectMedia'

function isImageAsset(value: unknown): value is ImageAsset {
  if (typeof value !== 'object' || value === null) return false
  const v = value as Record<string, unknown>
  return typeof v.src === 'string' && typeof v.width === 'number' && typeof v.height === 'number'
}

// Recorre todo projects.ts: cualquier ImageAsset local, esté donde esté
function collectImages(value: unknown, out: ImageAsset[] = []): ImageAsset[] {
  if (isImageAsset(value)) {
    out.push(value)
    // La variante oscura es otro asset más: también debe existir en los tres formatos
    if (value.dark) collectImages(value.dark, out)
  } else if (Array.isArray(value)) value.forEach((v) => collectImages(v, out))
  else if (typeof value === 'object' && value !== null)
    Object.values(value).forEach((v) => collectImages(v, out))
  return out
}

const localImages = collectImages(projects).filter((image) => image.src.startsWith('/'))
const publicPath = (src: string) => join(__dirname, '..', 'public', src)

describe('project images', () => {
  // ProjectImage siempre emite <source> AVIF y WebP derivados del src: deben existir junto al original
  it.each(localImages.map((image) => [image.src, image] as const))(
    '%s ships its fallback, AVIF and WebP files',
    (_src, image) => {
      const sources = imageSources(image)
      for (const file of [sources.fallback, sources.avif, sources.webp]) {
        expect(existsSync(publicPath(file)), `missing public${file}`).toBe(true)
      }
    },
  )

  it('collects nested image assets', () => {
    expect(collectImages({ a: [{ b: { src: '/x.png', width: 1, height: 1 } }] })).toHaveLength(1)
  })

  it('collects the dark variant of an image asset', () => {
    const dark = { src: '/x-dark.png', width: 1, height: 1 }
    expect(collectImages({ image: { src: '/x.png', width: 1, height: 1, dark } })).toHaveLength(2)
  })
})

describe('themedPictures', () => {
  const light = { src: '/images/a.jpg', width: 1600, height: 806 }

  it('returns only the light picture when there is no dark variant', () => {
    expect(themedPictures(light)).toEqual([
      { theme: 'light', sources: imageSources(light), width: 1600, height: 806 },
    ])
  })

  it('adds a dark picture with its own sources and size, light first', () => {
    const dark = { src: '/images/a-dark.jpg', width: 1600, height: 800 }
    const pictures = themedPictures({ ...light, dark })
    expect(pictures.map((p) => p.theme)).toEqual(['light', 'dark'])
    expect(pictures[1]).toEqual({ theme: 'dark', sources: imageSources(dark), width: 1600, height: 800 })
    expect(pictures[1]?.sources.avif).toBe('/images/a-dark.avif')
  })

  it('gives the Compendium media a dark variant that is a distinct file', () => {
    const media = projects.find((p) => p.slug === 'compendium')?.media
    expect(media?.kind).toBe('image')
    const image = media?.kind === 'image' ? media.image : undefined
    expect(image?.dark?.src).toBe('/images/projects/compendium-dark.jpg')
  })
})
