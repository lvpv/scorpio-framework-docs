import { defineConfig } from 'vitepress';
import { levels, modulesByLevel } from './modules';

const base = '/scorpio-framework-docs/';

export default defineConfig({
  lang: 'zh-CN',
  title: 'Scorpio Framework',
  description: 'Scorpio Framework 机制文档 · 按需接线的 L1 框架',
  base,
  cleanUrls: true,
  lastUpdated: true,
  ignoreDeadLinks: false,
  srcExclude: ['README.md', 'examples/**', 'dist/**'],
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: `${base}favicon.svg` }],
  ],
  themeConfig: {
    logo: '/favicon.svg',
    siteTitle: 'Scorpio Framework',
    nav: [
      { text: '导读', link: '/guide/what-is', activeMatch: '^/guide/' },
      { text: '上手', link: '/start/install', activeMatch: '^/start/' },
      { text: '能力域', link: '/domains/http', activeMatch: '^/domains/' },
      { text: '模块', link: '/modules/core', activeMatch: '^/modules/' },
      { text: '配方', link: '/recipes/api-only', activeMatch: '^/recipes/' },
      { text: '参考', link: '/reference/config', activeMatch: '^/reference/' },
      {
        text: '1.0.0',
        items: [
          { text: '版本与兼容', link: '/guide/version' },
          { text: 'GitHub', link: 'https://github.com/lvpv/scorpio-framework' },
        ],
      },
    ],
    sidebar: {
      '/guide/': [
        {
          text: '导读',
          items: [
            { text: '这是什么', link: '/guide/what-is' },
            { text: '模块地图', link: '/guide/map' },
            { text: '设计铁律', link: '/guide/principles' },
            { text: '版本与兼容', link: '/guide/version' },
          ],
        },
      ],
      '/start/': [
        {
          text: '上手',
          items: [
            { text: '环境与 BOM', link: '/start/install' },
            { text: '15 分钟第一条链路', link: '/start/fifteen-minutes' },
            { text: '再加 mybatis', link: '/start/mybatis-layer' },
            { text: '第一条鉴权链路', link: '/start/first-auth' },
          ],
        },
      ],
      '/domains/': [
        {
          text: '能力域',
          items: [
            { text: 'HTTP 与异常', link: '/domains/http' },
            { text: '持久化与租户', link: '/domains/persistence' },
            { text: '身份与会话', link: '/domains/identity' },
            { text: '防护与策略', link: '/domains/guard' },
            { text: '缓存与发号', link: '/domains/cache-id' },
            { text: '消息与任务', link: '/domains/async' },
            { text: '文件与表格', link: '/domains/file-excel' },
            { text: '表达式与翻译', link: '/domains/expression-trans' },
            { text: '出站与实时', link: '/domains/edge' },
            { text: '插件协议', link: '/domains/plugin' },
          ],
        },
      ],
      '/modules/': [
        {
          text: '模块',
          items: levels.map((level) => ({
            text: level,
            collapsed: false,
            items: modulesByLevel(level).map((m) => ({
              text: m.title,
              link: `/modules/${m.id}`,
            })),
          })),
        },
      ],
      '/recipes/': [
        {
          text: '配方',
          items: [
            { text: '仅 API 服务', link: '/recipes/api-only' },
            { text: '多租户 SaaS', link: '/recipes/multi-tenant' },
            { text: '最小登录会话', link: '/recipes/minimal-login' },
            { text: '开放 API', link: '/recipes/open-api' },
            { text: 'OAuth / OIDC', link: '/recipes/oauth-oidc' },
            { text: '可靠事件', link: '/recipes/reliable-events' },
            { text: '文件治理档', link: '/recipes/file-governance' },
            { text: '字段加密', link: '/recipes/field-crypto' },
            { text: '幂等写接口', link: '/recipes/idempotent-api' },
            { text: '异步导入导出', link: '/recipes/excel-task' },
            { text: '实时推送', link: '/recipes/websocket-push' },
            { text: '出站回调治理', link: '/recipes/outbound-webhook' },
            { text: '插件宿主', link: '/recipes/plugin-host' },
          ],
        },
      ],
      '/reference/': [
        {
          text: '参考',
          items: [
            { text: '配置键总表', link: '/reference/config' },
            { text: 'SPI 索引', link: '/reference/spi' },
            { text: '异常与 Reason', link: '/reference/reasons' },
            { text: 'identity-example 对照', link: '/reference/identity-example' },
          ],
        },
      ],
    },
    outline: {
      level: [2, 3],
      label: '本页目录',
    },
    search: {
      provider: 'local',
      options: {
        translations: {
          button: {
            buttonText: '搜索文档',
            buttonAriaLabel: '搜索文档',
          },
          modal: {
            displayDetails: '显示详细列表',
            resetButtonTitle: '清除查询',
            backButtonTitle: '关闭搜索',
            noResultsText: '没有找到结果',
            footer: {
              selectText: '选择',
              navigateText: '切换',
              closeText: '关闭',
            },
          },
        },
      },
    },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/lvpv/scorpio-framework' },
    ],
    footer: {
      message: '机制 + SPI · 零业务表 · Boot 4.2.1 / Java 21',
      copyright: 'Scorpio Framework 1.0.0',
    },
    outlineTitle: '本页目录',
    returnToTopLabel: '返回顶部',
    sidebarMenuLabel: '目录',
    darkModeSwitchLabel: '外观',
    lightModeSwitchTitle: '切换到浅色',
    darkModeSwitchTitle: '切换到深色',
    docFooter: {
      prev: '上一页',
      next: '下一页',
    },
    lastUpdated: {
      text: '更新于',
    },
  },
  markdown: {
    theme: {
      light: 'github-light',
      dark: 'github-dark',
    },
  },
});
