import { crossIndexOf } from './crossedHeading'

// Titulares i18n con letra cruzada: clave y letra que se cruza (PF-D124: nunca la primera letra del titular; ninguna letra se repite en más de dos titulares).
// `headlineCrossIndex` cruza la primera aparición de esa letra, que debe existir en EN y ES.
// Fuente única para los componentes y para el test que valida la regla.
export const crossedHeadlines = [
  { key: 'hero.lines.second', letter: 'S' },
  { key: 'work.title', letter: 'C' },
  { key: 'experience.title', letter: 'P' },
  { key: 'focus.title', letter: 'G' },
  { key: 'about.title.third', letter: 'C' },
  { key: 'contact.headline.first', letter: 'O' },
] as const

export type CrossedHeadlineKey = (typeof crossedHeadlines)[number]['key']

export function headlineCrossIndex(key: CrossedHeadlineKey, text: string): number {
  const entry = crossedHeadlines.find((h) => h.key === key)
  return entry ? crossIndexOf(text, entry.letter) : -1
}
