<script setup lang="ts">
const { label, isMac = true } = defineProps<{
  label: string
  isMac?: boolean
}>()

const emit = defineEmits<{ open: [] }>()
</script>

<template>
  <button class="trigger" @click="emit('open')">
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="2" />
      <path d="m20 20-3.5-3.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
    </svg>
    <span>{{ label }}</span>
    <kbd class="trigger-kbd">{{ isMac ? '⌘' : 'Ctrl' }}</kbd>
    <kbd class="trigger-kbd">K</kbd>
  </button>
</template>

<style scoped>
.trigger {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  width: min(100%, 380px);
  border: 1px solid var(--border-strong);
  background: var(--surface);
  border-radius: 12px;
  cursor: pointer;
  font-size: var(--type-body);
  color: var(--text-faint);
  font-family: var(--font);
  box-shadow: var(--shadow-sm);
  transition:
    border-color 0.15s var(--ease-out),
    box-shadow 0.15s var(--ease-out),
    transform 0.06s var(--ease-out);
}
.trigger:hover {
  border-color: var(--text-faint);
  box-shadow: var(--shadow-pop);
}
.trigger:active {
  transform: translateY(1px);
}
.trigger svg {
  color: var(--text-faint);
}
.trigger span {
  flex: 1;
  text-align: left;
}
.trigger-kbd {
  font-family: var(--font);
}
</style>
