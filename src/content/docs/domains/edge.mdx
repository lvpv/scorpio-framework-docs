---
title: 出站与实时
description: 受控 HTTP 出站与独立端口 WebSocket
---

# 出站与实时

涉及：[outbound](/modules/outbound)、[websocket](/modules/websocket)。

二者都是 L3，**缺省关闭**。关闭时自动配置不进入，容器里没有客户端或推送 Bean。

出站打开后缺省 `strict`：必须有 yml `rules` 或 `OutboundWhitelistStore`。客户端不跟随重定向，也不自动重试。私网只可能出现在平台规则加 `JOB_RPC` / `FLOW_API`。`WEBHOOK_DELIVERY` 不允许私网和明文 HTTP。

实时通道是 Netty 独立端口（缺省 `18081`，路径 `/ws`），不占用 Servlet 端口。没有 `RealtimeAuthenticator` 时不监听。`router=auto` 在发现 `RedissonClient` 后会升到 Redis；单机要固定本地就写 `local`。

## 推荐坐标

| 形态 | 坐标 | 配置要点 |
|---|---|---|
| 合作方 Webhook | `outbound` + 可选 `mq` | `enabled=true`，`profile=strict`，规则精确到 host。重试放 Outbox |
| 只访问公网 HTTPS | `outbound` | 显式 `profile=public`。仍拒绝私网、明文和重定向 |
| 单机推送 | `websocket` | `enabled=true`，`router=local`，浏览器填写 `allowed-origins`，提供认证器 |
| 多节点推送 | `websocket` + `cache` | `router=redis`（或 `auto` 且存在 Redisson）。房间订阅提供 `ChannelAuthorizer` |

配方：[出站回调治理](/recipes/outbound-webhook)、[实时推送](/recipes/websocket-push)。

## 反模式

- 业务里新写一个 `RestTemplate` 访问用户提供的 URL。出口只有 `SecureOutboundClient`。
- `redirects-enabled=true`。缺省 false，打开就会跟着跳到白名单外。
- strict 档零规则上线，指望「先公网全放」。那是 `public`，而且必须显式写。
- 自定义场景声明 `allowPrivate`。只有内置 `JOB_RPC` 与 `FLOW_API` 可以有私网上限。
- WebSocket Token 放在 URL 查询串。首帧 CONNECT 的载荷才是 Token，5 秒内必须完成。
- `allowed-origins` 留空却给浏览器用。空列表表示不校验 Origin。
- 未注册消息类型就 `pushToUser`。内置只有 `auth.kickout`、`system.notice`、`task.progress`。
- 载荷里放 access token 或密码。推送面会进日志与跨节点总线。
