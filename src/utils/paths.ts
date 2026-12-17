/** Join site base path with a docs href that starts with `/`. */
export function withBase(href: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  if (!href || href === '/') return `${base}/` || '/';
  return `${base}${href.startsWith('/') ? href : `/${href}`}`;
}
