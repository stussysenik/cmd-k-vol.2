/**
 * One physics vocabulary, shared by every component. Springs morph *between*
 * machine states; they never drive state. See SPEC.md §3.2.
 */
export const springPanel = { type: 'spring', stiffness: 460, damping: 38, mass: 0.9 } as const
export const springPage = { type: 'spring', stiffness: 300, damping: 32 } as const
export const springToast = { type: 'spring', stiffness: 420, damping: 34 } as const

/** the degradation applied when the user prefers reduced motion */
export const reduced = { duration: 0 } as const
