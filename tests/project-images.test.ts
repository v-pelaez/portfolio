import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { projects } from '../app/data/projects'
import type { ImageAsset } from '../app/types/portfolio'
import { imageSources } from '../app/utils/projectMedia'

function isImageAsset(value: unknown): value is ImageAsset {
  if (typeof value !== 'object' || value === null) return false
  const v = value as Record<string, unknown>
  return typeof v.src === 'string' && typeof v.width === 'number' && typeof v.height === 'number'
}

// Recorre todo projects.ts: cualquier ImageAsset local, esté donde esté
function collectImages(value: unknown, out: ImageAsset[] = []): ImageAsset[] {
  if (isImageAsset(value)) out.push(value)
  else if (Array.isArray(value)) value.forEach((v) => collectImages(v, out))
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
})
