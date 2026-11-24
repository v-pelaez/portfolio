export type Theme = 'dark' | 'light'

export const THEME_STORAGE_KEY = 'theme'
export const DEFAULT_THEME: Theme = 'dark'

export function isTheme(value: unknown): value is Theme {
  return value === 'dark' || value === 'light'
}

// Orden de decisión: preferencia guardada -> esquema del sistema -> dark.
// Recibe lecturas ya hechas (no toca window) para poder probarla en node.
export function resolveTheme(stored: unknown, prefersLight: boolean | null): Theme {
  if (isTheme(stored)) return stored
  if (prefersLight === true) return 'light'
  return DEFAULT_THEME
}

// localStorage puede lanzar (modo privado, cookies bloqueadas): nunca debe romper la página
export function readStoredTheme(storage: Pick<Storage, 'getItem'> | undefined): string | null {
  try {
    return storage?.getItem(THEME_STORAGE_KEY) ?? null
  } catch {
    return null
  }
}

export function writeStoredTheme(storage: Pick<Storage, 'setItem'> | undefined, theme: Theme): boolean {
  try {
    storage?.setItem(THEME_STORAGE_KEY, theme)
    return true
  } catch {
    return false
  }
}

export function nextTheme(theme: Theme): Theme {
  return theme === 'dark' ? 'light' : 'dark'
}
