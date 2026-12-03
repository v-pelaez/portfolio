import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue'
import { isProgrammaticScroll } from '~/utils/programmaticScroll'
import { headerState, SCROLL_THRESHOLD } from '~/utils/headerState'

// Escucha el scroll (passive + requestAnimationFrame) y expone hidden/solid.
export function useHideOnScroll(menuOpen: Ref<boolean>, focusInside: Ref<boolean>) {
  const hidden = ref(false)
  const solid = ref(false)
  let lastY = 0
  let ticking = false
  // Por qué se decide en el evento y no en el frame: scrollend puede llegar antes del requestAnimationFrame
  let scriptScroll = false

  function update() {
    ticking = false
    const y = Math.max(window.scrollY, 0)
    // Scroll hecho por script: se sincroniza lastY para que no cuente como bajada, y la cabecera no se oculta
    const fromScript = scriptScroll
    scriptScroll = false
    if (fromScript) {
      lastY = y
      solid.value = headerState({ y, lastY: y, menuOpen: menuOpen.value, focusInside: focusInside.value }).solid
      return
    }
    // Solo se actualiza lastY al superar el umbral, para acumular scrolls pequeños
    if (y > 0 && Math.abs(y - lastY) <= SCROLL_THRESHOLD) {
      const s = headerState({ y, lastY: y, menuOpen: menuOpen.value, focusInside: focusInside.value })
      solid.value = s.solid
      // Por qué: si el menú se abre o el foco entra con la cabecera ya oculta, hay que mostrarla aunque no haya scroll
      if (menuOpen.value || focusInside.value) hidden.value = false
      return
    }
    const s = headerState({ y, lastY, menuOpen: menuOpen.value, focusInside: focusInside.value })
    hidden.value = s.hidden
    solid.value = s.solid
    lastY = y
  }

  function onScroll() {
    if (isProgrammaticScroll()) scriptScroll = true
    if (ticking) return
    ticking = true
    requestAnimationFrame(update)
  }

  onMounted(() => {
    lastY = Math.max(window.scrollY, 0)
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
  })
  onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))

  return { hidden, solid, update }
}
