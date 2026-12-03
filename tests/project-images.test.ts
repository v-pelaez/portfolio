import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { projects } from '../app/data/projects'
import type { ImageAsset } from '../app/types/portfolio'
import { imageSources, mediaImages } from '../app/utils/projectMedia'

function isImageAsset(value: unknown): value is ImageAsset {
  if (typeof value !== 'object' || value === null) return false
  const v = value as Record<string, unknown>
  return typeof v.src === 'string' && typeof v.width === 'number' && typeof v.height === 'number'
}

// Recorre todo projects.ts: cualquier ImageAsset local, esté donde esté
function collectImages(value: unknown, out: ImageAsset[] = []): ImageAsset[] {
  if (isImageAsset(value)) {
    out.push(value)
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

  it('no image declares a dark variant', () => {
    for (const image of localImages) expect('dark' in image, image.src).toBe(false)
  })

  const galleryOf = (slug: string) => {
    const media = projects.find((p) => p.slug === slug)?.media
    return media?.kind === 'image' ? mediaImages(media) : []
  }

  // Todo proyecto con interfaz (todos menos gearflow-api, que es un diagrama) enseña 3-4 capturas con alt ES y EN
  // Excepción: Hermanos Peláez tiene 1. Es un sitio de una sola página y el resto de vistas muestran datos personales
  // reales (foto y nombre del fundador, teléfono, correo), así que solo se captura la portada con el botón completo (PF-158).
  const EXPECTED_COUNT: Record<string, readonly [number, number]> = {
    compendium: [3, 4],
    hnospelaez: [1, 1],
    'oasis-climb-ui': [3, 4],
  }

  it.each(Object.entries(EXPECTED_COUNT))('%s has the expected number of captures, each with ES and EN alt', (slug, [min, max]) => {
    const images = galleryOf(slug)
    expect(images.length).toBeGreaterThanOrEqual(min)
    expect(images.length).toBeLessThanOrEqual(max)
    for (const image of images) {
      expect(image.alt?.es.trim(), `${image.src} alt ES`).toBeTruthy()
      expect(image.alt?.en.trim(), `${image.src} alt EN`).toBeTruthy()
    }
    expect(new Set(images.map((i) => i.src)).size).toBe(images.length)
  })

  it('covers every project with an image media (only the gearflow-api diagram is left out)', () => {
    const withImages = projects.filter((p) => p.media.kind === 'image').map((p) => p.slug).sort()
    expect(withImages).toEqual(Object.keys(EXPECTED_COUNT).sort())
  })
})
