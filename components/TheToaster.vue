<script setup lang="ts">
import type { Toast } from '~/composables/useToast'

defineProps<{ toasts: Toast[] }>()

const { toast } = useMotionPrefs()
</script>

<template>
  <div class="toasts">
    <AnimatePresence>
      <Motion
        v-for="t in toasts"
        :key="t.id"
        class="toast"
        :initial="{ opacity: 0, y: 14, scale: 0.96 }"
        :animate="{ opacity: 1, y: 0, scale: 1 }"
        :exit="{ opacity: 0, y: 8, scale: 0.97 }"
        :transition="toast"
      >
        <span v-if="t.icon" class="toast-icon">{{ t.icon }}</span>
        <span>{{ t.text }}</span>
      </Motion>
    </AnimatePresence>
  </div>
</template>

<style scoped>
.toasts {
  position: fixed;
  bottom: 26px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  gap: 8px;
  z-index: 1100;
  align-items: center;
}
.toast {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  padding: 10px 15px;
  background: var(--toast-bg);
  color: var(--toast-fg);
  border-radius: 11px;
  font-size: 13.5px;
  box-shadow: var(--shadow-pop);
  white-space: nowrap;
}
.toast-icon {
  font-size: 15px;
}
</style>
