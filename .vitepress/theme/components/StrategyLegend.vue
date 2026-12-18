<template>
  <figure class="legend">
    <figcaption>SPI 缺席策略</figcaption>
    <ul>
      <li>
        <span class="dot fail"></span>
        <strong>S-Fail</strong>
        <span>缺席则启动或调用失败，必须实现并注册</span>
      </li>
      <li>
        <span class="dot degrade"></span>
        <strong>S-Degrade</strong>
        <span>缺席可运行，能力降级（常打 WARN）</span>
      </li>
      <li>
        <span class="dot default"></span>
        <strong>S-Default</strong>
        <span>框架提供可用默认实现</span>
      </li>
    </ul>
  </figure>
</template>

<style scoped>
.legend {
  margin: 0 0 1.25rem;
  padding: 0.9rem 1rem;
  border: 1px dashed var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
}
figcaption {
  font-size: 12px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--vp-c-text-2);
  margin-bottom: 0.55rem;
}
ul {
  list-style: none;
  margin: 0;
  padding: 0;
}
li {
  display: flex;
  align-items: flex-start;
  gap: 0.55rem;
  margin: 0 0 0.4rem;
  font-size: 14px;
  color: var(--vp-c-text-2);
  line-height: 1.55;
}
.dot {
  width: 0.55rem;
  height: 0.55rem;
  border-radius: 50%;
  margin-top: 0.4rem;
  flex: none;
}
.fail {
  background: var(--scorpio-fail);
}
.degrade {
  background: var(--scorpio-degrade);
}
.default {
  background: var(--scorpio-default);
}
strong {
  color: var(--vp-c-text-1);
  font-weight: 600;
  flex: none;
}
</style>
