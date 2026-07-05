/**
 * content/ — the ONLY place product copy is allowed to live.
 *
 * If you can grep a human-facing sentence out of app/ or components/, the leak
 * this layer exists to seal is open again. Components receive these as typed
 * props; they never hardcode copy. See SPEC.md §1.1.
 */
import type { PageId } from '~/core'

/** a claim the user VERIFIES by acting, not a sentence they read. */
export interface Proof {
  id: string
  /** <= 3 words; a label, never a sentence */
  label: string
  /** the Command['id'] this proof invokes when tapped */
  demonstrates: string
}

export interface KeyHint {
  keys: string[]
  label: string
}

export interface SurfaceContent {
  /** short eyebrow tags — labels, not prose */
  tags: string[]
  /** emphasis is DATA, not <em> markup; the component styles it via tokens */
  headline: { lead: string; emphasis: string }
  /** one sentence max, or null to say nothing (silence is first-class) */
  orientation: string | null
  /** the resting trigger label */
  triggerLabel: string
  palette: {
    /** page-aware placeholders, keyed by PageId; falls back to `root` */
    placeholders: Record<PageId, string>
    /** label for the root crumb */
    rootLabel: string
    /** prefix before the echoed query in the empty state */
    emptyLabel: string
    footer: { brand: string; hints: KeyHint[] }
  }
  /** prose facts → invokable proofs */
  proofs: Proof[]
}

export const site: SurfaceContent = {
  tags: ['headless', 'statechart-driven', 'analog'],
  headline: { lead: 'The command surface', emphasis: 'pre-solved' },
  // null on purpose: the live trigger and the proofs speak for themselves.
  orientation: null,
  triggerLabel: 'Search or jump to…',
  palette: {
    placeholders: {
      root: 'Type a command or search…',
      components: 'Search components…',
      account: 'Search settings…',
    },
    rootLabel: 'Home',
    emptyLabel: 'No results for',
    footer: {
      brand: 'cmd+k',
      hints: [
        { keys: ['↑', '↓'], label: 'navigate' },
        { keys: ['↵'], label: 'select' },
        { keys: ['esc'], label: 'back' },
      ],
    },
  },
  // each proof maps to a real command id in commands/demo.ts and is invoked on tap.
  proofs: [
    { id: 'proof-run', label: 'Copy this URL', demonstrates: 'copy-url' },
    { id: 'proof-morph', label: 'Morph the theme', demonstrates: 'toggle-accent' },
    { id: 'proof-page', label: 'Browse components', demonstrates: 'open-components' },
    { id: 'proof-drill', label: 'Account settings', demonstrates: 'open-account' },
  ],
}
