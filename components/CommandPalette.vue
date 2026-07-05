<script setup lang="ts">
import { computed, nextTick, useTemplateRef, watch } from 'vue'
import { site } from '~/content/site'

const p = usePalette()
const { panel, page } = useMotionPrefs()

const search = useTemplateRef<{ focus: () => void }>('search')

// focus the field the instant we open
watch(
  () => p.isOpen.value,
  (open) => {
    if (open) nextTick(() => search.value?.focus())
  },
)

// the input's value flows through the machine; bridge it to v-model
const query = computed({
  get: () => p.query.value,
  set: (v: string) => p.setQuery(v),
})

const placeholder = computed(
  () => site.palette.placeholders[p.currentPage.value] ?? site.palette.placeholders.root,
)

// page transition direction → slide offset. read straight from the machine.
const enterX = computed(() => (p.direction.value < 0 ? -28 : 28))
const exitX = computed(() => (p.direction.value < 0 ? 28 : -28))
</script>

<template>
  <ClientOnly>
    <AnimatePresence>
      <Motion
        v-if="p.isOpen.value"
        key="scrim"
        class="cmdk-scrim"
        :initial="{ opacity: 0 }"
        :animate="{ opacity: 1 }"
        :exit="{ opacity: 0 }"
        :transition="{ duration: 0.18 }"
        @click="p.close()"
      >
        <Motion
          key="panel"
          class="cmdk-panel"
          layout
          :initial="{ opacity: 0, y: 10, scale: 0.97 }"
          :animate="{ opacity: 1, y: 0, scale: 1 }"
          :exit="{ opacity: 0, y: 8, scale: 0.98 }"
          :transition="panel"
          @click.stop
        >
          <div class="cmdk-header">
            <PaletteCrumbs
              v-if="p.depth.value > 0"
              :pages="p.pages.value"
              :root-label="site.palette.rootLabel"
            />
            <PaletteSearch
              ref="search"
              v-model="query"
              :placeholder="placeholder"
              @keydown="p.onKeydown"
            />
          </div>

          <!-- results: morph height (layout) + slide on page change -->
          <Motion layout class="cmdk-body">
            <AnimatePresence mode="popLayout" :initial="false">
              <Motion
                :key="p.currentPage.value"
                class="cmdk-page"
                :initial="{ opacity: 0, x: enterX }"
                :animate="{ opacity: 1, x: 0 }"
                :exit="{ opacity: 0, x: exitX }"
                :transition="page"
              >
                <PaletteList
                  :matches="p.matches.value"
                  :selected="p.selected.value"
                  :query="p.query.value"
                  :empty-label="site.palette.emptyLabel"
                  @select="p.run"
                  @hover="p.setSelected"
                />
              </Motion>
            </AnimatePresence>
          </Motion>

          <PaletteFooter
            :brand="site.palette.footer.brand"
            :hints="site.palette.footer.hints"
          />
        </Motion>
      </Motion>
    </AnimatePresence>
  </ClientOnly>
</template>

<style scoped>
.cmdk-scrim {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding-top: 14vh;
  background: var(--scrim);
  backdrop-filter: blur(4px) saturate(1.05);
  -webkit-backdrop-filter: blur(4px) saturate(1.05);
}
.cmdk-panel {
  width: min(92vw, 588px);
  background: var(--surface);
  border-radius: var(--radius);
  box-shadow: var(--shadow-pop);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transform-origin: top center;
}
.cmdk-header {
  padding: 6px 8px 0;
}
.cmdk-body {
  overflow: hidden;
}
</style>
