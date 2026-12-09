import { onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue'
import { mostVisibleSection, navKeyForSection, type NavKey } from '~/utils/sectionNav'

// Escucha el scroll y el resize (limitado a 1 vez por frame) y expone la clave de navegación
// correspondiente a la sección más visible en <main>. Fuera de la home devuelve siempre null.
export function useActiveSection(isHome: Ref<boolean>) {
  const activeSection = ref<NavKey | null>(null)
  let rafId = 0

  function update() {
    rafId = 0
    if (!isHome.value) {
      activeSection.value = null
      return
    }
    const rects = Array.from(document.querySelectorAll<HTMLElement>('main section[id]')).map((el) => {
      const r = el.getBoundingClientRect()
      return { id: el.id, top: r.top, bottom: r.bottom }
    })
    activeSection.value = navKeyForSection(mostVisibleSection(rects, window.innerHeight))
  }

  function schedule() {
    if (!isHome.value) {
      if (rafId) {
        cancelAnimationFrame(rafId)
        rafId = 0
      }
      activeSection.value = null
      return
    }
    if (rafId) return
    rafId = requestAnimationFrame(update)
  }

  onMounted(() => {
    // Por qué schedule() y no update(): medir las secciones justo al hidratar fuerza un cálculo de layout síncrono dentro de
    // la misma tarea larga (Lighthouse lo marca como forced reflow). En el siguiente frame el navegador ya lo habrá hecho.
    schedule()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule, { passive: true })
  })

  onBeforeUnmount(() => {
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', schedule)
    if (rafId) cancelAnimationFrame(rafId)
  })

  watch(
    isHome,
    () => {
      if (typeof window === 'undefined') return
      schedule()
    },
    { flush: 'post' },
  )

  return { activeSection, update: schedule }
}
