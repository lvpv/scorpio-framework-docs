---
title: 设计铁律
description: 引 jar、SPI 与模块配合时要遵守的约束
---

# 设计铁律

这些条文用来判断「这样接 SPI、这样写 yml 算不算用对了」。完整工程规范在框架仓 `CONVENTIONS.md`。

## 1. 机制服务任意项目

空的 Spring Boot 工程只引 `web`，就能得到统一响应、异常翻译和 Trace。不需要先有用户表、租户表或低代码元数据。

若一个能力离开某个业务库就无法启动，它就不该放在 L1。数据通过 SPI 进来，框架不建那张表。

## 2. 不引则零存在感

没在依赖里出现的模块，不加载类、不注册 Bean、不做启动校验。`datapermission`、`oauth`、`open`、`outbound`、`websocket`、`plugin` 即使传递进来，总开关缺省也是 false，自动配置不进入。

不要写一个「全站扫描所有 scorpio 模块并强制健康检查」的启动器。

## 3. 引 jar 即默认；防线显式打开

多数模块引入后即为可用缺省：`web`、`mybatis`、`cache`、`trans`、`expression`、`mq` 的 local 档。

下列能力必须显式打开，打开后按 fail-closed 校验，而不是「先放行再补配置」：

| 模块 | 开关 | 打开后至少还要 |
|---|---|---|
| datapermission | `scorpio.datapermission.enabled` | 四个范围 SPI |
| oauth | `scorpio.oauth.enabled` | 验身 SPI；客户端在 `sa-token.oauth2-server` |
| sso | `scorpio.sso.enabled` 且 server 或 client | 客户端 SPI 或官方 yml 客户端 |
| open | `scorpio.open.enabled` | Redis、收窄的 `paths`、签名凭据 |
| outbound | `scorpio.outbound.enabled` | strict 档的规则或 Store |
| websocket | `scorpio.websocket.enabled` | `RealtimeAuthenticator` |
| plugin | `scorpio.plugin.enabled` | 要加载时再开 `runtime.host-enabled` |

## 4. SPI 三策略

- **S-Fail**：这一档没有实现就不能继续。`profile=reliable` 没有 `OutboxStore` 必须失败，不能改成 `publish`。数据权限未配置的表是 DENY，不是全表。
- **S-Default**：模块自带实现。替换同类型 Bean 即可，例如 `FeatureGate`、`Fpc1TextEncryptor`。
- **S-Degrade**：缺席仍能启动，能力变窄，并在日志里说明。`OpenApiPolicyStore` 缺席时只剩注解和 `paths`。`LogStore` 缺席时走 SLF4J，那不是审计入库。

索引见 [SPI](/reference/spi)。

## 5. 生产 jar 零业务表

框架可以提供 DDL **脚本**供你执行，但不会在启动时对业务库做迁移。多库 Flyway 编排缺省关闭（`scorpio.datasource.flyway.enabled=false`）。插件迁移只产生计划，不执行。

Excel 的内存任务库、job 的 memory 档是进程内缺省，重启即失。生产要持久化时，提供 Store，而不是让框架建 `sys_*` 表。

## 6. core 零 Boot

`scorpio-framework-core` 没有 `AutoConfiguration.imports`，没有 Servlet，没有 ORM。`dynamic` 同样没有配置前缀，只生成 SQL 字符串。需要 Boot 的能力放在各自的模块里。

## 7. 异常分层

- 机制失败：`FrameworkException` + 模块 Reason（如 `OUTBOUND_NOT_WHITELISTED`、`KEY_NOT_RESOLVED`）。这不是给终端用户看的 11 位业务码。
- 协议或业务结果：业务异常。例如 OAuth 授权前未登录，用模块定义的业务码，而不是 Reason 枚举。
- 未分类异常：对外 500。不要在过滤器里吞掉后返回成功信封。

Reason 列表见 [异常与 Reason](/reference/reasons)。有的枚举常量当前装配路径不会抛出（例如总开关为 false 时 Bean 根本不存在）。排障时先看自动配置有没有进入。

## 8. 模块要配合

A 的缺省不能把 B 打成每次请求失败。

- `trans.tenant-isolation` 缺省 false。没有租户模块时仍可翻译，并且无租户走 GLOBAL 段，不得写成租户 `1`。你打开隔离后，无租户线程会按未知值策略处理，这是你打开的结果。
- `websocket.router` 缺省 `auto`。classpath 里出现 `RedissonClient` 会升到 Redis。不想升就写 `local`。
- `mq` 缺省 `local`。`log` 的登录/安全日志缺省却是 `RELIABLE`。没有可靠投递底座时，要改日志投递或补上 Store，而不是让每次登录在缺 Store 的前提下假装成功入库。
- excel `task` 接 file 时，file 必须是 `library` 或 `ops`。path 档会让任务档启动失败。这是组合约束，不是 file 缺省坏了。
- 已有 JSON、摘要、幂等、限流、脱敏、发号、提交后执行，用 core / protection / cache / crypto / mq 里现成的。协议上不能复用时，在实现和评审里写原因，而不是再做一个名字不同的客户端。

## 9. 配置不透传

`scorpio.auth` 不复制 `sa-token.timeout`。`scorpio.oauth` 不复制客户端列表。`scorpio.cache` 不复制 Redis 地址。`scorpio.id` 不复制 CosId 机器号。`scorpio.job` 不复制 Quartz 存储类型，但 `profile` 必须和 `spring.quartz.job-store-type` 对齐。

完整键见 [配置键总表](/reference/config)。找不到的键，先确认它是不是官方前缀。

## 10. 上手要短

引入模块就能用缺省能力。更高档位是一个开关，加上一个已经存在的 SPI。不要让使用方同时理解两套别名才能跑通。插件宿主的开关是 `scorpio.plugin.runtime.host-enabled`，不是另一个前缀。

照着做的最短路径在配方里：[仅 API](/recipes/api-only)、[最小登录](/recipes/minimal-login)、[多租户](/recipes/multi-tenant)。
