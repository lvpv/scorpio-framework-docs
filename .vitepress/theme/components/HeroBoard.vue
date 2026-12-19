<template>
  <div class="hero-board" aria-hidden="true">
    <svg viewBox="0 0 360 280" fill="none">
      <rect x="16" y="18" width="328" height="244" rx="2" fill="var(--scorpio-board)" />
      <rect x="36" y="40" width="56" height="56" fill="var(--scorpio-ink)" />
      <rect x="44" y="48" width="18" height="18" fill="var(--scorpio-copper)" />
      <rect x="66" y="48" width="18" height="18" fill="#2A313C" />
      <rect x="44" y="70" width="18" height="18" fill="#2A313C" />
      <rect x="66" y="70" width="18" height="18" fill="var(--scorpio-gold)" />

      <text x="108" y="62" fill="var(--scorpio-ink)" font-size="18" font-family="ui-monospace, monospace">core</text>
      <text x="108" y="84" fill="var(--vp-c-text-2)" font-size="12">上下文 · 异常 · JSON</text>

      <rect x="36" y="116" width="88" height="52" fill="var(--scorpio-tile)" />
      <rect x="136" y="116" width="88" height="52" fill="var(--scorpio-tile)" />
      <rect x="236" y="116" width="88" height="52" fill="var(--scorpio-tile)" />
      <text x="48" y="147" fill="var(--scorpio-ink)" font-size="13" font-family="ui-monospace, monospace">web</text>
      <text x="148" y="147" fill="var(--scorpio-ink)" font-size="13" font-family="ui-monospace, monospace">mybatis</text>
      <text x="248" y="147" fill="var(--scorpio-ink)" font-size="13" font-family="ui-monospace, monospace">auth</text>

      <rect x="36" y="180" width="68" height="52" fill="var(--scorpio-tile)" />
      <rect x="116" y="180" width="68" height="52" fill="var(--scorpio-tile)" />
      <rect x="196" y="180" width="68" height="52" fill="var(--scorpio-tile)" />
      <rect x="276" y="180" width="48" height="52" fill="var(--scorpio-tile)" stroke="var(--scorpio-gold)" stroke-dasharray="3 3" />
      <text x="48" y="211" fill="var(--scorpio-ink)" font-size="13" font-family="ui-monospace, monospace">cache</text>
      <text x="128" y="211" fill="var(--scorpio-ink)" font-size="13" font-family="ui-monospace, monospace">tenant</text>
      <text x="208" y="211" fill="var(--scorpio-ink)" font-size="13" font-family="ui-monospace, monospace">file</text>
      <text x="286" y="211" fill="var(--scorpio-ink)" font-size="13" font-family="ui-monospace, monospace">sso</text>
    </svg>
  </div>
</template>

<style scoped>
.hero-board {
  width: min(100%, 360px);
}

.hero-board svg {
  display: block;
  width: 100%;
  height: auto;
}
</style>
