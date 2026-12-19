<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  name: string;
  strategy: 'S-Fail' | 'S-Default' | 'S-Degrade';
  when: string;
}>();

const tone = computed(() =>
  props.strategy === 'S-Fail' ? 'fail' : props.strategy === 'S-Degrade' ? 'degrade' : 'default',
);

const label = computed(() =>
  props.strategy === 'S-Fail' ? '必须实现' : props.strategy === 'S-Degrade' ? '可不实现' : '有默认实现',
);
</script>

<template>
  <article class="spi-card" :class="`spi-${tone}`">
    <header>
      <code>{{ name }}</code>
      <span class="strategy">{{ label }}</span>
    </header>
    <p>{{ when }}</p>
  </article>
</template>

<style scoped>
.spi-card {
  border: 1px solid var(--vp-c-divider);
  border-left-width: 3px;
  border-radius: 8px;
  padding: 0.85rem 1rem;
  background: var(--vp-c-bg-soft);
  margin: 0 0 0.75rem;
}
.spi-fail {
  border-left-color: var(--scorpio-fail);
}
.spi-degrade {
  border-left-color: var(--scorpio-degrade);
}
.spi-default {
  border-left-color: var(--scorpio-default);
}
header {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: baseline;
  margin-bottom: 0.35rem;
}
code {
  font-size: 14px;
  color: var(--vp-c-text-1);
  background: transparent;
  padding: 0;
}
.strategy {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  letter-spacing: 0.04em;
  color: var(--vp-c-text-2);
}
p {
  margin: 0;
  color: var(--vp-c-text-2);
  font-size: 14px;
  line-height: 1.6;
}
</style>
