<script setup lang="ts">
import type { KeyHint } from '~/content/site'

defineProps<{
  brand: string
  hints: KeyHint[]
}>()
</script>

<template>
  <div class="cmdk-footer">
    <div class="cmdk-brand">
      <span class="dot" /> {{ brand }}
    </div>
    <div class="cmdk-keys">
      <span v-for="hint in hints" :key="hint.label">
        <kbd v-for="k in hint.keys" :key="k">{{ k }}</kbd> {{ hint.label }}
      </span>
    </div>
  </div>
</template>

<style scoped>
.cmdk-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 9px 14px;
  border-top: 1px solid var(--border);
  background: var(--bg-sunken);
}
.cmdk-brand {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: var(--type-meta);
  font-weight: 600;
  color: var(--text-soft);
  letter-spacing: -0.01em;
}
.cmdk-brand .dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--accent);
}
.cmdk-keys {
  display: flex;
  gap: 14px;
  font-size: var(--type-micro);
  color: var(--text-faint);
}
.cmdk-keys span {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
</style>
