// Tipos estrictos del catálogo: toda la UI lee de aquí, así añadir un proyecto solo toca projects.ts
export type LocaleCode = 'en' | 'es'

export interface LocalizedText {
  readonly en: string
  readonly es: string
}

// SOURCE_ONLY: implementación completa en el repo, sin despliegue visitable
export type Deployment = 'PRODUCTION' | 'DEMO' | 'IN_DEVELOPMENT' | 'SOURCE_ONLY'
export type RepoVisibility = 'PUBLIC' | 'PRIVATE'
export type ProjectCategory = 'FULL_STACK' | 'BACKEND' | 'FRONTEND'
export type ProjectBadge =
  'PRODUCTION' | 'PRIVATE_REPO' | 'OPEN_SOURCE' | 'CLIENT' | 'BACKEND_API' | 'SPA'

export interface ArchitecturalDecision {
  readonly title: LocalizedText
  readonly description: LocalizedText
}

// Dimensiones explícitas para evitar CLS
export interface ImageAsset {
  readonly src: string
  readonly width: number
  readonly height: number
  // Texto alternativo propio de esta captura (carrusel); sin él se usa el `alt` del media
  readonly alt?: LocalizedText
}

// Unión discriminada: cada tipo de media solo admite los campos que le corresponden
export type ProjectMedia =
  | {
      readonly kind: 'video'
      readonly src?: string
      readonly srcWebm?: string
      readonly poster?: ImageAsset
      readonly alt: LocalizedText
    }
  | {
      readonly kind: 'diagram'
      readonly diagram: 'gearflow-state-machine'
      readonly alt: LocalizedText
      // Captura opcional que acompaña al diagrama en la ficha (la tarjeta sigue usando el placeholder)
      readonly screenshot?: {
        readonly image: ImageAsset
        readonly alt: LocalizedText
        // Pie de foto: dice qué es la captura
        readonly caption?: LocalizedText
        // Dirección que se muestra en el marco de navegador; sin ella la captura va sin marco
        readonly address?: string
      }
    }
  | {
      readonly kind: 'image'
      // Una captura (`image`) o varias (`images`): con varias la ficha muestra un carrusel. Se usa una u otra
      readonly image?: ImageAsset
      readonly images?: readonly ImageAsset[]
      readonly alt: LocalizedText
    }

export interface ProjectLinks {
  readonly live?: string
  readonly apiDocs?: string
  readonly github?: string
}

export interface PortfolioProject {
  readonly slug: string
  readonly title: string
  readonly crossedIndex: number
  readonly year: string
  readonly role: LocalizedText
  readonly deployment: Deployment
  readonly repo: RepoVisibility
  readonly category: ProjectCategory
  readonly badges: readonly ProjectBadge[]
  readonly summary: LocalizedText
  readonly context: LocalizedText
  readonly decisions: readonly ArchitecturalDecision[]
  readonly challenges: readonly LocalizedText[]
  readonly limitations: readonly LocalizedText[]
  readonly takeaways?: LocalizedText
  readonly stack: readonly string[]
  readonly links: ProjectLinks
  readonly media: ProjectMedia
}

export interface SiteConfig {
  readonly author: string
  readonly url: string
  readonly email: string
  readonly github: string
  readonly linkedin: string
  readonly sourceRepo: string
  // Portada de HexCompass en cada idioma: otra aplicación en el mismo dominio, no una ruta de Nuxt
  readonly hexcompass: Readonly<Record<LocaleCode, string>>
  readonly location: LocalizedText
  // Ruta del PDF por idioma; null si falta (la UI cae al del otro idioma o no pinta el botón)
  readonly cv: Readonly<Record<LocaleCode, string | null>>
  // Estadísticas de visitas (Umami autoalojado). El id es público: viaja en el HTML
  readonly analytics: { readonly src: string; readonly websiteId: string }
}
