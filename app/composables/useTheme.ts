import { nextTheme, resolveTheme, readStoredTheme, writeStoredTheme } from '~/utils/theme'
import type { Theme } from '~/utils/theme'

function applyToDocument(theme: Theme) {
  const root = document.documentElement
  root.classList.remove('dark', 'light')
  root.classList.add(theme)
}

export function useTheme() {
  const theme = useState<Theme>('theme', () => 'dark')

  // El script inline del head ya puso la clase antes del primer pintado: se sincroniza el estado con ella
  function init() {
    if (!import.meta.client) return
    const cl = document.documentElement.classList
    const fromDom: Theme | null = cl.contains('light') ? 'light' : cl.contains('dark') ? 'dark' : null
    theme.value =
      fromDom ??
      resolveTheme(readStoredTheme(window.localStorage), window.matchMedia('(prefers-color-scheme: light)').matches)
    applyToDocument(theme.value)
  }

  function setTheme(value: Theme) {
    theme.value = value
    if (!import.meta.client) return
    applyToDocument(value)
    writeStoredTheme(window.localStorage, value)
  }

  function toggle() {
    setTheme(nextTheme(theme.value))
  }

  return { theme, init, setTheme, toggle }
}
