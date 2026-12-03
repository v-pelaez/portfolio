import { nextTheme, writeStoredTheme } from '~/utils/theme'
import type { Theme } from '~/utils/theme'

// Light es el estado sin atributo; dark añade data-theme="dark" (ver tokens.css)
function applyToDocument(theme: Theme) {
  const root = document.documentElement
  if (theme === 'dark') root.setAttribute('data-theme', 'dark')
  else root.removeAttribute('data-theme')
}

export function useTheme() {
  const theme = useState<Theme>('theme', () => 'light')

  // El script inline del head ya puso el atributo antes del primer pintado: se sincroniza el estado con él
  function init() {
    if (!import.meta.client) return
    theme.value = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'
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
