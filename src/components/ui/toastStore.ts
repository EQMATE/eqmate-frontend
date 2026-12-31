// One short confirmation message, shown by <Toast /> in the layout (not in Figma).
type Listener = () => void

type ToastAction = { label: string; run: () => void }
type ToastMessage = { text: string; action?: ToastAction }
let message: ToastMessage | null = null
let timer: ReturnType<typeof setTimeout> | undefined
const listeners = new Set<Listener>()

function emit(next: ToastMessage | null) {
  message = next
  listeners.forEach((listener) => listener())
}

export function showToast(text: string, ms = 3000, action?: ToastAction) {
  clearTimeout(timer)
  emit({ text, action })
  timer = setTimeout(() => emit(null), ms)
}

export function hideToast() {
  clearTimeout(timer)
  emit(null)
}

export const toastStore = {
  subscribe(listener: Listener) {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
  get: () => message,
}
