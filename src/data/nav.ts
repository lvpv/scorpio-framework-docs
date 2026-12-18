export interface NavItem {
  href: string;
  label: string;
}

export interface NavSection {
  id: string;
  title: string;
  /** 顶栏入口：进入该分类的默认页 */
  hub: string;
  items: NavItem[];
}

export const nav: NavSection[] = [
  {
    id: 'guide',
    title: '导读',
    hub: '/guide/what-is',
    items: [
      { href: '/guide/what-is', label: '这是什么' },
      { href: '/guide/map', label: '模块地图' },
      { href: '/guide/principles', label: '设计铁律' },
      { href: '/guide/version', label: '版本与兼容' },
    ],
  },
  {
    id: 'start',
    title: '上手',
    hub: '/start/install',
    items: [
      { href: '/start/install', label: '环境与 BOM' },
      { href: '/start/fifteen-minutes', label: '15 分钟第一条链路' },
      { href: '/start/mybatis-layer', label: '再加 mybatis' },
      { href: '/start/first-auth', label: '第一条鉴权链路' },
    ],
  },
  {
    id: 'domains',
    title: '能力域',
    hub: '/domains/http',
    items: [
      { href: '/domains/http', label: 'HTTP 与异常' },
      { href: '/domains/persistence', label: '持久化与租户' },
      { href: '/domains/identity', label: '身份与会话' },
      { href: '/domains/guard', label: '防护与策略' },
      { href: '/domains/cache-id', label: '缓存与发号' },
      { href: '/domains/async', label: '消息与任务' },
      { href: '/domains/file-excel', label: '文件与表格' },
      { href: '/domains/expression-trans', label: '表达式与翻译' },
      { href: '/domains/edge', label: '出站与实时' },
      { href: '/domains/plugin', label: '插件协议' },
    ],
  },
  {
    id: 'modules',
    title: '模块',
    hub: '/modules/core',
    items: [
      { href: '/modules/core', label: 'core' },
      { href: '/modules/web', label: 'web' },
      { href: '/modules/mybatis', label: 'mybatis' },
      { href: '/modules/id', label: 'id' },
      { href: '/modules/log', label: 'log' },
      { href: '/modules/datasource', label: 'datasource' },
      { href: '/modules/tenant', label: 'tenant' },
      { href: '/modules/cache', label: 'cache' },
      { href: '/modules/crypto', label: 'crypto' },
      { href: '/modules/protection', label: 'protection' },
      { href: '/modules/policy', label: 'policy' },
      { href: '/modules/auth', label: 'auth' },
      { href: '/modules/datapermission', label: 'datapermission' },
      { href: '/modules/trans', label: 'trans' },
      { href: '/modules/mq', label: 'mq' },
      { href: '/modules/expression', label: 'expression' },
      { href: '/modules/file', label: 'file' },
      { href: '/modules/excel', label: 'excel' },
      { href: '/modules/job', label: 'job' },
      { href: '/modules/dynamic', label: 'dynamic' },
      { href: '/modules/sso', label: 'sso' },
      { href: '/modules/social', label: 'social' },
      { href: '/modules/oauth', label: 'oauth' },
      { href: '/modules/open', label: 'open' },
      { href: '/modules/outbound', label: 'outbound' },
      { href: '/modules/websocket', label: 'websocket' },
      { href: '/modules/plugin', label: 'plugin' },
      { href: '/modules/plugin-runtime', label: 'plugin-runtime' },
    ],
  },
  {
    id: 'recipes',
    title: '配方',
    hub: '/recipes/api-only',
    items: [
      { href: '/recipes/api-only', label: '仅 API 服务' },
      { href: '/recipes/multi-tenant', label: '多租户 SaaS' },
      { href: '/recipes/minimal-login', label: '最小登录会话' },
      { href: '/recipes/open-api', label: '开放 API' },
      { href: '/recipes/oauth-oidc', label: 'OAuth / OIDC' },
      { href: '/recipes/reliable-events', label: '可靠事件' },
      { href: '/recipes/file-governance', label: '文件治理档' },
      { href: '/recipes/field-crypto', label: '字段加密' },
      { href: '/recipes/idempotent-api', label: '幂等写接口' },
      { href: '/recipes/excel-task', label: '异步导入导出' },
      { href: '/recipes/websocket-push', label: '实时推送' },
      { href: '/recipes/outbound-webhook', label: '出站回调治理' },
      { href: '/recipes/plugin-host', label: '插件宿主' },
    ],
  },
  {
    id: 'reference',
    title: '参考',
    hub: '/reference/config',
    items: [
      { href: '/reference/config', label: '配置键总表' },
      { href: '/reference/spi', label: 'SPI 索引' },
      { href: '/reference/reasons', label: '异常与 Reason' },
      { href: '/reference/identity-example', label: 'identity-example 对照' },
    ],
  },
];

export function normalizePath(pathname: string, baseUrl: string): string {
  const base = baseUrl.replace(/\/$/, '');
  let path = pathname;
  if (base && path.startsWith(base)) {
    path = path.slice(base.length) || '/';
  }
  path = path.replace(/\/$/, '') || '/';
  return path;
}

export function resolveSection(pathname: string, baseUrl: string): NavSection | undefined {
  const path = normalizePath(pathname, baseUrl);
  if (path === '/') return undefined;
  return (
    nav.find((section) =>
      section.items.some((item) => {
        const href = item.href.replace(/\/$/, '') || '/';
        return path === href || path.startsWith(href + '/');
      }),
    ) ?? nav.find((section) => path.startsWith('/' + section.id))
  );
}
