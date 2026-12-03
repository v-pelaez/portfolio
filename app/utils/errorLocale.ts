// Decide el idioma de la página de error a partir de la ruta que falló.
// Estrategia prefix_except_default: sin prefijo -> idioma por defecto; /es/... -> es.
// Por qué: error.vue se renderiza fuera de la ruta que falló y no puede fiarse del estado de vue-router.
export function errorLocaleFromPath(path: string, locales: readonly string[], defaultLocale: string): string {
  const pathname = path.split(/[?#]/)[0] ?? ''
  const first = pathname.split('/').filter(Boolean)[0]
  return first !== undefined && locales.includes(first) && first !== defaultLocale ? first : defaultLocale
}
