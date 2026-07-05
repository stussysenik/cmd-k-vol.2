import { defineCommand, definePage, type Command } from '~/core'
import { useToast } from '~/composables/useToast'

/**
 * A demonstration command set. This is exactly what a *user* of the palette
 * writes — plain objects, one primitive. Nothing here imports the skin or the
 * machine. Bind your own and they show up, animated, navigable, searchable.
 */
const { toast } = useToast()

export const demoCommands: Command[] = [
  // ── Suggestions ───────────────────────────────────────────────
  defineCommand({
    id: 'copy-url',
    title: 'Copy current URL',
    subtitle: 'Put this page on your clipboard',
    icon: '🔗',
    group: 'Suggestions',
    hint: '⌘C',
    keywords: ['link', 'share', 'clipboard'],
    perform: ({ close }) => {
      if (import.meta.client) navigator.clipboard?.writeText(location.href).catch(() => {})
      toast('Copied URL to clipboard', '🔗')
      close()
    },
  }),
  defineCommand({
    id: 'toggle-accent',
    title: 'Cycle accent color',
    subtitle: 'Watch the theme tokens morph',
    icon: '🎨',
    group: 'Suggestions',
    keywords: ['theme', 'color', 'brand'],
    perform: () => {
      if (import.meta.client) {
        const accents = ['#1d4ed8', '#7c3aed', '#db2777', '#059669', '#ea580c']
        const cur = getComputedStyle(document.documentElement).getPropertyValue('--highlight').trim()
        const next = accents[(accents.indexOf(cur) + 1) % accents.length] ?? accents[0]
        document.documentElement.style.setProperty('--highlight', next)
        toast('Accent → ' + next, '🎨')
      }
      return { keepOpen: true }
    },
  }),

  // ── Pages (navigation containers) ─────────────────────────────
  definePage({
    id: 'open-components',
    title: 'Browse components',
    subtitle: 'A nested page — watch it slide',
    icon: '🧩',
    group: 'Navigate',
    keywords: ['library', 'ui'],
    opens: 'components',
  }),
  definePage({
    id: 'open-account',
    title: 'Account settings',
    icon: '⚙️',
    group: 'Navigate',
    keywords: ['profile', 'preferences'],
    opens: 'account',
  }),

  // ── Create ────────────────────────────────────────────────────
  defineCommand({
    id: 'new-doc',
    title: 'New document',
    icon: '📄',
    group: 'Create',
    hint: '⌘N',
    perform: ({ close }) => {
      toast('Created a new document', '📄')
      close()
    },
  }),
  defineCommand({
    id: 'new-issue',
    title: 'New issue',
    icon: '🐛',
    group: 'Create',
    perform: ({ close }) => {
      toast('Opened a new issue', '🐛')
      close()
    },
  }),

  // ── components page ───────────────────────────────────────────
  ...['Button', 'Dialog', 'Tooltip', 'Command Palette', 'Tabs', 'Toast'].map((name) =>
    defineCommand({
      id: 'cmp-' + name.toLowerCase().replace(/\s+/g, '-'),
      title: name,
      icon: '🧩',
      page: 'components',
      perform: ({ close }) => {
        toast('Inserted ' + name, '🧩')
        close()
      },
    }),
  ),

  // ── account page ──────────────────────────────────────────────
  defineCommand({
    id: 'acc-profile',
    title: 'Profile',
    subtitle: 'Name, avatar, handle',
    icon: '🙂',
    page: 'account',
    perform: ({ close }) => {
      toast('Opened profile', '🙂')
      close()
    },
  }),
  defineCommand({
    id: 'acc-billing',
    title: 'Billing',
    subtitle: 'Plan & invoices',
    icon: '💳',
    page: 'account',
    perform: ({ close }) => {
      toast('Opened billing', '💳')
      close()
    },
  }),
  defineCommand({
    id: 'acc-logout',
    title: 'Log out',
    icon: '🚪',
    page: 'account',
    perform: ({ close }) => {
      toast('Logged out', '🚪')
      close()
    },
  }),
]
