<script setup lang="ts">
import { computed } from 'vue';
import { useData, withBase } from 'vitepress';
import { modulesById } from '../../modules';
import DocIcon from './DocIcon.vue';

const groupLabel: Record<string, string> = {
  start: '先跑起来',
  app: '业务系统',
  feature: '按功能添加',
  enable: '用到再打开',
};

const groupTone: Record<string, string> = {
  start: 'l0',
  app: 'l1',
  feature: 'l2',
  enable: 'l3',
};

const { page } = useData();

const module = computed(() => {
  const path = page.value.relativePath;
  if (!path.startsWith('modules/')) return undefined;
  const id = path.replace(/^modules\//, '').replace(/\.md$/, '');
  return modulesById[id];
});
</script>

<template>
  <header v-if="module" class="hero">
    <div class="eyebrow">
      <span class="badge" :class="`badge-${groupTone[module.group]}`">
        {{ groupLabel[module.group] }}
        <em v-if="module.optIn">需打开</em>
      </span>
      <code class="artifact">{{ module.artifact }}</code>
    </div>
    <h1>
      <span class="hero-icon"><DocIcon :name="module.id" :size="22" /></span>
      {{ module.title }}
    </h1>
    <p class="blurb">{{ module.blurb }}</p>
    <div v-if="module.depends.length" class="deps">
      <span>依赖</span>
      <a v-for="d in module.depends" :key="d" class="chip" :href="withBase(`/modules/${d}`)">{{ d }}</a>
    </div>
  </header>
</template>

<style scoped>
.hero {
  margin: 0 0 1.5rem;
  padding: 1.15rem 1.25rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 2px;
  background: var(--vp-c-bg-soft);
}
.eyebrow {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  align-items: center;
  margin-bottom: 0.7rem;
}
.badge {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  padding: 0.15rem 0.55rem;
  background: var(--vp-c-bg);
}
.badge em {
  font-style: normal;
  color: var(--vp-c-text-2);
  border-left: 1px solid var(--vp-c-divider);
  padding-left: 0.4rem;
}
.badge-l0 {
  color: var(--scorpio-l0);
}
.badge-l1 {
  color: var(--scorpio-l1);
}
.badge-l2 {
  color: var(--scorpio-l2);
}
.badge-l3 {
  color: var(--scorpio-l3);
}
.artifact {
  font-size: 13px;
  color: var(--vp-c-text-2);
  background: transparent;
  padding: 0;
}
h1 {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 0 0.35rem;
  border: 0;
  padding: 0;
  font-size: 28px;
  line-height: 1.3;
  color: var(--vp-c-text-1);
}
.hero-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  color: var(--scorpio-ink);
  background: var(--vp-c-bg);
}
.blurb {
  margin: 0 0 0.75rem;
  color: var(--vp-c-text-2);
  font-size: 16px;
}
.deps {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  align-items: center;
}
.deps > span {
  font-size: 12px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--vp-c-text-3);
  margin-right: 0.15rem;
}
.chip {
  display: inline-block;
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  padding: 0.1rem 0.5rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  text-decoration: none;
}
.chip:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}
</style>
