import type { Command, PageId } from './types'

/**
 * `defineCommand` is the whole authoring surface. It does nothing clever — it
 * just gives you types and identity. That is the point: the thing you imprint is
 * a plain object, not an API.
 */
export function defineCommand(cmd: Command): Command {
  return cmd
}

/** Define a navigation container: a command that, when chosen, opens a child page. */
export function definePage(
  cmd: Omit<Command, 'perform'> & { opens: PageId },
): Command {
  const { opens, ...rest } = cmd
  return { ...rest, meta: { opens }, perform: ({ push }) => push(opens) }
}

type Listener = () => void

/**
 * A minimal observable command store. Plain JS so any skin (Vue today, React or
 * an immediate-mode canvas tomorrow) can subscribe. No framework inside.
 */
export class Registry {
  private commands = new Map<string, Command>()
  private listeners = new Set<Listener>()

  constructor(initial: Command[] = []) {
    for (const c of initial) this.commands.set(c.id, c)
  }

  register(...cmds: Command[]): () => void {
    for (const c of cmds) this.commands.set(c.id, c)
    this.emit()
    return () => {
      for (const c of cmds) this.commands.delete(c.id)
      this.emit()
    }
  }

  unregister(id: string): void {
    if (this.commands.delete(id)) this.emit()
  }

  /** all commands that live on a given page (root by default) */
  page(pageId: PageId = 'root'): Command[] {
    const out: Command[] = []
    for (const c of this.commands.values()) {
      if ((c.page ?? 'root') === pageId) out.push(c)
    }
    return out
  }

  all(): Command[] {
    return [...this.commands.values()]
  }

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn)
    return () => this.listeners.delete(fn)
  }

  private emit() {
    for (const fn of this.listeners) fn()
  }
}
