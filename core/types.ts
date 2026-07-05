/**
 * The headless core. Zero Vue, zero DOM. This is the entire mental model
 * a user has to imprint: a Command. Everything else is sugar or skin.
 */

/** What happens when a command is chosen. Return a PageId to navigate; return
 *  nothing to just run a side-effect and (by default) close the palette. */
export type CommandResult = void | PageId | { page: PageId } | { keepOpen: boolean }

export type PageId = string

export interface CommandContext {
  /** the live query when the command fired */
  query: string
  /** push a child page onto the stack */
  push: (page: PageId) => void
  /** pop back one page */
  pop: () => void
  /** close the whole palette */
  close: () => void
}

export interface Command {
  /** stable identity; also the default search key */
  id: string
  /** what the user reads */
  title: string
  /** optional second line */
  subtitle?: string
  /** single glyph / emoji / short string used by the skin (kept renderer-agnostic) */
  icon?: string
  /** grouping bucket within a page */
  group?: string
  /** the page this command lives on. omit = root */
  page?: PageId
  /** extra words that should match this command in search */
  keywords?: string[]
  /** trailing hint, e.g. a shortcut like "⌘T" */
  hint?: string
  /** lower = earlier. ties broken by match score then title */
  weight?: number
  /** the one verb. omit for pure navigation containers. */
  perform?: (ctx: CommandContext) => CommandResult | Promise<CommandResult>
  /** escape hatch: a command MAY be backed by its own actor for streaming /
   *  multi-step / NL tools. The default path never touches this. */
  actor?: ToolActorSpec
  /** internal navigation metadata; set by definePage so the skin can show a
   *  "drills into a page" chevron affordance without guessing. */
  meta?: { opens?: PageId }
}

/** Opt-in: power tools upgrade from a callback to a long-lived actor. v0 keeps
 *  this as a typed seam so the surface is stable before the engine lands. */
export interface ToolActorSpec {
  /** human label for the running state */
  label?: string
  /** start the tool; emit() pushes incremental output the skin can render */
  start: (emit: (chunk: ToolChunk) => void, ctx: CommandContext) => void | (() => void)
}

export interface ToolChunk {
  type: 'text' | 'status' | 'error' | 'done'
  value: string
}

/** A matched command carries its score + the title ranges that hit, so the
 *  skin can highlight without re-running the matcher. */
export interface Match {
  command: Command
  score: number
  ranges: [number, number][]
}
