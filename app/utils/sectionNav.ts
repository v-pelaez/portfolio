// Lógica pura de la navegación por secciones (sin DOM), para poder probarla en node.

// Tiempo máximo entre pulsar el cambio de idioma y cargar la otra versión para restaurar la sección
export const RESTORE_TTL_MS = 15000
export const RESTORE_KEY = 'section-nav:restore'

// "/es/" y "/es" son la misma página
export function normalizePath(path: string): string {
  return path.length > 1 ? path.replace(/\/+$/, '') || '/' : path
}

// Resuelve `href` respecto a `currentUrl` y lo devuelve solo si apunta a la misma página (mismo origen,
// misma ruta ignorando la barra final y misma query).
function resolveSamePage(href: string, currentUrl: string): URL | null {
  let target: URL
  let current: URL
  try {
    current = new URL(currentUrl)
    target = new URL(href, current)
  } catch {
    return null
  }
  if (target.origin !== current.origin) return null
  if (normalizePath(target.pathname) !== normalizePath(current.pathname)) return null
  if (target.search !== current.search) return null
  return target
}

// Devuelve el id de ancla si `href` apunta a un ancla de la misma página; si no, null.
// "Misma página" = mismo origen, misma ruta (ignorando la barra final) y misma query.
export function sameDocumentAnchor(href: string, currentUrl: string): string | null {
  const target = resolveSamePage(href, currentUrl)
  if (!target) return null
  const id = decodeURIComponent(target.hash.slice(1))
  return id === '' ? null : id
}

export type NavKey = 'work' | 'experience' | 'about' | 'contact'

const SECTION_TO_NAV: Readonly<Record<string, NavKey>> = {
  work: 'work',
  experience: 'experience',
  focus: 'experience',
  about: 'about',
  contact: 'contact',
}

// Correspondencia entre el id de la sección visible y la clave del enlace en la cabecera.
// "focus" cae bajo Experiencia; la portada ("top") y cualquier otro id devuelven null.
export function navKeyForSection(id: string | null | undefined): NavKey | null {
  if (!id) return null
  return SECTION_TO_NAV[id] ?? null
}

// True si `href` apunta a la misma página sin ancla (p. ej. pulsar el logo desde la home).
export function samePageTop(href: string, currentUrl: string): boolean {
  const target = resolveSamePage(href, currentUrl)
  return target !== null && target.hash === ''
}

export interface SectionRect {
  id: string
  top: number
  bottom: number
}

// Sección más visible: la que ocupa más alto dentro del viewport. En empate gana la primera.
export function mostVisibleSection(rects: readonly SectionRect[], viewportHeight: number): string | null {
  let best: string | null = null
  let bestVisible = 0
  for (const r of rects) {
    const visible = Math.min(r.bottom, viewportHeight) - Math.max(r.top, 0)
    if (visible > bestVisible) {
      best = r.id
      bestVisible = visible
    }
  }
  return best
}

export interface RestoreRecord {
  id: string
  path: string
  at: number
}

export function serializeRestore(record: RestoreRecord): string {
  return JSON.stringify(record)
}

// Lee el registro guardado; solo vale si es para esta ruta y reciente. Nunca lanza.
export function parseRestore(raw: string | null, currentPath: string, now: number): string | null {
  if (!raw) return null
  try {
    const data = JSON.parse(raw) as Partial<RestoreRecord>
    if (typeof data.id !== 'string' || typeof data.path !== 'string' || typeof data.at !== 'number') return null
    if (data.path !== currentPath) return null
    if (now - data.at < 0 || now - data.at > RESTORE_TTL_MS) return null
    return data.id
  } catch {
    return null
  }
}
