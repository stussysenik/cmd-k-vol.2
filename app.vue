<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { demoCommands } from '~/commands/demo'
import { site } from '~/content/site'

const p = usePalette()
const { toasts } = useToast()

let dispose: (() => void) | null = null

function hotkey(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    p.toggle()
  }
}

// a proof proves itself by performing a real command. navigation proofs open
// the palette so you watch the page slide; side-effects just fire.
function invoke(commandId: string) {
  const cmd = p.registry.all().find((c) => c.id === commandId)
  if (!cmd) return
  if (cmd.meta?.opens) {
    p.open()
    nextTick(() => p.run(cmd))
  } else {
    p.run(cmd)
  }
}

// default to the SSR-safe value, correct it after mount to avoid hydration drift
const isMac = ref(true)

onMounted(() => {
  isMac.value = /mac/i.test(navigator.platform)
  dispose = p.registry.register(...demoCommands)
  window.addEventListener('keydown', hotkey)
})
onBeforeUnmount(() => {
  dispose?.()
  window.removeEventListener('keydown', hotkey)
})
</script>

<template>
  <div class="page">
    <TheHero
      :tags="site.tags"
      :headline="site.headline"
      :orientation="site.orientation"
      :trigger-label="site.triggerLabel"
      :is-mac="isMac"
      :proofs="site.proofs"
      @open="p.open()"
      @invoke="invoke"
    />

    <ClientOnly>
      <TheToaster :toasts="toasts" />
    </ClientOnly>

    <CommandPalette />
  </div>
</template>

<style scoped>
.page {
  min-height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 24px;
  background:
    radial-gradient(80% 60% at 50% -10%, var(--bg-sunken) 0%, var(--bg) 60%) no-repeat;
}
</style>
