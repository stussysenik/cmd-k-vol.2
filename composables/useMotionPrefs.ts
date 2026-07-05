import { computed, type ComputedRef } from 'vue'
import { useReducedMotion } from 'motion-v'
import { reduced, springPage, springPanel, springToast } from '~/content/motion'

/**
 * Resolves the shared springs against the user's motion preference. When the OS
 * asks for reduced motion, every transition degrades to an instant opacity swap.
 * Accessibility is part of the design contract — see SPEC.md §3.3.
 */
export function useMotionPrefs(): {
  isReduced: ComputedRef<boolean>
  panel: ComputedRef<object>
  page: ComputedRef<object>
  toast: ComputedRef<object>
} {
  const prefersReduced = useReducedMotion()
  const isReduced = computed(() => prefersReduced.value === true)
  const wrap = (spring: object) => computed(() => (isReduced.value ? reduced : spring))
  return {
    isReduced,
    panel: wrap(springPanel),
    page: wrap(springPage),
    toast: wrap(springToast),
  }
}
