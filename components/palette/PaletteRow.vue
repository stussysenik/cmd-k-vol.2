<script setup lang="ts">
import { computed } from 'vue'
import type { Match } from '~/core'

const { match, selected = false } = defineProps<{
  match: Match
  selected?: boolean
}>()

const emit = defineEmits<{ select: []; hover: [] }>()

// split the title into [text, isHit] segments from the matcher's ranges.
// presentation detail — lives with the row that renders it, not the orchestrator.
const segments = computed(() => {
  const t = match.command.title
  if (!match.ranges.length) return [{ text: t, hit: false }]
  const out: { text: string; hit: boolean }[] = []
  let cursor = 0
  for (const [s, e] of match.ranges) {
    if (s > cursor) out.push({ text: t.slice(cursor, s), hit: false })
    out.push({ text: t.slice(s, e), hit: true })
    cursor = e
  }
  if (cursor < t.length) out.push({ text: t.slice(cursor), hit: false })
  return out
})
</script>

<template>
  <button
    type="button"
    class="cmdk-row"
    :class="{ sel: selected }"
    @click="emit('select')"
    @mousemove="emit('hover')"
  >
    <slot name="leading">
      <span v-if="match.command.icon" class="cmdk-icon">{{ match.command.icon }}</span>
    </slot>

    <span class="cmdk-text">
      <span class="cmdk-title">
        <span v-for="(seg, si) in segments" :key="si" :class="{ hit: seg.hit }">{{ seg.text }}</span>
      </span>
      <span v-if="match.command.subtitle" class="cmdk-sub">{{ match.command.subtitle }}</span>
    </span>

    <slot name="trailing">
      <kbd v-if="match.command.hint" class="cmdk-hint">{{ match.command.hint }}</kbd>
      <svg
        v-else-if="match.command.meta?.opens"
        class="cmdk-chev"
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
      >
        <path d="m9 6 6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </slot>
  </button>
</template>

<style scoped>
.cmdk-row {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 9px 10px;
  border: none;
  background: transparent;
  border-radius: var(--radius-row);
  cursor: pointer;
  text-align: left;
  color: var(--text);
  font-size: var(--type-ui);
  font-family: var(--font);
  position: relative;
  transition: background 0.12s var(--ease-out);
}
.cmdk-row.sel {
  background: var(--selected);
}
.cmdk-icon {
  width: 22px;
  height: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 15px;
  flex: none;
}
.cmdk-text {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
  flex: 1;
}
.cmdk-title {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.cmdk-title .hit {
  color: var(--highlight);
  font-weight: 600;
}
.cmdk-sub {
  font-size: var(--type-meta);
  color: var(--text-faint);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.cmdk-hint {
  flex: none;
}
.cmdk-chev {
  color: var(--text-faint);
  flex: none;
  opacity: 0;
  transition: opacity 0.12s var(--ease-out);
}
.cmdk-row.sel .cmdk-chev {
  opacity: 1;
}
</style>
