import { projects } from '../data/projects'
import type { LocaleCode, LocalizedText, PortfolioProject } from '../types/portfolio'

// Índice visible de dos dígitos ('01'); se deriva de la posición para que reordenar no obligue a renumerar
export function projectIndex(i: number): string {
  return String(i + 1).padStart(2, '0')
}

export function getProject(slug: string): PortfolioProject | undefined {
  return projects.find((p) => p.slug === slug)
}

// Circular: tras el último proyecto vuelve al primero; undefined si el slug no existe
export function nextProject(slug: string): PortfolioProject | undefined {
  const i = projects.findIndex((p) => p.slug === slug)
  if (i === -1) return undefined
  return projects[(i + 1) % projects.length]
}

export function localized(text: LocalizedText, locale: LocaleCode): string {
  return text[locale]
}
