---
title: HTTP 与异常
description: web、异常分层与可选操作日志
---

# HTTP 与异常

涉及：[web](/modules/web)、[core](/modules/core)、[log](/modules/log)。

统一响应信封、分页、Trace、安全头和请求体上限都在 `web`。机制失败用 `FrameworkException` 加模块 Reason；协议或业务结果才用业务异常与 11 位码；未分类异常对外 500。

## 推荐坐标

| 形态 | 坐标 | 配置要点 |
|---|---|---|
| 只读公开 API | `web` | 不引 `auth`。`cors.enabled` 缺省 false |
| 带操作审计 | `web` + `log` | `operation.default-delivery=ASYNC`。高频路径放进 `exclude-paths` |
| 要限流的公开写 | 再加 `protection` + `cache` | `sign.paths` 保持 `[]`。策略写在 `@RateLimit` |

配方：[仅 API 服务](/recipes/api-only)。

## 反模式

- 把用户不存在、余额不足写成 `FrameworkException`。那是业务结果，不是机制坏了。
- 未引 `auth` 却在 yml 里写 `scorpio.auth.global-check`，以为已经做了登录。键不会生效。
- `sign.paths` 写成 `/**` 或非空但不配 `apps`。签名域会启动失败，公开 API 起不来。
- 用业务码包裹 Trace 缺失、过滤器未装配这类机制问题。
- 把 `max-body-size` 调到数百 MB 来迁就导入。导入走 [excel](/modules/excel) 与 [file](/modules/file)，不要放大所有接口的请求体。
