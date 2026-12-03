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

// Capturas de un media de tipo imagen: `images` si hay varias, `image` si hay una, vacío si aún no hay captura
export function mediaImages(media: { readonly image?: ImageAsset; readonly images?: readonly ImageAsset[] }): readonly ImageAsset[] {
  if (media.images?.length) return media.images
  return media.image ? [media.image] : []
}

// Diapositiva visible según el desplazamiento de la fila; acotada por si el navegador da valores fraccionarios o de rebote
export function slideIndex(scrollLeft: number, slideWidth: number, count: number): number {
  if (slideWidth <= 0 || count <= 0) return 0
  return Math.min(count - 1, Math.max(0, Math.round(scrollLeft / slideWidth)))
}
