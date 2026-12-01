import type { ImageAsset, LocaleCode, PortfolioProject } from '../types/portfolio'

// Captura real del proyecto si existe (imagen o póster del vídeo); undefined -> la UI usa ShotPlaceholder
export function captureOf(project: PortfolioProject): ImageAsset | undefined {
  const media = project.media
  if (media.kind === 'image') return media.image ?? media.images?.[0]
  if (media.kind === 'video') return media.poster
  if (media.kind === 'diagram') return media.screenshot?.image
  return undefined
}

// Alt de la captura: en un diagrama el de la captura (screenshot.alt), no el del diagrama
export function captureAltOf(project: PortfolioProject, locale: LocaleCode): string {
  const media = project.media
  if (media.kind === 'diagram' && media.screenshot) return media.screenshot.alt[locale]
  if (media.kind === 'image') return captureOf(project)?.alt?.[locale] ?? media.alt[locale]
  return media.alt[locale]
}

// Forma del placeholder según el proyecto, para que cada tarjeta tenga una silueta distinta
export type ShotKind = 'c' | 'g' | 'h' | 'r'
export function shotKindOf(project: PortfolioProject): ShotKind {
  if (project.media.kind === 'diagram') return 'g'
  if (project.category === 'FULL_STACK') return 'c'
  return project.slug === 'oasis-climb-ui' ? 'r' : 'h'
}

// WATCH DEMO solo si hay vídeo con fichero: no se promete algo que no existe
export function hasDemoVideo(project: PortfolioProject): boolean {
  return project.media.kind === 'video' && Boolean(project.media.src)
}
