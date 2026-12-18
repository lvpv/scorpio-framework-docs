---
title: 模块地图
description: L0–L3 分级、依赖方向与该先读哪一页
---

# 模块地图与分级

分级是 **framework 内部** 的推荐依赖强度，用来决定阅读顺序和「缺省开不开」。它不是平台产品的 L1/L2 分层。平台层禁止再把域名做成 `core`。

首页 [能力星图](/) 的每一块都可以点进深潜。

## 分级

| 分级 | 含义 | 模块 |
|---|---|---|
| **L0** | 几乎总会被传递 | [core](/modules/core)：上下文、异常、JSON。零 Boot |
| **L1** | 多数 HTTP 或数据项目会用到 | [web](/modules/web)、[mybatis](/modules/mybatis)、[id](/modules/id)、[log](/modules/log) |
| **L2** | 按形态选型，引入后通常有可用缺省 | [datasource](/modules/datasource)、[tenant](/modules/tenant)、[cache](/modules/cache)、[crypto](/modules/crypto)、[protection](/modules/protection)、[policy](/modules/policy)、[auth](/modules/auth)、[datapermission](/modules/datapermission)、[trans](/modules/trans)、[mq](/modules/mq)、[expression](/modules/expression)、[file](/modules/file)、[excel](/modules/excel)、[job](/modules/job)、[dynamic](/modules/dynamic)、[sso](/modules/sso)、[social](/modules/social) |
| **L3** | 开放面或平台型。多数缺省关闭 | [oauth](/modules/oauth)、[open](/modules/open)、[outbound](/modules/outbound)、[websocket](/modules/websocket)、[plugin](/modules/plugin)、[plugin-runtime](/modules/plugin-runtime) |

L2 里仍有 opt-in：`datapermission.enabled`、`sso.enabled`、`social.enabled` 缺省 false。L3 的总开关全部缺省 false。plugin-runtime 还要第二道 `scorpio.plugin.runtime.host-enabled`。

`dynamic` 没有 Boot 开关，引入后只是一组构建器。

## 依赖怎么走

书写和引入顺序跟传递依赖走，而不是字母序：

```text
core
  → web → log / policy / auth → oauth、sso、social、open
  → mybatis → tenant、datapermission、id 的 ASSIGN_ID 桥
  → cache → protection → open
  → crypto → file；mybatis 的 @EncryptedField 使用 crypto 的 TextEncryptor
  → mq、expression、excel、job、dynamic、outbound、websocket 以 core 为底
  → plugin → plugin-runtime
```

`excel` 不硬依赖 `file`，但 `profile=task` 需要一个能读写产物的通道。接 file 时档位必须是 `library` 或 `ops`。

`outbound` 不强制 cache。签名密钥若是 FPC1 密文，则需要 crypto 能解开。

`websocket` 不依赖 auth。Token 校验放在 `RealtimeAuthenticator`。有 Redisson 且 `router=auto` 时会使用 Redis 路由。

## 能力域怎么选模块

| 你在做 | 先读 |
|---|---|
| HTTP 信封与错误 | [HTTP 与异常](/domains/http) |
| 表、租户、行级范围、动态 SQL | [持久化与租户](/domains/persistence) |
| 登录、OAuth、SSO | [身份与会话](/domains/identity) |
| 幂等、签名、加密列 | [防护与策略](/domains/guard) |
| Redis 与主键 | [缓存与发号](/domains/cache-id) |
| 事件、定时、日志投递 | [消息与任务](/domains/async) |
| 上传与导入 | [文件与表格](/domains/file-excel) |
| 公式与字典名 | [表达式与翻译](/domains/expression-trans) |
| Webhook 与推送 | [出站与实时](/domains/edge) |
| 插件包 | [插件协议](/domains/plugin) |

## 配方对照

| 场景 | 配方 |
|---|---|
| 无登录的 JSON API | [仅 API 服务](/recipes/api-only) |
| 账号密码会话 | [最小登录会话](/recipes/minimal-login) |
| FIELD 或 DATABASE | [多租户 SaaS](/recipes/multi-tenant) |
| 写接口防重 | [幂等写接口](/recipes/idempotent-api) |
| 合作方验签 | [开放 API](/recipes/open-api) |
| 字符串列 FPC1 | [字段加密落地](/recipes/field-crypto) |
| Outbox | [可靠事件](/recipes/reliable-events) |
| 文件台账 | [文件治理档](/recipes/file-governance) |
| 导入导出任务 | [异步导入导出](/recipes/excel-task) |
| 回调外部 HTTP | [出站回调治理](/recipes/outbound-webhook) |
| 独立端口推送 | [实时推送](/recipes/websocket-push) |
| 授权服务器 | [OAuth/OIDC](/recipes/oauth-oidc) |
| 描述、签名、进程内宿主 | [插件协议与宿主](/recipes/plugin-host) |

键的全集在 [配置键总表](/reference/config)。扩展点在 [SPI 索引](/reference/spi)。
