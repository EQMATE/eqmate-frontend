// One short confirmation message, shown by <Toast /> in the layout (not in Figma).
type Listener = () => void

let message: string | null = null
let timer: ReturnType<typeof setTimeout> | undefined
const listeners = new Set<Listener>()

function emit(next: string | null) {
  message = next
  listeners.forEach((listener) => listener())
}

export function showToast(text: string, ms = 3000) {
  clearTimeout(timer)
  emit(text)
  timer = setTimeout(() => emit(null), ms)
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
