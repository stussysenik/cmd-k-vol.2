<script setup lang="ts">
import type { Proof } from '~/content/site'

defineProps<{ proofs: Proof[] }>()

// the abstraction: a prose "fact" becomes a tappable affordance that PROVES
// itself by invoking a real command. intent enters the UI as an action, not text.
const emit = defineEmits<{ invoke: [commandId: string] }>()
</script>

<template>
  <ul class="proofs">
    <li v-for="proof in proofs" :key="proof.id">
      <button type="button" class="proof" @click="emit('invoke', proof.demonstrates)">
        <span>{{ proof.label }}</span>
        <svg class="proof-arrow" width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="m9 6 6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
    </li>
  </ul>
</template>

<style scoped>
.proofs {
  list-style: none;
  padding: 0;
  margin: 28px 0 0;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.proof {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  border: 1px solid var(--border-strong);
  background: var(--surface);
  border-radius: 999px;
  cursor: pointer;
  font-size: var(--type-meta);
  font-weight: 500;
  font-family: var(--font);
  color: var(--text-soft);
  box-shadow: var(--shadow-sm);
  transition:
    border-color 0.15s var(--ease-out),
    color 0.15s var(--ease-out),
    transform 0.06s var(--ease-out);
}
.proof:hover {
  border-color: var(--text-faint);
  color: var(--text);
}
.proof:hover .proof-arrow {
  transform: translateX(2px);
}
.proof:active {
  transform: translateY(1px);
}
.proof-arrow {
  color: var(--text-faint);
  transition: transform 0.15s var(--ease-out);
}
</style>
