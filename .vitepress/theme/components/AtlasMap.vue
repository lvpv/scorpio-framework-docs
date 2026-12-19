<script setup lang="ts">
import { withBase } from 'vitepress';
import { groups, modulesByGroup } from '../../modules';
import DocIcon from './DocIcon.vue';
</script>

<template>
  <section class="atlas" aria-label="能力星图">
    <div v-for="group in groups" :key="group.id" class="band">
      <header class="band-head">
        <span class="band-title">{{ group.title }}</span>
        <span class="band-hint">{{ group.hint }}</span>
      </header>
      <div class="tiles" :class="`tiles-${group.id}`">
        <a
          v-for="m in modulesByGroup(group.id)"
          :key="m.id"
          class="tile"
          :class="{ 'is-opt': m.optIn, 'is-core': m.id === 'core' }"
          :href="withBase(`/modules/${m.id}`)"
        >
          <span class="tile-name">
            <DocIcon :name="m.id" :size="16" />
            {{ m.title }}
            <i v-if="m.optIn" class="mark mark-off" aria-hidden="true" />
          </span>
          <span class="tile-blurb">{{ m.blurb }}</span>
        </a>
      </div>
    </div>
  </section>
</template>

<style scoped>
.atlas {
  display: grid;
  gap: 28px;
  margin-top: 28px;
}

.band-head {
  display: flex;
  align-items: baseline;
  gap: 10px;
  margin-bottom: 10px;
}

.band-level {
  color: var(--scorpio-copper);
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  font-weight: 650;
}

.band-title {
  color: var(--scorpio-ink);
  font-size: 15px;
  font-weight: 650;
}

.band-hint {
  color: var(--vp-c-text-3);
  font-size: 13px;
}

.tiles {
  display: grid;
  gap: 8px;
}

.tiles-start {
  grid-template-columns: 1fr;
}

.tiles-app,
.tiles-feature {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.tiles-enable {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.tile {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
  min-height: 84px;
  padding: 14px 14px 13px;
  border-radius: 2px;
  background: var(--scorpio-tile);
  color: inherit;
  text-decoration: none;
  box-shadow: inset 0 0 0 1px transparent;
}

.tile:hover,
.tile:focus-visible {
  box-shadow: inset 0 0 0 1px var(--scorpio-copper);
}

.tile:focus-visible {
  outline: 2px solid var(--scorpio-copper);
  outline-offset: 2px;
}

.tile-name {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  color: var(--scorpio-ink);
  font-family: var(--vp-font-family-mono);
  font-size: 14px;
  font-weight: 650;
}

.tile-blurb {
  color: var(--vp-c-text-2);
  font-size: 13px;
  line-height: 1.5;
}

.mark {
  flex: none;
  width: 8px;
  height: 8px;
  margin-left: auto;
}

.mark-on {
  background: var(--scorpio-copper);
}

.mark-off {
  box-shadow: inset 0 0 0 1.5px var(--scorpio-gold);
}

.tile.is-core {
  min-height: 0;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 16px 18px;
}

.tile.is-core .tile-name {
  font-size: 16px;
}

.tile.is-core .tile-blurb {
  text-align: right;
}

@media (max-width: 960px) {
  .tiles-app,
  .tiles-feature,
  .tiles-enable {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .band-head {
    flex-wrap: wrap;
  }

  .tiles-app,
  .tiles-feature,
  .tiles-enable {
    grid-template-columns: 1fr;
  }

  .tile.is-core {
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
  }

  .tile.is-core .tile-blurb {
    text-align: left;
  }
}
</style>
