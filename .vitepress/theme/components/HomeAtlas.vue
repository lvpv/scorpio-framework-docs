<script setup lang="ts">
import AtlasMap from './AtlasMap.vue';
</script>

<template>
  <div class="home-atlas">
    <div class="atlas-shell">
      <div class="atlas-head">
        <h2>模块一览</h2>
        <p>先引入 web 把接口跑起来。有数据库和登录时，再加 mybatis 和 auth。空心方块表示引入后还要打开开关。</p>
      </div>
      <AtlasMap />
    </div>
  </div>
</template>

<style scoped>
.home-atlas {
  padding: 32px 24px 72px;
  background: var(--scorpio-board);
}

.atlas-shell {
  max-width: 1152px;
  margin: 0 auto;
}

@media (min-width: 640px) {
  .home-atlas {
    padding-left: 48px;
    padding-right: 48px;
  }
}

@media (min-width: 960px) {
  .home-atlas {
    padding-left: 64px;
    padding-right: 64px;
  }
}

.atlas-head h2 {
  margin: 0 0 6px;
  border: 0;
  color: var(--scorpio-ink);
  font-size: 22px;
  font-weight: 650;
  letter-spacing: -0.03em;
}

.atlas-head p {
  margin: 0;
  max-width: 42rem;
  color: var(--vp-c-text-2);
  font-size: 14px;
  line-height: 1.65;
}
</style>
