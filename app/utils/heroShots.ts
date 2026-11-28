// Miniaturas (240 px, webp) del fondo del hero: public/images/hero/<slug>.webp (npm run build:hero-shots)
export interface HeroShot {
  slug: string
  width: number
  height: number
  // Miniatura para el tema oscuro, si el proyecto tiene captura oscura
  dark?: string
}

export const HERO_SHOTS: readonly HeroShot[] = [
  { slug: 'compendium', width: 240, height: 121, dark: 'compendium-dark' },
  { slug: 'gearflow-playground', width: 240, height: 129 },
  { slug: 'hnospelaez', width: 240, height: 121 },
  { slug: 'oasis-climb-ui', width: 240, height: 121 },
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
