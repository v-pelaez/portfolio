import { markProgrammaticScroll } from '~/utils/programmaticScroll'
import {
  mostVisibleSection,
  normalizePath,
  parseRestore,
  RESTORE_KEY,
  sameDocumentAnchor,
  samePageTop,
  serializeRestore,
} from '~/utils/sectionNav'

// Navegación por secciones sin "#" en la URL.
// Los enlaces conservan href="#sección" en el HTML (funcionan sin JS); con JS se intercepta el clic,
// se desplaza a la sección, se le da el foco y se deja la URL limpia con history.replaceState.
// Nada de esto pasa por vue-router: así su scrollBehavior no vuelve a saltar a un hash antiguo.
export default defineNuxtPlugin((nuxtApp) => {
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

  function cleanUrl() {
    if (!location.hash) return
    // Se conserva history.state: vue-router guarda ahí su posición y la usa al volver atrás
    history.replaceState(history.state, '', location.pathname + location.search)
  }

  function goTo(el: HTMLElement, smooth: boolean) {
    // Por qué: un contenedor no es enfocable sin tabindex; -1 permite foco por script, no por Tab
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1')
    const behavior = smooth && !reduced() ? 'smooth' : 'instant'
    markProgrammaticScroll(behavior === 'smooth')
    el.scrollIntoView({ behavior, block: 'start' })
    el.focus({ preventScroll: true })
  }

  function goToTop() {
    const behavior = reduced() ? 'instant' : 'smooth'
    markProgrammaticScroll(behavior === 'smooth')
    window.scrollTo({ top: 0, behavior })
    // Por qué: devuelve el foco al principio del documento para que el siguiente Tab llegue al skip link
    const body = document.body
    if (!body) return
    if (!body.hasAttribute('tabindex')) {
      body.setAttribute('tabindex', '-1')
      body.addEventListener('blur', () => body.removeAttribute('tabindex'), { once: true })
    }
    body.focus({ preventScroll: true })
  }

  function visibleSectionId(): string | null {
    const rects = Array.from(document.querySelectorAll<HTMLElement>('main section[id]')).map((el) => {
      const r = el.getBoundingClientRect()
      return { id: el.id, top: r.top, bottom: r.bottom }
    })
    return mostVisibleSection(rects, window.innerHeight)
  }

  function rememberSection(anchor: HTMLAnchorElement) {
    try {
      const id = visibleSectionId()
      if (!id) {
        sessionStorage.removeItem(RESTORE_KEY)
        return
      }
      const path = normalizePath(new URL(anchor.href, location.href).pathname)
      sessionStorage.setItem(RESTORE_KEY, serializeRestore({ id, path, at: Date.now() }))
    } catch {
      // Sin sessionStorage el cambio de idioma sigue funcionando, solo que vuelve arriba
    }
  }

  function onClick(event: MouseEvent) {
    if (event.defaultPrevented) return
    const anchor = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[href]')
    if (!anchor) return

    // Cambio de idioma: recuerda la sección actual (también con clic central o ctrl+clic)
    if (anchor.hasAttribute('data-switch-locale')) rememberSection(anchor)

    if (event.type === 'auxclick' || event.button !== 0) return
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    if (anchor.target && anchor.target !== '_self') return
    if (anchor.hasAttribute('download')) return

    const id = sameDocumentAnchor(anchor.href, location.href)
    const el = id ? document.getElementById(id) : null
    if (el) {
      event.preventDefault()
      goTo(el, true)
      cleanUrl()
      return
    }

    if (!anchor.hasAttribute('data-switch-locale') && samePageTop(anchor.href, location.href)) {
      event.preventDefault()
      goToTop()
      cleanUrl()
    }
  }

  // Por qué capture: NuxtLink llama a preventDefault() en burbuja antes de llegar a document
  document.addEventListener('click', onClick, true)
  document.addEventListener('auxclick', onClick, true)

  // Llegada a la página: restaurar la sección tras cambiar de idioma, o ir al hash si vienes de otra página.
  // Por qué se lee ya, en la inicialización del plugin: Nuxt quita y vuelve a poner el hash durante la
  // hidratación, y al montar la app location.hash puede estar momentáneamente vacío.
  let arrivalId: string | null = null
  try {
    arrivalId = parseRestore(sessionStorage.getItem(RESTORE_KEY), normalizePath(location.pathname), Date.now())
    sessionStorage.removeItem(RESTORE_KEY)
  } catch {
    arrivalId = null
  }
  if (!arrivalId && location.hash.length > 1) arrivalId = decodeURIComponent(location.hash.slice(1))

  // Por qué app:suspense:resolve: Nuxt restaura la ruta inicial (con su hash) justo al terminar de hidratar;
  // hay que actuar después para que la nuestra, sin hash, sea la última.
  let arrived = false
  nuxtApp.hooks.hookOnce('app:suspense:resolve', () => {
    arrived = true
    const el = arrivalId ? document.getElementById(arrivalId) : null
    if (!el) return
    const router = useRouter()
    const current = router.currentRoute.value
    // Se sustituye la ruta por otra sin hash (el scrollBehavior propio no mueve nada en la misma ruta)
    if (current.hash) void router.replace({ path: current.path, query: current.query, hash: '' })
    cleanUrl()
    goTo(el, false)
  })

  // Navegación del router a otra página con hash (migas, "volver", 404): al terminar de pintarla se va a
  // la sección y se limpia el "#". Por qué aquí y no en scrollBehavior: allí la sección aún no existe.
  nuxtApp.hooks.hook('page:finish', () => {
    if (!arrived || location.hash.length < 2) return
    const el = document.getElementById(decodeURIComponent(location.hash.slice(1)))
    if (!el) return
    const router = useRouter()
    const current = router.currentRoute.value
    if (current.hash) void router.replace({ path: current.path, query: current.query, hash: '' })
    cleanUrl()
    goTo(el, false)
  })
})
