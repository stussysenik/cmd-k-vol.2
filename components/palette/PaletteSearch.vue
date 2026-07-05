<script setup lang="ts">
import { useId, useTemplateRef } from 'vue'

const query = defineModel<string>({ required: true })

const { placeholder } = defineProps<{ placeholder: string }>()

const emit = defineEmits<{ keydown: [e: KeyboardEvent] }>()

const inputId = useId()
const inputEl = useTemplateRef<HTMLInputElement>('input')

defineExpose({ focus: () => inputEl.value?.focus() })
</script>

<template>
  <div class="cmdk-search">
    <label :for="inputId" class="cmdk-glass">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="2" />
        <path d="m20 20-3.5-3.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
      </svg>
    </label>
    <input
      :id="inputId"
      ref="input"
      v-model="query"
      class="cmdk-input"
      :placeholder="placeholder"
      spellcheck="false"
      autocomplete="off"
      @keydown="emit('keydown', $event)"
    />
    <kbd class="cmdk-esc">esc</kbd>
  </div>
</template>

<style scoped>
.cmdk-search {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 8px 12px;
  border-bottom: 1px solid var(--border);
}
.cmdk-glass {
  color: var(--text-faint);
  flex: none;
  display: inline-flex;
  cursor: text;
}
.cmdk-input {
  flex: 1;
  border: none;
  outline: none;
  background: transparent;
  font-size: 16px;
  font-family: var(--font);
  color: var(--text);
  padding: 2px 0;
}
.cmdk-input::placeholder {
  color: var(--text-faint);
}
.cmdk-esc {
  opacity: 0.7;
}
</style>
