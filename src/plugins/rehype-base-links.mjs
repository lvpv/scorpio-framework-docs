import { visit } from 'unist-util-visit';

/**
 * Prefix root-absolute href/src with Astro base path for GitHub Pages.
 */
export function rehypeBaseLinks(base) {
  const normalized = (base || '/').replace(/\/$/, '') || '';
  return () => (tree) => {
    if (!normalized) return;
    visit(tree, 'element', (node) => {
      for (const attr of ['href', 'src']) {
        const value = node.properties?.[attr];
        if (typeof value !== 'string') continue;
        if (!value.startsWith('/') || value.startsWith('//')) continue;
        if (value.startsWith(normalized + '/') || value === normalized) continue;
        node.properties[attr] = normalized + value;
      }
    });
  };
}
