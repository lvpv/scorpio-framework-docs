<script setup lang="ts">
import { computed } from 'vue';
import { useData } from 'vitepress';
import { sectionIcon } from '../icons';
import DocIcon from './DocIcon.vue';

const { page, frontmatter } = useData();

const show = computed(() => {
  const path = page.value.relativePath;
  return path.endsWith('.md') && !path.startsWith('modules/') && frontmatter.value.layout !== 'home';
});

const icon = computed(() => sectionIcon(page.value.relativePath));
</script>

<template>
  <div v-if="show" class="doc-lead" aria-hidden="true">
    <span class="doc-lead-icon">
      <DocIcon :name="icon" :size="18" />
    </span>
  </div>
</template>

<style scoped>
.doc-lead {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 0 18px;
  color: var(--vp-c-text-2);
  font-size: 13px;
}

.doc-lead-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  color: var(--scorpio-ink);
  background: var(--scorpio-board);
}
</style>
