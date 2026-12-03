// Cambia el idioma de una ruta conservando ruta, query y hash.
// Estrategia prefix_except_default: el idioma por defecto no lleva prefijo, el resto sí (/es/...).
export function switchLocaleFullPath(
  fullPath: string,
  target: string,
  locales: readonly string[],
  defaultLocale: string,
): string {
  const match = /^([^?#]*)(.*)$/.exec(fullPath)
  const rawPath = match?.[1] ?? '/'
  const rest = match?.[2] ?? ''
  const segments = rawPath.split('/').filter(Boolean)

  const first = segments[0]
  if (first !== undefined && locales.includes(first)) segments.shift()
  if (target !== defaultLocale) segments.unshift(target)

  return `/${segments.join('/')}${rest}`
}
