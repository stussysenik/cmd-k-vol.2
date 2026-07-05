<script setup lang="ts">
import { computed, nextTick, useTemplateRef, watch } from 'vue'
import type { Command, Match } from '~/core'

const { matches, selected, query, emptyLabel } = defineProps<{
  matches: Match[]
  selected: number
  query: string
  emptyLabel: string
}>()

const emit = defineEmits<{ select: [command: Command]; hover: [index: number] }>()

const listEl = useTemplateRef<HTMLElement>('list')

// group ranked matches by bucket, preserving rank + carrying the flat index
interface Group {
  name: string
  rows: { match: Match; index: number }[]
}
const groups = computed<Group[]>(() => {
  const order: string[] = []
  const map = new Map<string, Group['rows']>()
  matches.forEach((match, index) => {
    const name = match.command.group ?? ''
    if (!map.has(name)) {
      map.set(name, [])
      order.push(name)
    }
    map.get(name)!.push({ match, index })
  })
  return order.map((name) => ({ name, rows: map.get(name)! }))
})

// keep the selected row in view as you arrow through — scrolling is the list's job
watch(
  () => selected,
  (i) => {
    nextTick(() => {
      const row = listEl.value?.querySelector<HTMLElement>(`[data-idx="${i}"]`)
      row?.scrollIntoView({ block: 'nearest' })
    })
  },
)
</script>

<template>
  <div ref="list" class="cmdk-list">
    <template v-if="matches.length">
      <div v-for="g in groups" :key="g.name" class="cmdk-group">
        <div v-if="g.name" class="cmdk-group-label">{{ g.name }}</div>
        <div v-for="row in g.rows" :key="row.match.command.id" :data-idx="row.index">
          <PaletteRow
            :match="row.match"
            :selected="row.index === selected"
            @select="emit('select', row.match.command)"
            @hover="emit('hover', row.index)"
          />
        </div>
      </div>
    </template>
    <div v-else class="cmdk-empty">
      <span>{{ emptyLabel }} &ldquo;{{ query }}&rdquo;</span>
    </div>
  </div>
</template>

<style scoped>
.cmdk-list {
  max-height: min(52vh, 420px);
  overflow-y: auto;
  padding: 8px;
  scrollbar-width: thin;
}
.cmdk-group {
  margin-bottom: 4px;
}
.cmdk-group-label {
  font-size: var(--type-micro);
  font-weight: 500;
  letter-spacing: 0.02em;
  color: var(--text-faint);
  padding: 8px 10px 4px;
}
.cmdk-empty {
  padding: 34px 12px;
  text-align: center;
  color: var(--text-faint);
  font-size: var(--type-ui);
}
</style>
