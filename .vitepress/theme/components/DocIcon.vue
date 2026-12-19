<script setup lang="ts">
import { computed } from 'vue';
import { icons } from '../icons';

const props = withDefaults(defineProps<{
  name: string;
  size?: number;
}>(), {
  size: 20,
});

const markup = computed(() => icons[props.name] ?? icons.guide);
</script>

<template>
  <svg
    class="doc-icon"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.6"
    stroke-linecap="square"
    stroke-linejoin="miter"
    aria-hidden="true"
    v-html="markup"
  />
</template>

<style scoped>
.doc-icon {
  display: block;
  flex: none;
}

.doc-icon :deep(.accent) {
  stroke: var(--scorpio-copper);
}

.doc-icon :deep(rect.accent) {
  fill: var(--scorpio-copper);
  stroke: var(--scorpio-copper);
}
</style>
