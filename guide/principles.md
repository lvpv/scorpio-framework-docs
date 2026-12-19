---
title: 使用约定
description: 接入框架时需要知道的几条约定
---

# 使用约定

下面这些约定决定一个能力该怎么引入、怎么配置。按这个用，模块之间不会互相卡住。

## 1. 先引入，再按需加配置

空的 Spring Boot 工程只加 `web`，就能得到统一异常处理、请求追踪和安全响应头。不需要先建用户表或租户表。

业务数据通过你实现的接口提供。框架不创建这些业务表。

## 2. 没引入的模块不会生效

依赖里没有的模块，不会加载，也不会在启动时检查。`datapermission`、`sso`、`social`、`oauth`、`open`、`outbound`、`websocket`、`plugin` 即使被传递进来，默认也是关闭的，要打开开关才会装配。

## 3. 多数模块引入即可用，少数要先打开

`web`、`mybatis`、`cache`、`trans`、`expression`，以及 `mq` 的本地事件，引入后就可以用。

下面这些要先打开，打开后如果缺必要配置会直接启动失败，而不会先放行：

| 模块 | 开关 | 打开后至少还要 |
|---|---|---|
| datapermission | `scorpio.datapermission.enabled` | 数据范围相关的查询实现 |
| oauth | `scorpio.oauth.enabled` | 用户校验实现；客户端写在 `sa-token.oauth2-server` |
| sso | `scorpio.sso.enabled` | 客户端配置或客户端查询实现 |
| open | `scorpio.open.enabled` | Redis、接口路径、签名凭据 |
| outbound | `scorpio.outbound.enabled` | 允许访问的外部地址 |
| websocket | `scorpio.websocket.enabled` | 连接鉴权实现 |
| plugin | `scorpio.plugin.enabled` | 要在进程内加载时再开 `runtime.host-enabled` |

## 4. 扩展点分三种

- **必须实现**：这个能力打开后，没有实现就不能继续。例如可靠事件必须提供 `OutboxStore`。
- **有默认实现**：框架自带一份，你可以声明自己的 Bean 替换。
- **可不实现**：没有实现也能启动，只是这项能力不可用。

完整列表见 [扩展点](/reference/spi)。

## 5. 框架不在启动时改你的业务库

框架可以提供 SQL 脚本，但不会在启动时自动给业务库建表或迁移。需要执行时由你的项目自己跑。

Excel 任务和定时任务的内存模式只存在于当前进程，重启后清空。生产环境要持久化时，由你提供存储实现。

## 6. 异常分三类

- 参数不对、未登录、没有权限：用业务异常，调用方能看到明确原因。
- 框架能力没配好，例如缺少必要实现：用框架异常，并带上原因码。
- 真正的系统故障：对外返回 500，不把内部细节回给调用方。

原因码见 [异常与 Reason](/reference/reasons)。

## 7. 配置不要重复抄一份

会话超时继续写 `sa-token.timeout`，Redis 地址继续写官方 Redis 配置，不要到 `scorpio.*` 里再找一份同义项。框架自己的开关和业务参数才写在 `scorpio.<模块>` 下。

完整键见 [配置键总表](/reference/config)。

## 8. 模块要能一起用

一个模块的默认配置，不应让另一个已引入的模块每次请求都失败。如果某个组合需要额外开关，对应模块页会写明。

最短上手路径：

- [环境准备](/start/install)
- [第一个接口](/start/fifteen-minutes)
- [接入登录](/start/first-auth)
- [仅 API 服务](/recipes/api-only)
