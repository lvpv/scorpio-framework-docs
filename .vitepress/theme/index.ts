import type { Theme } from 'vitepress';
import DefaultTheme from 'vitepress/theme';
import Layout from './Layout.vue';
import StrategyLegend from './components/StrategyLegend.vue';
import SpiCard from './components/SpiCard.vue';
import AtlasMap from './components/AtlasMap.vue';
import './custom.css';

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component('StrategyLegend', StrategyLegend);
    app.component('SpiCard', SpiCard);
    app.component('AtlasMap', AtlasMap);
  },
} satisfies Theme;
