<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import { onContentUpdated, useData } from 'vitepress';
import DocIcon from './DocIcon.vue';

const { frontmatter } = useData();
const isDoc = computed(() => frontmatter.value.layout !== 'home' && frontmatter.value.layout !== 'page');

const sidebarCollapsed = ref(false);
const outlineCollapsed = ref(false);
const wide = ref(false);
const ready = ref(false);
const inlineRail = ref(false);
const standaloneRail = ref(false);
const navHost = ref<HTMLElement | null>(null);
let inlineMedia: MediaQueryList | null = null;
let standaloneMedia: MediaQueryList | null = null;

function syncRail() {
  inlineRail.value = !!inlineMedia?.matches;
  standaloneRail.value = !!standaloneMedia?.matches;
  apply();
  void nextTick(syncHost);
}

function syncHost() {
  navHost.value = inlineRail.value && isDoc.value
    ? document.querySelector('.VPLocalNav .container')
    : null;
}

function apply() {
  const root = document.documentElement;
  root.classList.toggle('scorpio-has-rail', isDoc.value && standaloneRail.value);
  root.classList.toggle('scorpio-rail-inline', isDoc.value && inlineRail.value);
  root.classList.toggle('scorpio-sidebar-collapsed', sidebarCollapsed.value);
  root.classList.toggle('scorpio-outline-collapsed', outlineCollapsed.value);
  root.classList.toggle('scorpio-doc-wide', wide.value);
}

onMounted(() => {
  sidebarCollapsed.value = localStorage.getItem('scorpio-docs-sidebar') === '1';
  outlineCollapsed.value = localStorage.getItem('scorpio-docs-outline') === '1';
  wide.value = localStorage.getItem('scorpio-docs-wide') === '1';
  inlineMedia = window.matchMedia('(min-width: 960px) and (max-width: 1279px)');
  standaloneMedia = window.matchMedia('(min-width: 1280px)');
  syncRail();
  inlineMedia.addEventListener('change', syncRail);
  standaloneMedia.addEventListener('change', syncRail);
  ready.value = true;
  void nextTick(syncHost);
});

onUnmounted(() => {
  inlineMedia?.removeEventListener('change', syncRail);
  standaloneMedia?.removeEventListener('change', syncRail);
  document.documentElement.classList.remove('scorpio-has-rail', 'scorpio-rail-inline');
});

onContentUpdated(() => {
  void nextTick(syncHost);
});

watch([sidebarCollapsed, outlineCollapsed, wide, isDoc], () => {
  if (!ready.value) return;
  localStorage.setItem('scorpio-docs-sidebar', sidebarCollapsed.value ? '1' : '0');
  localStorage.setItem('scorpio-docs-outline', outlineCollapsed.value ? '1' : '0');
  localStorage.setItem('scorpio-docs-wide', wide.value ? '1' : '0');
  apply();
  void nextTick(syncHost);
});
</script>

<template>
  <Teleport v-if="isDoc && ready && inlineRail && navHost" :to="navHost">
    <div class="doc-rail-inline">
      <button
        class="rail rail-left"
        type="button"
        :aria-pressed="sidebarCollapsed"
        :title="sidebarCollapsed ? '展开左侧目录' : '收起左侧目录'"
        @click="sidebarCollapsed = !sidebarCollapsed"
      >
        <DocIcon :name="sidebarCollapsed ? 'expand' : 'collapse'" :size="16" />
        <span>{{ sidebarCollapsed ? '展开目录' : '收起目录' }}</span>
      </button>
      <button
        class="wide"
        type="button"
        :aria-pressed="wide"
        :title="wide ? '恢复默认宽度' : '加宽正文'"
        @click="wide = !wide"
      >
        <DocIcon name="wide" :size="15" />
        <span>{{ wide ? '默认宽度' : '加宽正文' }}</span>
      </button>
    </div>
  </Teleport>

  <div v-else-if="isDoc && ready && standaloneRail" class="doc-railbar">
    <button
      class="rail rail-left"
      type="button"
      :aria-pressed="sidebarCollapsed"
      :title="sidebarCollapsed ? '展开左侧目录' : '收起左侧目录'"
      @click="sidebarCollapsed = !sidebarCollapsed"
    >
      <DocIcon :name="sidebarCollapsed ? 'expand' : 'collapse'" :size="16" />
      <span>{{ sidebarCollapsed ? '展开目录' : '收起目录' }}</span>
    </button>
    <div class="rail-end">
      <button
        class="wide"
        type="button"
        :aria-pressed="wide"
        :title="wide ? '恢复默认宽度' : '加宽正文'"
        @click="wide = !wide"
      >
        <DocIcon name="wide" :size="15" />
        <span>{{ wide ? '默认宽度' : '加宽正文' }}</span>
      </button>
      <button
        class="rail rail-right"
        type="button"
        :aria-pressed="outlineCollapsed"
        :title="outlineCollapsed ? '展开本页目录' : '收起本页目录'"
        @click="outlineCollapsed = !outlineCollapsed"
      >
        <DocIcon name="outline" :size="15" />
        <span>{{ outlineCollapsed ? '展开大纲' : '收起大纲' }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.doc-railbar,
.doc-rail-inline {
  display: none;
}

.rail,
.wide {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 28px;
  padding: 0 8px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: 12px;
  cursor: pointer;
}

.rail:hover,
.wide:hover,
.rail[aria-pressed='true'],
.wide[aria-pressed='true'] {
  border-color: var(--scorpio-copper);
  color: var(--scorpio-copper);
}

.rail-end {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-left: auto;
}

@media (min-width: 960px) and (max-width: 1279px) {
  .doc-rail-inline {
    display: flex;
    flex: 1;
    align-items: center;
    justify-content: space-between;
    min-width: 0;
    height: 48px;
    padding: 0 4px 0 16px;
  }
}

@media (min-width: 1280px) {
  .doc-railbar {
    position: fixed;
    top: var(--vp-nav-height);
    right: 0;
    left: var(--vp-sidebar-width);
    z-index: 25;
    display: flex;
    align-items: center;
    height: 40px;
    padding: 0 20px 0 16px;
    border-bottom: 1px solid var(--vp-c-divider);
    background: var(--vp-c-bg);
  }
}

@media (min-width: 1440px) {
  .doc-railbar {
    left: calc((100vw - var(--vp-layout-max-width)) / 2 + var(--vp-sidebar-width));
    padding-right: calc((100vw - var(--vp-layout-max-width)) / 2 + 20px);
  }
}
</style>
