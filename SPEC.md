# cmd+k vol.2 — Surface Redesign Spec

> **Status:** Proposed · **Scope:** UI / surface layer only (the headless `core/` is sound — do not touch it)
> **Authored against:** Nuxt 3.14, Vue 3.5, XState 5, motion-v 2.3
> **One-line mandate:** Stop transcribing words into typography. Abstract intent into interface.

---

## 0. The Principle (read this first)

There is exactly one rule this spec exists to enforce:

> **The surface demonstrates; it does not describe. Content is data; the template is a contract. No sentence ships hardcoded inside a `.vue` file.**

Right now the app *explains itself in prose*. A command palette doesn't need a pitch — it needs to be operated. Every paragraph of marketing copy on the page is intent that **leaked** out of the design and froze into a `<p>`. The fix is not "rewrite the copy." The fix is to make leaking *structurally impossible*: route all human-facing strings through a typed content model, and turn every prose claim into a thing the user can actually *do*.

### The leak, catalogued

| Site | What's there now | What it should be |
| --- | --- | --- |
| `app.vue:40-44` | A 3-sentence lede pitch | A single line of orientation copy from a content model, or nothing — the live trigger speaks for itself |
| `app.vue:56-61` | `.facts` — 4 prose sentences | 4 *interactive proofs* (live mini-demos / one-tap commands), driven by data |
| `app.vue:37-39` | `<h1>` with `<em>pre-solved.</em>` | Headline as data, emphasis as a typed token, not inline markup |
| `app.vue:122` | `'Type a command or search…'` inline | `placeholder` from content model, page-aware |
| `app.vue:196-203` | Brand + key hints hardcoded | `<PaletteFooter>` fed `brand` + `hints[]` props |
| `CommandPalette.vue` | Strings woven through template | Every string a prop, slot, or content-model lookup |

If you can `grep` a human sentence out of `app/` or `components/`, the leak is still open.

---

## 1. Architecture: the three layers, made strict

The codebase already has a beautiful separation the *surface* violates. Make it law.

```
core/           ← headless truth (XState machine, registry, matcher). ZERO strings a user reads. ✅ already clean
content/        ← NEW. all human-facing copy as typed data. the only place sentences live.
components/     ← presentational contracts. props in, events out. NO literal copy, NO business logic.
app/            ← composition root. wires content → components → core.
```

**Rule of placement:**
- A *string a human reads* → `content/`
- A *behavior* → `core/` (it's already there)
- *Pixels* → a component's `<style>` + design tokens
- *Wiring* → `app.vue` / a composable

### 1.1 New: the content model (`content/`)

This is the load-bearing fix. Create `content/site.ts`:

```ts
// content/site.ts — the ONLY place product copy is allowed to exist.
export interface SurfaceContent {
  /** short orientation, <= 8 words. NOT a pitch. */
  headline: { lead: string; emphasis: string }
  /** one sentence max, or null to show nothing */
  orientation: string | null
  /** the trigger's resting label */
  triggerLabel: string
  /** page-aware placeholders, keyed by PageId */
  placeholders: Record<string, string>
  /** proofs replace the prose "facts" — each is a runnable demonstration */
  proofs: Proof[]
  footer: { brand: string; hints: KeyHint[] }
}

/** a Proof is a claim the user can VERIFY by acting, not read. */
export interface Proof {
  id: string
  /** the claim, <= 6 words, as a label not a sentence */
  label: string
  /** the command id this proof invokes, or a literal demo action */
  demonstrates: string // Command['id']
}

export interface KeyHint { keys: string[]; label: string }
```

Why this shape:
- **`headline.emphasis` is data, not `<em>`.** The component decides *how* emphasis renders (token-driven). Designer changes the treatment in one place; copy author never touches markup. (Kills `app.vue:37-39`.)
- **`orientation: string | null`.** The schema *permits silence*. The current lede exists only because a `<p>` was begging to be filled. Make "say nothing" a first-class, type-safe option.
- **`proofs` instead of `facts`.** A fact is read. A proof is *invoked*. Each proof points at a real `Command['id']` — clicking it opens the palette and runs the thing it claims. The page stops asserting "nested pages work" and instead *lets you push one*. This is the literal abstraction of intent-into-UI you asked for.
- **`placeholders` keyed by `PageId`** removes the inline ternary at `CommandPalette.vue:122` and centralizes voice.

---

## 2. Component decomposition

`CommandPalette.vue` is ~414 lines — over the vue-skill 300-line ceiling and doing six jobs. `app.vue` mixes hero, toasts, and hotkeys. Split along contract lines.

### 2.1 Target tree

```
components/
  palette/
    CommandPalette.vue      orchestrator. owns the Motion shell + AnimatePresence. ~120 lines.
    PaletteSearch.vue       input + glass icon + esc kbd. v-model:query. emits keydown.
    PaletteCrumbs.vue       breadcrumb. props: pages[]. pure.
    PaletteList.vue         groups + rows + empty state. props: groups, selected. emits select/hover.
    PaletteRow.vue          one row. props: match, selected. emits select/hover. owns highlight segments.
    PaletteFooter.vue       brand + hints. props: brand, hints[]. ZERO hardcoded copy.
  surface/
    TheHero.vue             headline + orientation + trigger. all from content.
    ProofList.vue           renders Proof[] as interactive chips. emits invoke(commandId).
    TheToaster.vue          toast stack. (extracted from app.vue:65-82)
  AppTrigger.vue            the resting ⌘K button. props: label, isMac. emits open.
```

### 2.2 Contracts (the part that stops the leak)

Every component takes data **in** via typed props and reports intent **out** via typed emits. No component reaches for a global, and no component contains a sentence.

```ts
// PaletteRow.vue — example of the discipline
const { match, selected = false } = defineProps<{
  match: Match
  selected?: boolean
}>()
const emit = defineEmits<{ select: []; hover: [] }>()
// segments() (highlight ranges) lives HERE — it's presentation, moved out of the orchestrator
```

```ts
// PaletteSearch.vue — v-model, page-aware placeholder passed IN (not computed from a ternary inline)
const query = defineModel<string>({ required: true })
const { placeholder } = defineProps<{ placeholder: string }>()
const emit = defineEmits<{ keydown: [e: KeyboardEvent] }>()
```

```ts
// ProofList.vue — THE abstraction. prose facts become invokable affordances.
const { proofs } = defineProps<{ proofs: Proof[] }>()
const emit = defineEmits<{ invoke: [commandId: string] }>()
// template: each proof is a <button> that emits its command id. app.vue routes it to p.run().
```

Use vue-skill idioms throughout: reactive-destructured props with defaults, typed `defineEmits`, `defineModel({ required: true })` to avoid the double-emit, `<template #slot>` shorthand, `useTemplateRef()` for the input focus ref (replaces the raw `ref<HTMLInputElement>` at `CommandPalette.vue:7`).

### 2.3 Slots for escape hatches

`PaletteRow` exposes `#leading` / `#trailing` slots so a consumer can override icon/affordance without forking the component. The default renders `command.icon` and the chevron/hint. This is how you keep it presentational *and* extensible — intent enters through the slot, not through edits.

---

## 3. Design language

The tokens in `assets/css/main.css` are already restrained and good. Extend, don't replace. The leak fix is mostly *removing* type, not adding it.

### 3.1 Type scale — collapse it

The page currently runs a 58px display headline + 17px lede + 14px facts + 14px palette. That's a *content site's* scale bolted onto a *tool*. A command surface wants one dominant element: the input.

```css
:root {
  /* one scale, tool-weighted */
  --type-display: clamp(30px, 4.5vw, 44px);  /* was 58 — dial it down; the tool is the hero, not the headline */
  --type-body:    15px;
  --type-ui:      14px;   /* palette rows, the actual product */
  --type-meta:    12px;   /* hints, crumbs, footer */
  --type-micro:   11px;   /* kbd, group labels */

  /* emphasis as a TOKEN, not <em> markup */
  --emphasis-color: var(--text-faint);
  --emphasis-weight: 650;
}
```

`TheHero` renders `headline.emphasis` wrapped in a `.emphasis` class bound to these tokens. Designer retunes emphasis globally; no markup churn. (This is the structural answer to "stop transferring my words as typography" — emphasis becomes a *design decision applied to data*, not a character the author typed.)

### 3.2 Motion is owned by the machine (already true — formalize it)

`core/machine.ts` emits `direction` (-1/0/+1) and the view reads it (`CommandPalette.vue:68-69`). This is correct and rare — keep it. Formalize the contract in the spec so no one "fixes" it into a prop:

> **Motion contract:** the machine never animates and never touches the DOM. It emits *discrete* state + a `direction` hint. The view owns *all* spring config. Springs morph *between* machine states; they never *drive* state. `SETTLE` is the view telling the machine motion finished. Do not add animation values to `PaletteContext`.

Centralize the two spring configs (`CommandPalette.vue:78-79`) into `content/motion.ts` (or `app/motion.ts`) as named exports `springPanel` / `springPage` so every component shares one physics vocabulary.

### 3.3 Dark mode + reduced motion (currently missing)

- Add a `@media (prefers-color-scheme: dark)` token block. The token architecture already supports it — only values change.
- Honor `prefers-reduced-motion`: when set, springs degrade to `{ duration: 0 }` opacity-only transitions. Wire via a `useReducedMotion()` VueUse composable feeding the `:transition` binding. Accessibility is part of "more better designed."

---

## 4. The hero, reconceived

Replace the prose hero with a **demonstrative** one. The page's job is to make you press ⌘K, then prove the four claims by *doing* them.

```
┌────────────────────────────────────────┐
│  ● headless · statechart · analog       │  ← eyebrow (kept; it's a label, not prose)
│                                         │
│  The command surface                    │  ← headline.lead
│  pre-solved                             │  ← headline.emphasis (token-styled)
│                                         │
│  ┌─────────────────────────────┐        │
│  │ 🔍 Search or jump to…   ⌘ K │        │  ← AppTrigger (the real thing, resting)
│  └─────────────────────────────┘        │
│                                         │
│  [ Copy URL ]  [ Browse → ]             │  ← ProofList: each chip INVOKES a command
│  [ Cycle accent ]  [ esc to go back ]   │     (proves the claim by running it)
└────────────────────────────────────────┘
```

- No lede paragraph. `orientation` is `null` by default; if a single line is truly needed it comes from content, capped at one sentence by review convention.
- The four `.facts` sentences become four `Proof` chips. "Nested pages work" → a chip that *opens* a nested page. "One primitive" → a chip that opens the palette pre-typed to a command. The claim is now unfalsifiable-by-prose and *provable-by-tap*.
- `app.vue` shrinks to a composition root: import content, render `<TheHero :content>`, `<CommandPalette>`, `<TheToaster>`, wire the hotkey + the `ProofList @invoke` → `p.run`.

---

## 5. Acceptance criteria

The redesign is **done** when all hold:

1. **Zero-prose grep.** `grep -rEn '<p|>[A-Z][a-z]+ [a-z]+ [a-z]+' app/ components/` returns no human sentences. Every readable string resolves to `content/`.
2. **No component > 300 lines.** `CommandPalette.vue` is an orchestrator, not a monolith.
3. **Every component is a pure contract:** typed props in, typed emits out, no global reads except the orchestrator and `app.vue`.
4. **Proofs are invokable.** Each `Proof` maps to a real `Command['id']`; clicking it performs that command. (The page can be *operated*, not just *read*.)
5. **Copy changes touch only `content/`.** Re-theming touches only tokens. The two never cross.
6. **Motion contract intact:** no animation values in `PaletteContext`; springs centralized; `prefers-reduced-motion` honored.
7. **Dark mode** renders correctly from tokens alone.
8. **a11y:** input has a label (`useId`), rows are reachable by keyboard (already true via the machine), focus ring visible, reduced-motion respected.
9. `vue-tsc` clean, hydration warnings clean (the `isMac` deferral pattern at `app.vue:18-21` is correct — keep it).

---

## 6. Migration plan (incremental, each step shippable)

1. **Extract content.** Create `content/site.ts` + `content/motion.ts`. Move every string out of `app.vue`/`CommandPalette.vue` into it. No visual change yet — pure de-leak. *(This alone satisfies the core complaint.)*
2. **Split the palette.** Carve `PaletteSearch`/`Crumbs`/`List`/`Row`/`Footer` out of `CommandPalette.vue` with the contracts in §2.2.
3. **Split the surface.** Extract `TheHero`, `TheToaster`, `AppTrigger`; reduce `app.vue` to wiring.
4. **Replace facts with proofs.** Build `ProofList`; delete the `.facts` prose; wire `@invoke` → `p.run`.
5. **Tune the design language.** Apply §3 type scale, emphasis token, centralized springs.
6. **Add dark mode + reduced motion.**
7. **Verify** against §5. Run `nuxt dev`, screenshot, confirm the grep is clean.

---

## 7. Non-goals

- **Do not touch `core/`.** The machine, matcher, and registry are correct. The leak is entirely in the surface.
- No new dependencies beyond VueUse (for `useReducedMotion`/`useId` ergonomics) — already idiomatic for this stack.
- Not a copy rewrite. We're not making the prose *better*; we're making prose *structurally unable to leak*. Better copy is a content-layer concern handled after the architecture holds.
```

