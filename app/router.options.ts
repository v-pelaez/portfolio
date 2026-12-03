import type { RouterConfig } from '@nuxt/schema'

// Scroll del router. Por qué se reemplaza el de Nuxt: los saltos a secciones los hace el plugin
// section-nav (suave o instantáneo según prefers-reduced-motion, con foco y sin "#" en la URL),
// y el router no debe volver a mover la página por un cambio de hash o de estado en la misma ruta.
export default <RouterConfig>{
  scrollBehavior(to, from, savedPosition) {
    // Atrás/adelante: donde estaba el lector
    if (savedPosition) return savedPosition
    // Misma ruta (cambio de hash o query): no mover nada
    if (to.path === from.path) return false
    // Primera carga: la restauración de sección o el hash los gestiona section-nav
    if (!from.name) return to.hash ? false : { left: 0, top: 0 }
    // Otra página: arriba. Si trae hash, el scroll lo hace section-nav al terminar la carga de la página
    // (page:finish); devolver aquí { el } saltaría antes de que exista la sección y dejaría el "#" en la URL
    return to.hash ? false : { left: 0, top: 0 }
  },
}
