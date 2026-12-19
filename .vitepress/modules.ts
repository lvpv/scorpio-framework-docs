export type ModuleGroup = 'start' | 'app' | 'feature' | 'enable';

export interface FrameworkModule {
  id: string;
  title: string;
  group: ModuleGroup;
  artifact: string;
  blurb: string;
  depends: string[];
  optIn?: boolean;
}

export interface ModuleGroupMeta {
  id: ModuleGroup;
  title: string;
  hint: string;
}

/** Learning order for beginners, not the internal dependency grade. */
export const modules: FrameworkModule[] = [
  { id: 'core', title: 'core', group: 'start', artifact: 'scorpio-framework-core', blurb: '返回体、异常、当前用户和 JSON 工具。引入其他模块时会自动带上。', depends: [] },
  { id: 'web', title: 'web', group: 'start', artifact: 'scorpio-framework-web', blurb: '写 HTTP 接口时引入。统一返回 JSON，并带上追踪号。', depends: ['core'] },
  { id: 'mybatis', title: 'mybatis', group: 'app', artifact: 'scorpio-framework-mybatis', blurb: '读写数据库时引入。自动填创建人、逻辑删除和分页。', depends: ['core'] },
  { id: 'auth', title: 'auth', group: 'app', artifact: 'scorpio-framework-auth', blurb: '系统要登录时引入。负责会话、登录检查和权限。', depends: ['web'] },
  { id: 'id', title: 'id', group: 'app', artifact: 'scorpio-framework-id', blurb: '主键不用数据库自增时再引入。也可以生成业务单号。', depends: ['core'] },
  { id: 'cache', title: 'cache', group: 'feature', artifact: 'scorpio-framework-cache', blurb: '要把热点数据放进本地或 Redis 时引入。', depends: ['core'] },
  { id: 'log', title: 'log', group: 'feature', artifact: 'scorpio-framework-log', blurb: '要记录谁改了数据、谁登录过时引入。', depends: ['core', 'web'] },
  { id: 'crypto', title: 'crypto', group: 'feature', artifact: 'scorpio-framework-crypto', blurb: '字段要加密保存，或密码要哈希时引入。', depends: ['core'] },
  { id: 'protection', title: 'protection', group: 'feature', artifact: 'scorpio-framework-protection', blurb: '接口要防重复提交、限流或签名时引入。', depends: ['core', 'cache'] },
  { id: 'policy', title: 'policy', group: 'feature', artifact: 'scorpio-framework-policy', blurb: '要按路径分别决定是否登录、是否限流时引入。', depends: ['core', 'web'] },
  { id: 'datasource', title: 'datasource', group: 'feature', artifact: 'scorpio-framework-datasource', blurb: '一个服务要连多个数据库时引入。', depends: ['core'] },
  { id: 'tenant', title: 'tenant', group: 'feature', artifact: 'scorpio-framework-tenant', blurb: '多个租户共用一套系统、数据要隔开时引入。', depends: ['mybatis'] },
  { id: 'trans', title: 'trans', group: 'feature', artifact: 'scorpio-framework-trans', blurb: '要把编码显示成名称时引入。', depends: ['core'] },
  { id: 'mq', title: 'mq', group: 'feature', artifact: 'scorpio-framework-mq', blurb: '模块之间要发事件时引入。可靠投递需要再打开。', depends: ['core'] },
  { id: 'expression', title: 'expression', group: 'feature', artifact: 'scorpio-framework-expression', blurb: '要按公式计算时引入。', depends: ['core'] },
  { id: 'file', title: 'file', group: 'feature', artifact: 'scorpio-framework-file', blurb: '要上传、下载文件时引入。', depends: ['core', 'crypto'] },
  { id: 'excel', title: 'excel', group: 'feature', artifact: 'scorpio-framework-excel', blurb: '要导入或导出 Excel 时引入。', depends: ['core'] },
  { id: 'job', title: 'job', group: 'feature', artifact: 'scorpio-framework-job', blurb: '要跑定时任务时引入。', depends: ['core'] },
  { id: 'dynamic', title: 'dynamic', group: 'feature', artifact: 'scorpio-framework-dynamic', blurb: '查询条件要在运行时拼出来时引入。', depends: ['core'] },
  { id: 'datapermission', title: 'datapermission', group: 'enable', artifact: 'scorpio-framework-datapermission', blurb: '要限制每个人能看到哪些数据行时引入，并打开开关。', depends: ['mybatis'], optIn: true },
  { id: 'sso', title: 'sso', group: 'enable', artifact: 'scorpio-framework-sso', blurb: '多个系统要共用一次登录时引入，并打开开关。', depends: ['auth'], optIn: true },
  { id: 'social', title: 'social', group: 'enable', artifact: 'scorpio-framework-social', blurb: '要用钉钉、码云登录时引入，并打开开关。', depends: ['auth'], optIn: true },
  { id: 'oauth', title: 'oauth', group: 'enable', artifact: 'scorpio-framework-oauth', blurb: '要把本服务做成授权服务器时引入，并打开开关。', depends: ['auth'], optIn: true },
  { id: 'open', title: 'open', group: 'enable', artifact: 'scorpio-framework-open', blurb: '要给外部系统开放签名接口时引入，并打开开关。', depends: ['web', 'protection'], optIn: true },
  { id: 'outbound', title: 'outbound', group: 'enable', artifact: 'scorpio-framework-outbound', blurb: '调用外部地址前要限制范围时引入，并打开开关。', depends: ['core'], optIn: true },
  { id: 'websocket', title: 'websocket', group: 'enable', artifact: 'scorpio-framework-websocket', blurb: '要向页面实时推送消息时引入，并打开开关。', depends: ['core'], optIn: true },
  { id: 'plugin', title: 'plugin', group: 'enable', artifact: 'scorpio-framework-plugin', blurb: '要校验插件包时引入，并打开开关。', depends: ['core'], optIn: true },
  { id: 'plugin-runtime', title: 'plugin-runtime', group: 'enable', artifact: 'scorpio-framework-plugin-runtime', blurb: '要在当前进程里加载插件时引入，并打开开关。', depends: ['plugin'], optIn: true },
];

export const modulesById = Object.fromEntries(modules.map((m) => [m.id, m]));

export const groups: ModuleGroupMeta[] = [
  { id: 'start', title: '先跑起来', hint: '写接口时引入' },
  { id: 'app', title: '业务系统', hint: '有数据库和登录时引入' },
  { id: 'feature', title: '按功能添加', hint: '用到这项能力时再加' },
  { id: 'enable', title: '用到再打开', hint: '引入后默认关闭' },
];

export function modulesByGroup(group: ModuleGroup) {
  return modules.filter((m) => m.group === group);
}
