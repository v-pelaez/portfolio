import { computed, ref } from 'vue'

// Estado del menú móvil sin tocar el DOM, para poder probarlo en node.
export function useMenu() {
  const open = ref(false)
  const ariaExpanded = computed(() => (open.value ? 'true' : 'false'))

  function toggle() {
    open.value = !open.value
  }

  function close() {
    open.value = false
  }

  // Devuelve true si la tecla cerró el menú (el llamador devuelve el foco al botón)
  function onKeydown(event: { key: string }): boolean {
    if (event.key === 'Escape' && open.value) {
      close()
      return true
    }
    return false
  }

  return { open, ariaExpanded, toggle, close, onKeydown }
}
