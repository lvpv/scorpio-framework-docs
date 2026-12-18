<script setup lang="ts">
import DefaultTheme from 'vitepress/theme';
import { useData } from 'vitepress';
import { computed } from 'vue';
import ModuleHero from './components/ModuleHero.vue';
import HomeAtlas from './components/HomeAtlas.vue';

const { Layout } = DefaultTheme;
const { frontmatter } = useData();
const isHome = computed(() => frontmatter.value.layout === 'home');
</script>

<template>
  <Layout>
    <template #doc-before>
      <ModuleHero />
    </template>
    <template v-if="isHome" #home-features-after>
      <HomeAtlas />
    </template>
  </Layout>
</template>
