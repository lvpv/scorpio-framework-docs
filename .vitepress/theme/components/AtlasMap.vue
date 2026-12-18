<script setup lang="ts">
import { withBase } from 'vitepress';
import { levels, modulesByLevel } from '../../modules';
</script>

<template>
  <section class="atlas" aria-label="能力星图">
    <div v-for="level in levels" :key="level" class="orbit" :class="`orbit-${level.toLowerCase()}`">
      <div class="orbit-label">{{ level }}</div>
      <div class="nodes">
        <a
          v-for="m in modulesByLevel(level)"
          :key="m.id"
          class="node"
          :href="withBase(`/modules/${m.id}`)"
          :title="m.blurb"
        >
          <span class="name">{{ m.title }}</span>
          <span v-if="m.optIn" class="opt">opt-in</span>
        </a>
      </div>
    </div>
  </section>
</template>

<style scoped>
.atlas {
  display: grid;
  gap: 0.75rem;
  margin: 1rem 0 2rem;
}
.orbit {
  display: grid;
  grid-template-columns: 3.2rem 1fr;
  gap: 0.75rem;
  align-items: start;
  padding: 0.85rem 1rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
}
.orbit-label {
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  letter-spacing: 0.08em;
  padding-top: 0.35rem;
  font-weight: 600;
}
.orbit-l0 .orbit-label {
  color: var(--scorpio-l0);
}
.orbit-l1 .orbit-label {
  color: var(--scorpio-l1);
}
.orbit-l2 .orbit-label {
  color: var(--scorpio-l2);
}
.orbit-l3 .orbit-label {
  color: var(--scorpio-l3);
}
.nodes {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}
.node {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.35rem 0.7rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  text-decoration: none;
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  transition: border-color 0.2s ease, color 0.2s ease;
}
.node:hover {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}
.opt {
  font-size: 10px;
  color: var(--vp-c-text-3);
  letter-spacing: 0.04em;
  text-transform: uppercase;
}
</style>
