<script setup lang="ts">
import AtlasMap from './AtlasMap.vue';
</script>

<template>
  <div class="home-atlas">
    <h2>能力星图</h2>
    <p>按 L0 → L3 分层进入模块深潜。带 opt-in 的模块需要显式打开开关。</p>
    <AtlasMap />
  </div>
</template>

<style scoped>
.home-atlas {
  max-width: 1152px;
  margin: 0 auto;
  padding: 0 24px 48px;
}
h2 {
  border: 0;
  margin: 8px 0 8px;
  font-size: 24px;
  letter-spacing: -0.02em;
}
p {
  margin: 0 0 8px;
  color: var(--vp-c-text-2);
}
</style>
