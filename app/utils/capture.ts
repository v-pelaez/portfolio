import type { ImageAsset, PortfolioProject } from '../types/portfolio'

// Captura real del proyecto si existe (imagen o póster del vídeo); undefined -> la UI usa ShotPlaceholder
export function captureOf(project: PortfolioProject): ImageAsset | undefined {
  const media = project.media
  if (media.kind === 'image') return media.image
  if (media.kind === 'video') return media.poster
  return undefined
}

// Forma del placeholder según el proyecto, para que cada tarjeta tenga una silueta distinta
export type ShotKind = 'c' | 'g' | 'h' | 'r'
export function shotKindOf(project: PortfolioProject): ShotKind {
  if (project.media.kind === 'diagram') return 'g'
  if (project.category === 'FULL_STACK') return 'c'
  return project.slug === 'rpg-adventures' ? 'r' : 'h'
}

// WATCH DEMO solo si hay vídeo con fichero: no se promete algo que no existe
export function hasDemoVideo(project: PortfolioProject): boolean {
  return project.media.kind === 'video' && Boolean(project.media.src)
}
