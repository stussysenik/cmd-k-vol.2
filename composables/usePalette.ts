import { createActor, type Actor } from 'xstate'
import { computed, shallowRef, triggerRef, type ComputedRef } from 'vue'
import {
  paletteMachine,
  Registry,
  search,
  type Command,
  type CommandContext,
  type Match,
  type PaletteContext,
} from '~/core'

/**
 * One brain, shared app-wide. The machine holds discrete truth; the registry
 * holds the commands; everything reactive is *derived*, never duplicated.
 */

let _actor: Actor<typeof paletteMachine> | null = null
let _registry: Registry | null = null
const _commands = shallowRef<Command[]>([])
const _snapshot = shallowRef<{ value: string; context: PaletteContext } | null>(null)

function ensure() {
  if (_actor && _registry) return { actor: _actor, registry: _registry }

  const registry = new Registry()
  const actor = createActor(paletteMachine).start()

  const syncCommands = () => {
    _commands.value = registry.all()
    triggerRef(_commands)
  }
  registry.subscribe(syncCommands)
  syncCommands()

  const syncSnapshot = () => {
    const s = actor.getSnapshot()
    _snapshot.value = { value: String(s.value), context: s.context }
    triggerRef(_snapshot)
  }
  actor.subscribe(syncSnapshot)
  syncSnapshot()

  _actor = actor
  _registry = registry
  return { actor, registry }
}

export interface PaletteApi {
  registry: Registry
  // reactive state
  isOpen: ComputedRef<boolean>
  query: ComputedRef<string>
  pages: ComputedRef<string[]>
  currentPage: ComputedRef<string>
  depth: ComputedRef<number>
  selected: ComputedRef<number>
  direction: ComputedRef<-1 | 0 | 1>
  matches: ComputedRef<Match[]>
  active: ComputedRef<Command | undefined>
  // actions
  open: () => void
  close: () => void
  toggle: () => void
  setQuery: (q: string) => void
  move: (delta: number) => void
  setSelected: (i: number) => void
  push: (page: string) => void
  pop: () => void
  /** run the currently-selected command (or one passed explicitly) */
  run: (cmd?: Command) => void
  /** the keyboard interpreter for when the palette is open */
  onKeydown: (e: KeyboardEvent) => void
  define: Registry['register']
}

export function usePalette(): PaletteApi {
  const { actor, registry } = ensure()

  const ctx = computed(() => _snapshot.value?.context)
  const isOpen = computed(() => _snapshot.value?.value === 'open')
  const query = computed(() => ctx.value?.query ?? '')
  const pages = computed(() => ctx.value?.pages ?? ['root'])
  const currentPage = computed(() => pages.value[pages.value.length - 1] ?? 'root')
  const depth = computed(() => pages.value.length - 1)
  const selected = computed(() => ctx.value?.selected ?? 0)
  const direction = computed(() => ctx.value?.direction ?? 0)

  const matches = computed<Match[]>(() => {
    // touch _commands so we recompute when the registry changes
    void _commands.value
    const pageCmds = registry.page(currentPage.value)
    return search(pageCmds, query.value)
  })

  const active = computed(() => matches.value[selected.value]?.command)

  const open = () => actor.send({ type: 'OPEN' })
  const close = () => actor.send({ type: 'CLOSE' })
  const toggle = () => actor.send({ type: 'TOGGLE' })
  const setQuery = (q: string) => actor.send({ type: 'SET_QUERY', query: q })
  const move = (delta: number) =>
    actor.send({ type: 'MOVE', delta, count: matches.value.length })
  const setSelected = (i: number) => actor.send({ type: 'SET_SELECTED', index: i })
  const push = (page: string) => actor.send({ type: 'PUSH', page })
  const pop = () => actor.send({ type: 'POP' })

  async function run(cmd?: Command) {
    const target = cmd ?? active.value
    if (!target || !target.perform) {
      // pure container with no perform: nothing to do
      return
    }
    // track whether the command navigated *itself* (via ctx.push/pop) so the
    // default "close on success" doesn't yank a freshly-opened page shut.
    let navigated = false
    const ctx: CommandContext = {
      query: query.value,
      push: (page) => {
        navigated = true
        push(page)
      },
      pop: () => {
        navigated = true
        pop()
      },
      close,
    }

    const result = await target.perform(ctx)
    // interpret the return value — the whole navigation contract in one place
    if (typeof result === 'string') {
      push(result)
    } else if (result && typeof result === 'object') {
      if ('page' in result) push(result.page)
      else if ('keepOpen' in result && !result.keepOpen) close()
      // { keepOpen: true } => stay put
    } else if (!navigated) {
      // void + no self-navigation => default behavior: close
      close()
    }
  }

  function onKeydown(e: KeyboardEvent) {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        move(1)
        break
      case 'ArrowUp':
        e.preventDefault()
        move(-1)
        break
      case 'Enter':
        e.preventDefault()
        run()
        break
      case 'Escape':
        e.preventDefault()
        if (depth.value > 0) pop()
        else close()
        break
      case 'Backspace':
        // empty query + nested => go back a page (analog "delete the breadcrumb")
        if (query.value === '' && depth.value > 0) {
          e.preventDefault()
          pop()
        }
        break
      default:
        break
    }
  }

  return {
    registry,
    isOpen,
    query,
    pages,
    currentPage,
    depth,
    selected,
    direction,
    matches,
    active,
    open,
    close,
    toggle,
    setQuery,
    move,
    setSelected,
    push,
    pop,
    run,
    onKeydown,
    define: registry.register.bind(registry),
  }
}
