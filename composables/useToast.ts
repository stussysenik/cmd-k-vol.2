import { ref } from 'vue'

export interface Toast {
  id: number
  text: string
  icon?: string
}

const toasts = ref<Toast[]>([])
let seq = 0

export function useToast() {
  function toast(text: string, icon?: string) {
    const id = ++seq
    toasts.value = [...toasts.value, { id, text, icon }]
    setTimeout(() => {
      toasts.value = toasts.value.filter((t) => t.id !== id)
    }, 2200)
  }
  return { toasts, toast }
}
