<script setup lang="ts">
import DocIcon from './DocIcon.vue';

const items = [
  {
    icon: 'mechanism',
    title: '任意项目都能用',
    details: '只提供基础能力，不包含用户、组织、菜单这些业务表。后台、接口服务、任务进程都可以按需接入。',
  },
  {
    icon: 'spi',
    title: '业务数据由你提供',
    details: '登录用户、租户、字典从你的库里来。框架约定接口；有的能力有默认实现，有的必须你补上才能打开。',
  },
  {
    icon: 'crate',
    title: '按需引入',
    details: '每个能力一个 Maven 坐标。没引入的模块不会装配，也不会要求你先配齐全部中间件。',
  },
];
</script>

<template>
  <div class="home-features">
    <div class="shell">
      <article v-for="item in items" :key="item.title" class="feature">
        <div class="icon-wrap">
          <DocIcon :name="item.icon" :size="22" />
        </div>
        <h2>{{ item.title }}</h2>
        <p>{{ item.details }}</p>
      </article>
    </div>
  </div>
</template>

<style scoped>
.home-features {
  padding: 8px 24px 28px;
}

.shell {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 28px;
  max-width: 1152px;
  margin: 0 auto;
}

@media (min-width: 640px) {
  .home-features {
    padding-left: 48px;
    padding-right: 48px;
  }
}

@media (min-width: 960px) {
  .home-features {
    padding-left: 64px;
    padding-right: 64px;
  }
}

.icon-wrap {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  margin-bottom: 12px;
  color: var(--scorpio-ink);
  background: var(--scorpio-board);
}

h2 {
  margin: 0 0 6px;
  border: 0;
  color: var(--scorpio-ink);
  font-size: 16px;
  font-weight: 650;
}

p {
  margin: 0;
  color: var(--vp-c-text-2);
  font-size: 14px;
  line-height: 1.65;
}

@media (max-width: 768px) {
  .shell {
    grid-template-columns: 1fr;
    gap: 20px;
  }
}
</style>
