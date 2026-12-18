---
title: websocket
description: 独立端口实时连接。缺省关闭；无认证器则不监听。
---

## 何时引入 / 何时不要

**引入：** 服务端要向已登录用户、房间或租户推事件，连接生命周期与 HTTP 请求分开。

**不要引入：** 请求-响应足够。不要为了「以后 maybe 推送」提前打开端口。

`enabled` 缺省 **false**。不依赖 auth 包。Token 怎么验，由 `RealtimeAuthenticator` 决定。

## 最小可运行

```xml
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-websocket</artifactId>
</dependency>
```

```yaml
scorpio:
  websocket:
    enabled: true
    router: local
    port: 18081
    path: /ws
    allowed-origins:
      - https://app.example.com
```

```java
@Bean
RealtimeAuthenticator authenticator(TokenChecker checker) {
    return new RealtimeAuthenticator() {
        public RealtimePrincipal authenticate(String token, String clientCode) {
            return checker.verify(token, clientCode);
        }
        public boolean checkAlive(RealtimePrincipal principal) {
            return checker.stillValid(principal);
        }
    };
}
```

没有这个 Bean：Netty 不启动。推送与踢人在调用时抛 `WEBSOCKET_AUTHENTICATOR_REQUIRED`，Spring 本身仍能起来。

## 配置面

前缀 `scorpio.websocket`。

| 键 | 缺省 | 说明 |
|---|---|---|
| `enabled` | `false` | 显式打开 |
| `router` | `auto` | `auto` / `local` / `redis`。空白当 auto。其他值 `WEBSOCKET_CONFIG_INVALID` |
| `host` | `0.0.0.0` | 只本机可改为 `127.0.0.1` |
| `port` | `18081` | Netty 独立端口，不占用 Servlet 端口 |
| `path` | `/ws` | 握手路径 |
| `allowed-origins` | `[]` | 空=不校验，仅适合原生客户端。浏览器必须填写 |
| `auth-timeout` | `5s` | 建连后仍未 CONNECT 成功即关闭。此前的非 CONNECT 帧不延长 |
| `heartbeat-interval` | `10s` | 写入 CONNECTED 帧 |
| `idle-timeout` | `60s` | 读空闲；也是慢客户端持续不可写后的关闭等待 |
| `max-frame-size` | `65536` | 单帧字节 |
| `max-connections-per-user` | `5` | 超出关最旧连接。0=不限制 |
| `max-connections-per-tenant` | `0` | 0=不限制 |
| `max-unauthenticated-connections` | `1024` | 超出立即关闭。0=不限制 |
| `max-channels-per-session` | `100` | 单连接订阅上限 |
| `low-water-mark` | `32768` | 写缓冲低水位（字节）。低于则恢复读 |
| `high-water-mark` | `65536` | 高水位（字节）。必须 ≥ 低水位。达到后不可写并暂停读 |
| `rate-limit.messages-per-second` | `20` | 每连接固定 1 秒桶，不是滑动窗口 |
| `rate-limit.bytes-per-second` | `1048576` | 每连接每秒字节 |

`router=auto`：有 `RedissonClient` 用 Redis，否则本地并告警。`local` 即使有 Redis 也不升级。`redis` 没有客户端则 `WEBSOCKET_REDIS_CLIENT_REQUIRED`。

## 主路径用法

首帧必须是 CONNECT，Token 只在载荷里，不从 URL 查询串读。失败关闭码 4403。心跳时 `checkAlive` 返回 false：先发 `auth.kickout`，再以 4408 关闭。

`RealtimePushService`：

- `pushToUser(tenantId, userId, type, payload)`
- `pushToRoom(tenantId, roomId, type, payload)`
- `pushToTenant(tenantId, type, payload)`
- `broadcastPlatform(type, payload)`：订阅侧仍按权限过滤
- `kick(tenantId, userId, reason)`：在调用线程执行，不进可丢弃队列。Redis 档同步到其他节点
- `registerTypes`：追加业务类型

内置类型 `auth.kickout`、`system.notice`、`task.progress` 不用注册。`auth.*` 客户端发会被 `WEBSOCKET_TYPE_RESERVED` 拒绝。未注册类型是 `WEBSOCKET_TYPE_NOT_REGISTERED`。载荷不要放 Token、密码、完整证件号。

USER / TENANT / PLATFORM 按主体内建判定。ROOM 与 DEVICE 走 `ChannelAuthorizer`。没有 Bean 时这两类一律拒绝。解析不出的频道前缀直接拒绝。

## SPI 与扩展

<StrategyLegend />

<SpiCard name="RealtimeAuthenticator" strategy="S-Fail" when="没有它 Netty 不监听，推送调用失败。checkAlive 必须自己实现，没有默认 true。" />
<SpiCard name="RealtimeMessageType" strategy="S-Degrade" when="只推内置三类可以不注册。业务类型建议用 RealtimeMessageType.of。" />
<SpiCard name="ChannelAuthorizer" strategy="S-Default" when="缺省 DENY_ALL。要用房间必须显式放行。" />
<SpiCard name="ClusterMessageBus / ClusterRouterFactory" strategy="S-Degrade" when="router=redis 时使用内置 Redis 实现。要换总线再替换。" />

## 与其它模块的配合

- [auth](/modules/auth) 可提供 Sa-Token 校验与登出踢人，但是可选依赖。适配器放在业务或 auth 的自动配置里，websocket 核心不引用 Sa-Token。
- [cache](/modules/cache) 带来 `RedissonClient` 后，`router=auto` 会升到 Redis。单机不想升级就写 `router=local`。
- 推送失败不要伪装成 HTTP 200。类型错误在调用线程同步抛 `FrameworkException`。

## 常见失败

- **`enabled=true` 仍连不上**：没有认证器，端口没开。
- **容器里没有推送 Bean**：`enabled` 不是 true，自动配置整个不进入。枚举里的 `WEBSOCKET_NOT_ENABLED` 当前装配路径不会抛出。
- **5 秒断开**：客户端先发了订阅帧。只有 CONNECT 成功才算认证，其他帧不重置 `auth-timeout`。
- **`WEBSOCKET_CHANNEL_DENIED`**：房间授权器缺失或返回 false。
- **`WEBSOCKET_CONNECTION_LIMIT`**：用户、租户、未认证连接或订阅数超限。
- **`WEBSOCKET_CONFIG_INVALID`**：router 拼写错误，或高水位小于低水位。
- **集群只有本机收得到**：`router=local`，或 auto 但没有 Redisson。

配方见 [实时推送](/recipes/websocket-push)。
