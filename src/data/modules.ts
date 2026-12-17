export type ModuleLevel = 'L0' | 'L1' | 'L2' | 'L3';

export interface FrameworkModule {
  id: string;
  title: string;
  level: ModuleLevel;
  artifact: string;
  blurb: string;
  depends: string[];
  optIn?: boolean;
}

/** Learning / atlas order (not alphabetical). */
export const modules: FrameworkModule[] = [
  { id: 'core', title: 'core', level: 'L0', artifact: 'scorpio-framework-core', blurb: '上下文、异常模型、JSON、执行器。零 Boot。', depends: [] },
  { id: 'web', title: 'web', level: 'L1', artifact: 'scorpio-framework-web', blurb: '统一响应、异常翻译、Trace、安全头。', depends: ['core'] },
  { id: 'mybatis', title: 'mybatis', level: 'L1', artifact: 'scorpio-framework-mybatis', blurb: '审计填充、逻辑删除、分页拦截。', depends: ['core'] },
  { id: 'id', title: 'id', level: 'L1', artifact: 'scorpio-framework-id', blurb: '发号门面与 MyBatis-Plus ASSIGN_ID 桥。', depends: ['core'] },
  { id: 'log', title: 'log', level: 'L1', artifact: 'scorpio-framework-log', blurb: '操作日志切面与异步投递。', depends: ['core', 'web'] },
  { id: 'datasource', title: 'datasource', level: 'L2', artifact: 'scorpio-framework-datasource', blurb: '多数据源、驱动白名单、多库迁移编排。', depends: ['core'] },
  { id: 'tenant', title: 'tenant', level: 'L2', artifact: 'scorpio-framework-tenant', blurb: '租户上下文、FIELD / DATABASE 路由。', depends: ['mybatis'] },
  { id: 'cache', title: 'cache', level: 'L2', artifact: 'scorpio-framework-cache', blurb: '多级缓存、注解、身份隔离。', depends: ['core'] },
  { id: 'crypto', title: 'crypto', level: 'L2', artifact: 'scorpio-framework-crypto', blurb: '字段加解密与密钥约定。', depends: ['core'] },
  { id: 'protection', title: 'protection', level: 'L2', artifact: 'scorpio-framework-protection', blurb: '锁、幂等、限流、API 签名。', depends: ['core', 'cache'] },
  { id: 'policy', title: 'policy', level: 'L2', artifact: 'scorpio-framework-policy', blurb: '路径级策略快照与五维开关。', depends: ['core', 'web'] },
  { id: 'auth', title: 'auth', level: 'L2', artifact: 'scorpio-framework-auth', blurb: 'Sa-Token 会话薄壳、ApiKey、登录会话 API。', depends: ['web'] },
  { id: 'datapermission', title: 'datapermission', level: 'L2', artifact: 'scorpio-framework-datapermission', blurb: '行级数据权限谓词。', depends: ['mybatis'], optIn: true },
  { id: 'trans', title: 'trans', level: 'L2', artifact: 'scorpio-framework-trans', blurb: '字典标签与展示名批量翻译。', depends: ['core'] },
  { id: 'mq', title: 'mq', level: 'L2', artifact: 'scorpio-framework-mq', blurb: '本地事件与可靠 Outbox 协议。', depends: ['core'] },
  { id: 'expression', title: 'expression', level: 'L2', artifact: 'scorpio-framework-expression', blurb: 'Aviator 沙箱与公式集。', depends: ['core'] },
  { id: 'file', title: 'file', level: 'L2', artifact: 'scorpio-framework-file', blurb: '对象存储、上传协议、ACL。', depends: ['core', 'crypto'] },
  { id: 'excel', title: 'excel', level: 'L2', artifact: 'scorpio-framework-excel', blurb: '流式导入导出与任务档。', depends: ['core'] },
  { id: 'job', title: 'job', level: 'L2', artifact: 'scorpio-framework-job', blurb: 'Quartz 调度壳与任务日志。', depends: ['core'] },
  { id: 'dynamic', title: 'dynamic', level: 'L2', artifact: 'scorpio-framework-dynamic', blurb: '动态 SQL / DDL 构建器。', depends: ['core'] },
  { id: 'sso', title: 'sso', level: 'L2', artifact: 'scorpio-framework-sso', blurb: '单点登录会话传播。', depends: ['auth'], optIn: true },
  { id: 'social', title: 'social', level: 'L2', artifact: 'scorpio-framework-social', blurb: '外部 IdP 社交登录连接。', depends: ['auth'] },
  { id: 'oauth', title: 'oauth', level: 'L3', artifact: 'scorpio-framework-oauth', blurb: 'OAuth2 / OIDC 授权服务器。', depends: ['auth'], optIn: true },
  { id: 'open', title: 'open', level: 'L3', artifact: 'scorpio-framework-open', blurb: '开放 API 防线与审计事件。', depends: ['web', 'protection'], optIn: true },
  { id: 'outbound', title: 'outbound', level: 'L3', artifact: 'scorpio-framework-outbound', blurb: '出站白名单、签名与韧性。', depends: ['core'], optIn: true },
  { id: 'websocket', title: 'websocket', level: 'L3', artifact: 'scorpio-framework-websocket', blurb: '实时连接与推送路由。', depends: ['core'], optIn: true },
  { id: 'plugin', title: 'plugin', level: 'L3', artifact: 'scorpio-framework-plugin', blurb: '插件描述、签名、ZIP、FeatureGate。', depends: ['core'], optIn: true },
  { id: 'plugin-runtime', title: 'plugin-runtime', level: 'L3', artifact: 'scorpio-framework-plugin-runtime', blurb: '进程内插件宿主运行时。', depends: ['plugin'], optIn: true },
];

export const modulesById = Object.fromEntries(modules.map((m) => [m.id, m]));

export const levels: ModuleLevel[] = ['L0', 'L1', 'L2', 'L3'];

export function modulesByLevel(level: ModuleLevel) {
  return modules.filter((m) => m.level === level);
}
