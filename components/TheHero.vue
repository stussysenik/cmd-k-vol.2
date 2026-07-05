<script setup lang="ts">
import type { Proof } from '~/content/site'

defineProps<{
  tags: string[]
  headline: { lead: string; emphasis: string }
  orientation: string | null
  triggerLabel: string
  isMac: boolean
  proofs: Proof[]
}>()

const emit = defineEmits<{ open: []; invoke: [commandId: string] }>()
</script>

<template>
  <main class="hero">
    <div class="eyebrow">
      <span class="pip" />
      <span v-for="(tag, i) in tags" :key="tag">
        <span v-if="i > 0" class="dot-sep">·</span> {{ tag }}
      </span>
    </div>

    <h1>
      <span class="lead">{{ headline.lead }}</span><br />
      <span class="emphasis">{{ headline.emphasis }}</span>
    </h1>

    <p v-if="orientation" class="lede">{{ orientation }}</p>

    <AppTrigger :label="triggerLabel" :is-mac="isMac" @open="emit('open')" />

    <ProofList :proofs="proofs" @invoke="emit('invoke', $event)" />
  </main>
</template>

<style scoped>
.hero {
  width: min(100%, 640px);
}
.eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: var(--type-meta);
  font-weight: 500;
  color: var(--text-soft);
  padding: 5px 11px;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--surface);
  box-shadow: var(--shadow-sm);
}
.eyebrow .dot-sep {
  opacity: 0.5;
}
.pip {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--highlight);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--highlight) 18%, transparent);
}
h1 {
  font-size: var(--type-display);
  line-height: 1.04;
  letter-spacing: -0.03em;
  margin: 22px 0 0;
  font-weight: 650;
}
h1 .emphasis {
  color: var(--emphasis-color);
  font-weight: var(--emphasis-weight);
}
.lede {
  font-size: var(--type-body);
  line-height: 1.55;
  color: var(--text-soft);
  max-width: 33em;
  margin: 18px 0 0;
}
.hero :deep(.trigger) {
  margin-top: 28px;
}
</style>
