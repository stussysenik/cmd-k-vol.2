import { setup, assign } from 'xstate'
import type { PageId } from './types'

/**
 * The palette statechart. This is the single source of discrete truth.
 *
 * The skin renders states; motion morphs *between* them. The machine never
 * touches the DOM and never animates — it only says which discrete state we are
 * in. `direction` is the one concession to the view: +1 when we navigate deeper,
 * -1 when we go back, 0 at rest — so the animation knows which way to slide.
 */

export interface PaletteContext {
  query: string
  /** navigation stack; index 0 is always 'root' */
  pages: PageId[]
  /** selected row within the *currently visible* (filtered) list */
  selected: number
  /** -1 back, +1 deeper, 0 rest — read by the animation layer */
  direction: -1 | 0 | 1
}

export type PaletteEvent =
  | { type: 'OPEN' }
  | { type: 'CLOSE' }
  | { type: 'TOGGLE' }
  | { type: 'SET_QUERY'; query: string }
  | { type: 'MOVE'; delta: number; count: number }
  | { type: 'SET_SELECTED'; index: number }
  | { type: 'PUSH'; page: PageId }
  | { type: 'POP' }
  | { type: 'SETTLE' }

const ROOT: PageId = 'root'

export const paletteMachine = setup({
  types: {
    context: {} as PaletteContext,
    events: {} as PaletteEvent,
  },
  actions: {
    resetView: assign({ query: '', selected: 0 }),
    settle: assign({ direction: 0 }),
  },
  guards: {
    canPop: ({ context }) => context.pages.length > 1,
  },
}).createMachine({
  id: 'palette',
  initial: 'closed',
  context: {
    query: '',
    pages: [ROOT],
    selected: 0,
    direction: 0,
  },
  states: {
    closed: {
      on: {
        OPEN: { target: 'open' },
        TOGGLE: { target: 'open' },
      },
    },
    open: {
      // entering fresh always starts at the root, clean
      entry: assign({ pages: [ROOT], query: '', selected: 0, direction: 0 }),
      on: {
        CLOSE: { target: 'closed' },
        TOGGLE: { target: 'closed' },

        SET_QUERY: {
          actions: assign({
            query: ({ event }) => event.query,
            selected: 0,
          }),
        },

        MOVE: {
          actions: assign({
            selected: ({ context, event }) => {
              const n = event.count
              if (n <= 0) return 0
              // wrap-around feels analog; modular arithmetic, no branches
              return (((context.selected + event.delta) % n) + n) % n
            },
          }),
        },

        SET_SELECTED: {
          actions: assign({ selected: ({ event }) => Math.max(0, event.index) }),
        },

        PUSH: {
          actions: assign({
            pages: ({ context, event }) => [...context.pages, event.page],
            query: '',
            selected: 0,
            direction: 1,
          }),
        },

        POP: {
          guard: 'canPop',
          actions: assign({
            pages: ({ context }) => context.pages.slice(0, -1),
            query: '',
            selected: 0,
            direction: -1,
          }),
        },

        // the view tells us its transition has visually settled
        SETTLE: { actions: 'settle' },
      },
    },
  },
})

export type PaletteMachine = typeof paletteMachine
