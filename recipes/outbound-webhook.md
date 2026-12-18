---
title: 出站回调治理
description: WEBHOOK_DELIVERY 白名单、签名与失败不自动重试
---

# 配方：出站回调治理

业务要主动访问外部 HTTP（Webhook、连接器、任务回调）时，只走 `SecureOutboundClient`。不要自建 `RestTemplate`、`WebClient` 或 OkHttp。

客户端**不自动重试**。连接失败不重放，GET / HEAD 也不循环。Webhook 的退避与幂等归调用方，通常接在 [可靠事件](/recipes/reliable-events) 后面。

## 目标架构

```text
领域事件或任务
  → SecureOutboundClient.execute(OutboundRequest)
       场景必须在注册表（内置含 WEBHOOK_DELIVERY）
       → 白名单（strict / platform）或公网档（public）
       → DNS 之后再判私网 / 保留地址
       → 可选 HMAC 签名（signed-scenes）
       → 超时四件、体积极限、bulkhead、熔断
  → 2xx/4xx/5xx 都返回 OutboundResponse
  → 网络失败抛 FrameworkException，由 Outbox 下次认领
```

`scorpio.outbound.enabled` 缺省 **false**。打开后档位缺省 `strict`。

## 完整依赖清单

```xml
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-outbound</artifactId>
</dependency>
<!-- 可靠投递时 -->
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-mq</artifactId>
</dependency>
```

可选：`cache` / `protection` 提供熔断与 Redis 状态，`crypto` 用于把 `signer.secrets` 存成 FPC1 密文。明文密钥可以启动，但会告警。

## 关键配置

```yaml
scorpio:
  outbound:
    enabled: true
    profile: strict
    connect-timeout: 3s
    read-timeout: 5s
    write-timeout: 5s
    call-timeout: 10s
    max-request-bytes: 1048576
    max-response-bytes: 2097152
    redirects-enabled: false
    max-redirects: 3
    bulkhead:
      max-concurrent: 32
    snapshot:
      refresh-interval: 60s
    audit:
      slow-threshold: 3s
      record-all-success: false
    signed-scenes:
      - WEBHOOK_DELIVERY
    signer:
      app-id: scorpio-outbound
      secrets:
        WEBHOOK_DELIVERY: ${WEBHOOK_HMAC_SECRET}
    rules:
      - scene: WEBHOOK_DELIVERY
        protocol: https
        host: hooks.partner.example
        port: 443
        scope-type: PLATFORM
        allow-private: false
        allow-http: false
        enabled: true
```

`profile`：

| 值 | 行为 |
|---|---|
| `strict` | 缺省。没有 yml `rules` 且没有 `OutboundWhitelistStore` 时启动失败 |
| `public` | 显式公网。不需要白名单；仍拒绝明文、私网、保留地址与重定向 |
| `platform` | 匹配规则同 strict，并消费当前租户的 `TENANT` 行 |

规则行：`host` 精确匹配（写入前 IDN 与小写）。`port` 与 `port-start`/`port-end` 二选一；都缺省时 https=443、http=80。`allow-private=true` 只有 `PLATFORM` 范围加上场景 `JOB_RPC` 或 `FLOW_API` 能通过启动校验。`WEBHOOK_DELIVERY` 不允许私网，也不允许明文 HTTP。

`signed-scenes` 为空表示不签名。请求级 `timeout` 只能比配置更小，不能放大。`redirects-enabled` 保持 false。

## 关键 Java

```java
OutboundResponse response = client.execute(new OutboundRequest(
        OutboundScene.WEBHOOK_DELIVERY.scene(),
        "POST",
        "https://hooks.partner.example/v1/events",
        Map.of("Content-Type", "application/json"),
        body,
        Duration.ofSeconds(5)));
if (response.statusCode() >= 500) {
    throw new RetryableDeliveryException(response.statusCode());
}
```

无 body 可用 `OutboundRequest.of(scene, method, url)`。

内置场景：`JOB_WEBHOOK`、`JOB_RPC`、`FLOW_API`、`COLLABORATION_PROVIDER`、`EXTERNAL_CONNECTOR`、`WEBHOOK_DELIVERY`。业务自定义场景实现 `OutboundSceneDefinition` 并注册；业务场景不得声明私网上限（`OUTBOUND_SCENE_PRIVATE_CAP`）。

策略源二选一：非空 `scorpio.outbound.rules`（`YmlOutboundWhitelistStore`），或自己的 `OutboundWhitelistStore`。密钥来自 `signer.secrets`，也可替换 `OutboundSecretProvider`。

## 验收步骤

1. `enabled=false` 时自动配置不进入，容器里没有 `SecureOutboundClient`。
2. `strict` 且规则与 Store 都空：启动失败，`OUTBOUND_STORE_REQUIRED`。
3. 命中规则的 https Webhook 返回 `OutboundResponse`，4xx 不抛网络异常。
4. 换成未登记 host、或解析到私网地址：`OUTBOUND_NOT_WHITELISTED` / `OUTBOUND_PRIVATE_FORBIDDEN`。
5. `http://` 目标在 `WEBHOOK_DELIVERY` 上被拒绝（`OUTBOUND_HTTP_FORBIDDEN`）。
6. 连接失败抛 `OUTBOUND_CALL_FAILED`，客户端没有第二次请求。可靠档由 Outbox 按退避再认领。
7. 场景列入 `signed-scenes` 后，出站请求带签名身份 `signer.app-id`。

## 失败排查

| 现象 | 先看 |
|---|---|
| `OUTBOUND_STORE_REQUIRED` | strict/platform 没有任何策略源 |
| `OUTBOUND_RULE_INVALID` | 端口二选一冲突、TENANT 行缺 `tenant-id`、或私网开关与场景不匹配 |
| `OUTBOUND_SCENE_UNKNOWN` | `request.scene` 不在内置枚举，也没有注册 SPI |
| `OUTBOUND_SECRET_INVALID` | 密钥是 FPC1 但没有 crypto 能解开 |
| `OUTBOUND_BULKHEAD_FULL` | 该场景并发超过 `bulkhead.max-concurrent`（缺省 32） |
| `OUTBOUND_CIRCUIT_OPEN` | 目标连续失败，熔断未冷却 |
| 重定向被跟着走了 | `redirects-enabled` 被打开；缺省应关闭 |
| 快照改了不生效 | `snapshot.refresh-interval` 缺省 60s；非正数关闭校准 |

## 模块深潜

- [outbound](/modules/outbound)
- [mq](/modules/mq)
- [crypto](/modules/crypto)
- 能力域 [出站与实时](/domains/edge)
