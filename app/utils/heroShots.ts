// Miniaturas (240 px, webp) del fondo del hero: public/images/hero/<slug>.webp (npm run build:hero-shots)
export interface HeroShot {
  // Nombre de la captura (public/images/projects/<slug>.jpg); un proyecto puede aportar varias
  slug: string
  width: number
  height: number
}

export const HERO_SHOTS: readonly HeroShot[] = [
  { slug: 'compendium-1', width: 240, height: 121 },
  { slug: 'compendium-2', width: 240, height: 121 },
  { slug: 'compendium-3', width: 240, height: 121 },
  { slug: 'compendium-4', width: 240, height: 121 },
  { slug: 'gearflow-playground', width: 240, height: 129 },
  { slug: 'hnospelaez-1', width: 240, height: 121 },
  { slug: 'hnospelaez-2', width: 240, height: 121 },
  { slug: 'oasis-climb-ui-1', width: 240, height: 121 },
  { slug: 'oasis-climb-ui-2', width: 240, height: 121 },
  { slug: 'oasis-climb-ui-3', width: 240, height: 121 },
  { slug: 'oasis-climb-ui-4', width: 240, height: 121 },
]

export const HERO_SHOT_COUNT = 3

export function heroShotSrc(name: string): string {
  return `/images/hero/${name}.webp`
}

// Por qué: se elige en el navegador (onMounted); en generate saldría siempre lo mismo.
// Fisher-Yates con `random` inyectable para poder testearlo de forma determinista.
export function pickHeroShots(
  shots: readonly HeroShot[] = HERO_SHOTS,
  count = HERO_SHOT_COUNT,
  random: () => number = Math.random,
): HeroShot[] {
  const pool = [...shots]
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j]!, pool[i]!]
  }
  return pool.slice(0, count)
}
