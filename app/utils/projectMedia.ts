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

export interface ThemedPicture {
  readonly theme: 'light' | 'dark'
  readonly sources: ImageSources
  readonly width: number
  readonly height: number
}

// Un <picture> por tema: siempre el claro (el asset base) y, si el asset trae `dark`, también el oscuro.
// Cada variante conserva sus propias dimensiones, por si la captura oscura no coincide con la clara.
export function themedPictures(image: ImageAsset): ThemedPicture[] {
  const pictures: ThemedPicture[] = [
    { theme: 'light', sources: imageSources(image), width: image.width, height: image.height },
  ]
  if (image.dark) {
    pictures.push({ theme: 'dark', sources: imageSources(image.dark), width: image.dark.width, height: image.dark.height })
  }
  return pictures
}
