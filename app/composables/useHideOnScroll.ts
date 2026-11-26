import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue'
import { headerState, SCROLL_THRESHOLD } from '~/utils/headerState'

// Escucha el scroll (passive + requestAnimationFrame) y expone hidden/solid.
export function useHideOnScroll(menuOpen: Ref<boolean>, focusInside: Ref<boolean>) {
  const hidden = ref(false)
  const solid = ref(false)
  let lastY = 0
  let ticking = false

  function update() {
    ticking = false
    const y = Math.max(window.scrollY, 0)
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
