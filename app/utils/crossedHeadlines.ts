import { crossIndexOf } from './crossedHeading'

// Titulares i18n con letra cruzada: clave y letra que se cruza (la primera que aparece).
// Fuente única para los componentes y para el test que valida la regla.
export const crossedHeadlines = [
  { key: 'hero.lines.second', letter: 'S' },
  { key: 'work.title', letter: 'O' },
  { key: 'focus.title', letter: 'G' },
  { key: 'about.title.third', letter: 'C' },
  { key: 'contact.headline.first', letter: 'O' },
] as const

export type CrossedHeadlineKey = (typeof crossedHeadlines)[number]['key']

export function headlineCrossIndex(key: CrossedHeadlineKey, text: string): number {
  const entry = crossedHeadlines.find((h) => h.key === key)
  return entry ? crossIndexOf(text, entry.letter) : -1
}
