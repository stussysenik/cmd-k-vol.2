<script setup lang="ts">
import { computed } from 'vue'
import type { PageId } from '~/core'

const { pages, rootLabel } = defineProps<{
  pages: PageId[]
  rootLabel: string
}>()

// derive a readable label from a page id. a transform over data, not authored copy.
function labelFor(id: PageId) {
  if (id === 'root') return rootLabel
  return id.charAt(0).toUpperCase() + id.slice(1).replace(/[-_]/g, ' ')
}

const crumbs = computed(() => pages.map(labelFor))
</script>

<template>
  <div class="cmdk-crumbs">
    <template v-for="(c, i) in crumbs" :key="i">
      <span :class="{ here: i === crumbs.length - 1 }">{{ c }}</span>
      <span v-if="i < crumbs.length - 1" class="sep">/</span>
    </template>
  </div>
</template>

<style scoped>
.cmdk-crumbs {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 8px 2px;
  font-size: var(--type-meta);
  color: var(--text-faint);
}
.cmdk-crumbs .here {
  color: var(--text-soft);
  font-weight: 500;
}
.cmdk-crumbs .sep {
  opacity: 0.5;
}
</style>
