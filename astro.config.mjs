// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import { rehypeBaseLinks } from './src/plugins/rehype-base-links.mjs';

const base = '/scorpio-framework-docs';

/** @type {import('astro').AstroUserConfig} */
export default defineConfig({
  site: 'https://lvpv.github.io',
  base,
  integrations: [mdx()],
  markdown: {
    shikiConfig: {
      theme: 'github-dark-dimmed',
      wrap: true,
    },
    rehypePlugins: [rehypeBaseLinks(base)],
  },
});
