import { onBeforeUnmount, ref } from 'vue'

// Subconjunto de Navigator que necesitamos; inyectable para probar la lógica en node
export interface ClipboardNavigator {
  clipboard?: { writeText: (text: string) => Promise<void> }
}

export type CopyResult = 'copied' | 'unsupported' | 'rejected'

// Lógica pura: nunca lanza; el llamador decide qué hacer si no se pudo copiar (p. ej. seleccionar el texto)
export async function copyText(nav: ClipboardNavigator | undefined, text: string): Promise<CopyResult> {
  if (!nav?.clipboard || typeof nav.clipboard.writeText !== 'function') return 'unsupported'
  try {
    await nav.clipboard.writeText(text)
    return 'copied'
  } catch {
    return 'rejected'
  }
}

export const COPIED_FEEDBACK_MS = 2000

export function useCopyToClipboard(
  getNavigator: () => ClipboardNavigator | undefined = () =>
    typeof navigator === 'undefined' ? undefined : navigator,
  feedbackMs = COPIED_FEEDBACK_MS,
) {
  const copied = ref(false)
  const error = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const clearTimer = () => {
    if (timer !== undefined) clearTimeout(timer)
    timer = undefined
  }

  async function copy(text: string): Promise<boolean> {
    clearTimer()
    const result = await copyText(getNavigator(), text)
    copied.value = result === 'copied'
    error.value = result !== 'copied'
    // Por qué: el aviso es temporal; tras el plazo el botón vuelve a su estado inicial
    timer = setTimeout(() => {
      copied.value = false
      error.value = false
      timer = undefined
    }, feedbackMs)
    return result === 'copied'
  }

  // Por qué: un temporizador vivo tras desmontar tocaría estado de un componente que ya no existe
  onBeforeUnmount(clearTimer)

  return { copied, error, copy }
}
