/** Geometric 24px marks. Stroke icons, copper accent via class "accent". */
export const icons: Record<string, string> = {
  mechanism:
    '<rect x="3" y="3" width="8" height="8"/><rect x="13" y="3" width="8" height="8"/><rect x="3" y="13" width="8" height="8"/><rect class="accent" x="13" y="13" width="8" height="8"/>',
  spi:
    '<rect x="3" y="5" width="7" height="14"/><path d="M10 12h4"/><rect x="14" y="5" width="7" height="14"/><path class="accent" d="M16.5 12h2"/>',
  crate:
    '<path d="M4 8.5 12 4l8 4.5v7L12 20l-8-4.5z"/><path d="M12 12v8M4 8.5 12 12l8-3.5"/>',
  core:
    '<rect x="4" y="4" width="16" height="16"/><rect class="accent" x="9" y="9" width="6" height="6"/>',
  web:
    '<rect x="3" y="5" width="18" height="14"/><path d="M3 9h18"/><path class="accent" d="M7 14h6"/>',
  mybatis:
    '<rect x="4" y="4" width="16" height="16"/><path d="M4 9h16M4 14h16M10 4v16"/>',
  id:
    '<path d="M8 7H6v10h2M16 7h2v10h-2"/><path class="accent" d="M10 12h4"/>',
  log:
    '<path d="M6 5h12v14H6z"/><path d="M9 9h6M9 12h6M9 15h4"/>',
  datasource:
    '<ellipse cx="12" cy="7" rx="7" ry="2.5"/><path d="M5 7v10c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V7"/><path d="M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5"/>',
  tenant:
    '<rect x="3" y="5" width="8" height="14"/><rect x="13" y="5" width="8" height="14"/><path class="accent" d="M13 12h8"/>',
  cache:
    '<rect x="5" y="4" width="14" height="5"/><rect x="5" y="10" width="14" height="5"/><rect class="accent" x="5" y="16" width="14" height="4"/>',
  crypto:
    '<rect x="5" y="11" width="14" height="9"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/><path class="accent" d="M12 14v3"/>',
  protection:
    '<path d="M12 3 5 6v6c0 4 3 6.5 7 8 4-1.5 7-4 7-8V6z"/><path class="accent" d="M9.5 12.5 11 14l3.5-4"/>',
  policy:
    '<rect x="4" y="5" width="16" height="14"/><path d="M8 9h8M8 12h5"/><circle class="accent" cx="16" cy="15" r="1.6"/>',
  auth:
    '<circle cx="12" cy="9" r="3"/><path d="M6 19c1.2-3 3.2-4.5 6-4.5S16.8 16 18 19"/>',
  datapermission:
    '<path d="M4 6h16l-6 7v5l-4 2v-7z"/>',
  trans:
    '<path d="M5 8h9M11 5l3 3-3 3"/><path d="M19 16H10M13 13l-3 3 3 3"/>',
  mq:
    '<rect x="3" y="8" width="5" height="8"/><rect x="9.5" y="8" width="5" height="8"/><rect class="accent" x="16" y="8" width="5" height="8"/>',
  expression:
    '<path d="M5 7h6M8 7v10M5 17h6"/><path d="M14 9h5M14 15h5"/><path class="accent" d="M16.5 9v6"/>',
  file:
    '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/>',
  excel:
    '<rect x="4" y="4" width="16" height="16"/><path d="M4 10h16M4 15h16M10 4v16M15 4v16"/>',
  job:
    '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
  dynamic:
    '<circle cx="7" cy="7" r="2"/><circle cx="17" cy="7" r="2"/><circle cx="12" cy="17" r="2"/><path d="M8.5 8.5 11 15M15.5 8.5 13 15M9 7h6"/>',
  sso:
    '<rect x="3" y="7" width="8" height="10"/><rect x="13" y="7" width="8" height="10"/><path class="accent" d="M11 12h2"/>',
  social:
    '<circle cx="9" cy="9" r="2.4"/><circle cx="16" cy="10" r="2"/><path d="M4.5 18c.8-2.4 2.4-3.6 4.5-3.6S12.7 15.6 13.5 18"/><path d="M14 18c.5-1.6 1.6-2.5 3.2-2.5 1.2 0 2.1.5 2.8 1.5"/>',
  oauth:
    '<rect x="4" y="6" width="16" height="12"/><circle cx="9" cy="12" r="2"/><path d="M13 12h5"/>',
  open:
    '<path d="M5 20V6l7-3 7 3v14"/><path d="M9 20v-7h6v7"/><path class="accent" d="M12 10v2"/>',
  outbound:
    '<rect x="4" y="5" width="10" height="14"/><path d="M14 12h6"/><path d="M17 9l3 3-3 3"/>',
  websocket:
    '<path d="M4 12h3l2-5 3 10 2-5h6"/>',
  plugin:
    '<path d="M8 4h3v3h2V4h3v4h3v3h-3v2h3v3h-3v4h-3v-3H11v3H8v-4H5v-3h3v-2H5V8h3z"/>',
  'plugin-runtime':
    '<rect x="4" y="5" width="16" height="14"/><path class="accent" d="M10 9.5v5l5-2.5z"/>',
  guide:
    '<path d="M5 5h6v14H5z"/><path d="M13 5h6v14h-6"/>',
  start:
    '<circle cx="12" cy="12" r="8"/><path class="accent" d="M10 9.5v5l5-2.5z"/>',
  domains:
    '<rect x="4" y="4" width="7" height="7"/><rect x="13" y="4" width="7" height="7"/><rect x="4" y="13" width="7" height="7"/><rect x="13" y="13" width="7" height="7"/>',
  recipes:
    '<path d="M7 4h10v16H7z"/><path d="M10 8h4M10 12h4M10 16h3"/>',
  reference:
    '<path d="M6 4h9l3 3v13H6z"/><path d="M9 10h6M9 14h6"/>',
  sidebar:
    '<rect x="3" y="4" width="18" height="16"/><path d="M9 4v16"/>',
  outline:
    '<path d="M8 7h12M8 12h12M8 17h8"/><path d="M4 7h.01M4 12h.01M4 17h.01"/>',
  wide:
    '<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4"/>',
  collapse:
    '<path d="M14 6 8 12l6 6"/>',
  expand:
    '<path d="M10 6l6 6-6 6"/>',
};

export function sectionIcon(relativePath: string): string {
  if (relativePath.startsWith('guide/')) return 'guide';
  if (relativePath.startsWith('start/')) return 'start';
  if (relativePath.startsWith('domains/')) return 'domains';
  if (relativePath.startsWith('recipes/')) return 'recipes';
  if (relativePath.startsWith('reference/')) return 'reference';
  if (relativePath.startsWith('modules/')) {
    return relativePath.replace(/^modules\//, '').replace(/\.md$/, '');
  }
  return 'guide';
}
