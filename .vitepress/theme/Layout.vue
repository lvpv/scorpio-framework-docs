<script setup lang="ts">
import DefaultTheme from 'vitepress/theme';
import { useData } from 'vitepress';
import { computed } from 'vue';
import ModuleHero from './components/ModuleHero.vue';
import HomeAtlas from './components/HomeAtlas.vue';
import HomeFeatures from './components/HomeFeatures.vue';
import HeroBoard from './components/HeroBoard.vue';
import DocLead from './components/DocLead.vue';
import DocTools from './components/DocTools.vue';

const { Layout } = DefaultTheme;
const { frontmatter } = useData();
const isHome = computed(() => frontmatter.value.layout === 'home');
</script>

<template>
  <Layout>
    <template #layout-top>
      <DocTools />
    </template>
    <template #doc-before>
      <DocLead />
      <ModuleHero />
    </template>
    <template v-if="isHome" #home-hero-image>
      <HeroBoard />
    </template>
    <template v-if="isHome" #home-features-before>
      <HomeFeatures />
    </template>
    <template v-if="isHome" #home-features-after>
      <HomeAtlas />
    </template>
  </Layout>
</template>
