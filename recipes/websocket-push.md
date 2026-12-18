---
title: 实时推送
description: 独立端口 WebSocket：首帧鉴权、频道与服务端推送
---

# 配方：实时推送

浏览器或原生客户端连到 Netty 独立端口，首帧 `CONNECT` 携带 Token。业务侧只调用 `RealtimePushService`，不要自己起一套 WebSocket 端点。

## 目标架构

```text
客户端 ──TCP──> host:port + path（缺省 0.0.0.0:18081 /ws）
  → 允许的 Origin（浏览器必须配）
  → 5s 内首帧 CONNECT（Token 只来自载荷，不读 URL）
  → RealtimeAuthenticator
  → USER / TENANT / PLATFORM 内建授权；ROOM 走 ChannelAuthorizer
  → RealtimePushService.pushToUser / pushToRoom / pushToTenant / broadcastPlatform
  → router=auto|local|redis
```

`scorpio.websocket.enabled` 缺省 **false**。没有 `RealtimeAuthenticator` 时 Netty 不启动；若仍调用推送或踢人，立刻抛 `WEBSOCKET_AUTHENTICATOR_REQUIRED`，不会把整个 Spring 启动打失败。

## 完整依赖清单

```xml
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-websocket</artifactId>
</dependency>
```

模块只强制依赖 `core`，不依赖 `auth`。Token 校验由 `RealtimeAuthenticator` 自己完成；已有 Sa 会话时，适配器里调用 auth 的校验即可。`router=redis` 需要容器里有 `RedissonClient`（通常来自 cache）。

## 关键配置

```yaml
scorpio:
  websocket:
    enabled: true
    router: auto
    host: 0.0.0.0
    port: 18081
    path: /ws
    allowed-origins:
      - https://admin.example.com
    auth-timeout: 5s
    heartbeat-interval: 10s
    idle-timeout: 60s
    max-frame-size: 65536
    max-connections-per-user: 5
    max-connections-per-tenant: 0
    max-unauthenticated-connections: 1024
    max-channels-per-session: 100
    low-water-mark: 32768
    high-water-mark: 65536
    rate-limit:
      messages-per-second: 20
      bytes-per-second: 1048576
```

`router`：`auto` 有 Redisson 走 Redis，否则本地并告警；`local` 永远本地；`redis` 没有客户端则启动失败（`WEBSOCKET_REDIS_CLIENT_REQUIRED`）。`allowed-origins` 为空表示不校验，只适合原生客户端。水位单位是**字节**，且 `high-water-mark` 必须大于等于 `low-water-mark`。`max-connections-per-tenant=0` 与 `max-connections-per-user=0` 表示不限制；未认证连接缺省上限 1024。

## 关键 Java

```java
@Bean
RealtimeAuthenticator realtimeAuthenticator(TokenChecker tokens) {
    return new RealtimeAuthenticator() {
        @Override
        public RealtimePrincipal authenticate(String token, String clientCode) {
            return tokens.verify(token, clientCode); // 失败返回 null，连接 4403 关闭
        }

        @Override
        public boolean checkAlive(RealtimePrincipal principal) {
            return tokens.stillValid(principal);
        }
    };
}

@Bean
RealtimeMessageType orderEvents() {
    return RealtimeMessageType.of("order.status");
}

@Bean
ChannelAuthorizer roomAuthorizer() {
    return (principal, channel) -> rooms.canJoin(principal, channel);
}
```

推送：

```java
pushService.pushToUser(tenantId, userId, "order.status", payload);
pushService.pushToRoom(tenantId, roomId, "order.status", payload);
pushService.kick(tenantId, userId, "logout");
```

类型必须已注册。内置 `auth.kickout`、`system.notice`、`task.progress` 不用注册。`auth.*` 只允许服务端发。载荷里不要放 Token、密码或完整证件号。没有 `ChannelAuthorizer` 时 ROOM / DEVICE 一律拒绝。

`checkAlive` 没有缺省实现。不检查生命周期的适配器必须在自己的类里 `return true`。

## 验收步骤

1. `enabled=false` 时自动配置不进入，容器里没有 `RealtimePushService`。业务若强制注入，启动期就缺 Bean。
2. 打开后不注册认证器：进程能起来，但 Netty 不监听；推送抛 `WEBSOCKET_AUTHENTICATOR_REQUIRED`。
3. 连接后 5 秒内不发 CONNECT，连接因 `auth-timeout` 关闭。
4. 错误 Token 以 4403 关闭；正确 Token 收到 CONNECTED，心跳间隔与配置一致。
5. 未注册类型 `pushToUser` 失败，原因 `WEBSOCKET_TYPE_NOT_REGISTERED`。
6. 两节点且 `router=redis` 时，用户连在节点 A，节点 B 的 `pushToUser` 仍能送达。
7. 浏览器来源不在 `allowed-origins` 时握手被拒。

## 失败排查

| 现象 | 先看 |
|---|---|
| 端口未监听 | `enabled` 不是 true，或没有 `RealtimeAuthenticator` |
| `WEBSOCKET_CONFIG_INVALID` | `router` 不是 auto/local/redis，或高水位小于低水位 |
| `WEBSOCKET_REDIS_CLIENT_REQUIRED` | `router=redis` 但没有 `RedissonClient` |
| 房间订阅被拒 | 未提供 `ChannelAuthorizer`，缺省 `DENY_ALL` |
| 单用户老连接被踢 | 超过 `max-connections-per-user`（缺省 5），关的是最旧连接 |
| 推送堆积后断连 | 写缓冲越过高水位且持续不可写，等待 `idle-timeout` 后关闭 |
| 入站被限 | 每连接每秒消息数或字节数，是固定 1 秒桶 |

## 模块深潜

- [websocket](/modules/websocket)
- [auth](/modules/auth)：Sa-Token 适配与踢人
- [cache](/modules/cache)：Redis 路由底座
- 能力域 [出站与实时](/domains/edge)
