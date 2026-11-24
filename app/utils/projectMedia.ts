import type { ImageAsset } from '../types/portfolio'

export interface ImageSources {
  readonly avif: string
  readonly webp: string
  readonly fallback: string
}

// Los formatos modernos se derivan del asset original: solo hay que guardar un src en projects.ts.
// Si el src no tiene extensión (o es una URL externa con query) se deja intacto como fallback.
export function imageSources(image: ImageAsset): ImageSources {
  const dot = image.src.lastIndexOf('.')
  const slash = image.src.lastIndexOf('/')
  const base = dot > slash ? image.src.slice(0, dot) : image.src
  return { avif: `${base}.avif`, webp: `${base}.webp`, fallback: image.src }
}
