// Marca los desplazamientos hechos por script (restaurar sección tras cambiar de idioma, clic en enlace interno).
// Por qué: useHideOnScroll no puede distinguir un scroll del usuario de uno del script; con esta marca
// compartida ignora los de script y la cabecera no se oculta con animación.
// La marca dura hasta `scrollend` o, si el navegador no lo emite (o no hubo movimiento), hasta un temporizador.
const FALLBACK_INSTANT_MS = 200
const FALLBACK_SMOOTH_MS = 1200
// Mientras sigan llegando eventos de scroll la marca se renueva: un scroll suave largo no la agota a medias
const QUIET_MS = 250
// Tope duro: la renovación nunca alarga la marca más allá de esto desde que se puso
const MAX_MS = 2000
// El usuario toma el mando (rueda, dedo, teclado): la marca termina y su primer gesto sí oculta la cabecera
const USER_EVENTS = ['wheel', 'touchstart', 'keydown'] as const

let active = false
let timer: ReturnType<typeof setTimeout> | undefined
let startedAt = 0

function release() {
  active = false
  if (timer) clearTimeout(timer)
  timer = undefined
  window.removeEventListener('scrollend', release)
  for (const e of USER_EVENTS) window.removeEventListener(e, release)
}

export function markProgrammaticScroll(smooth: boolean) {
  if (timer) clearTimeout(timer)
  active = true
  startedAt = Date.now()
  window.removeEventListener('scrollend', release)
  window.addEventListener('scrollend', release, { once: true })
  for (const e of USER_EVENTS) window.addEventListener(e, release, { once: true, passive: true })
  timer = setTimeout(release, smooth ? FALLBACK_SMOOTH_MS : FALLBACK_INSTANT_MS)
}

// Se llama al recibir un evento de scroll: si hay marca, la renueva
export function isProgrammaticScroll(): boolean {
  if (active) {
    if (timer) clearTimeout(timer)
    timer = setTimeout(release, Math.max(0, Math.min(QUIET_MS, MAX_MS - (Date.now() - startedAt))))
  }
  return active
}
