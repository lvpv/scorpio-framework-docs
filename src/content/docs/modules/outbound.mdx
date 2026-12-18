---
title: outbound
description: 受控出站。缺省关闭，打开后缺省 strict。
---

## 何时引入 / 何时不要

**引入：** 进程要主动访问外部 HTTP，且必须白名单、防 SSRF、限制体积与并发。平台侧只保留 `SecureOutboundClient` 一个出口。

**不要引入：** 只访问你完全信任、且不经过用户提供 URL 的内网固定地址，调用方仍应自问是否值得绕过白名单。用户能影响 URL 时必须走本模块。

`enabled` 缺省 **false**。打开后 `profile` 缺省 `strict`。

## 最小可运行

```xml
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-outbound</artifactId>
</dependency>
```

```yaml
scorpio:
  outbound:
    enabled: true
    profile: strict
    rules:
      - scene: WEBHOOK_DELIVERY
        host: hooks.partner.example
        protocol: https
```

```java
client.execute(OutboundRequest.of(
        "WEBHOOK_DELIVERY", "POST", "https://hooks.partner.example/hook"));
```

2xx / 4xx / 5xx 都返回 `OutboundResponse`。网络与策略拒绝抛 `FrameworkException`。客户端不自动重试。

## 配置面

前缀 `scorpio.outbound`。

| 键 | 缺省 | 说明 |
|---|---|---|
| `enabled` | `false` | 显式打开 |
| `profile` | `strict` | `strict` / `public` / `platform` |
| `rules` | `[]` | 非空即 yml 策略源 |
| `connect-timeout` | `3s` | 请求级 timeout 只能缩小 |
| `read-timeout` | `5s` | 同上 |
| `write-timeout` | `5s` | 同上 |
| `call-timeout` | `10s` | 整体超时 |
| `max-request-bytes` | `1048576` | 1MB |
| `max-response-bytes` | `2097152` | 2MB |
| `redirects-enabled` | `false` | 保持关闭。客户端不跟随重定向 |
| `max-redirects` | `3` | 仅在跟随打开时有意义 |
| `bulkhead.max-concurrent` | `32` | 按场景并发上限 |
| `snapshot.refresh-interval` | `60s` | 白名单校准。非正数关闭 |
| `audit.slow-threshold` | `3s` | 成功采样里的慢请求 |
| `audit.record-all-success` | `false` | true 时成功也全量审计 |
| `signed-scenes` | `[]` | 空=不签名 |
| `signer.secrets` | `{}` | 场景 → 密钥。FPC1 解不开即拒；明文只告警 |
| `signer.app-id` | 空 | 签名身份，头 `X-App-Id` |

`rules[]` 字段：

| 键 | 缺省 | 说明 |
|---|---|---|
| `scene` |  | 与注册表一致 |
| `protocol` | `https` | `https` 或 `http` |
| `host` |  | 精确主机，IDN 与小写规范化 |
| `port` | 协议默认 443/80 | 与端口段二选一 |
| `port-start` / `port-end` |  | 闭区间 |
| `allow-private` | `false` | 仅 PLATFORM + `JOB_RPC`/`FLOW_API` 能过启动校验 |
| `allow-http` | `false` | 还要场景本身 `allowHttp` |
| `enabled` | `true` | 行级启停 |
| `scope-type` | `PLATFORM` | 或 `TENANT` |
| `tenant-id` |  | TENANT 行必填。PLATFORM 缺省为平台租户 |

## 主路径用法

`OutboundRequest` 字段：`scene`、`method`、`url`、`headers`、`body`、`timeout`。方法只允许 GET、HEAD、POST、PUT、PATCH、DELETE。

内置场景：`JOB_WEBHOOK`、`JOB_RPC`、`FLOW_API`、`COLLABORATION_PROVIDER`、`EXTERNAL_CONNECTOR`、`WEBHOOK_DELIVERY`。后三者与 `JOB_WEBHOOK` 不允许私网、不允许明文。只有 `JOB_RPC` 与 `FLOW_API` 可以在平台规则里放行私网。

`public` 档不需要白名单，仍拒绝明文、私网、保留地址和重定向。`platform` 在 strict 的匹配上再吃当前租户的 TENANT 行。

DNS 解析之后才判断地址类型，避免先匹配主机名再被解析到链路本地或元数据地址。

审计事件 `OutboundAuditEvent`。成功请求缺省只记慢于 `slow-threshold` 的。

## SPI 与扩展

<StrategyLegend />

<SpiCard name="OutboundWhitelistStore" strategy="S-Fail" when="strict/platform 下，yml rules 与 Store 都没有则 OUTBOUND_STORE_REQUIRED。有 rules 时 yml 本身就是策略源。" />
<SpiCard name="OutboundSceneDefinition" strategy="S-Degrade" when="只用内置场景可以不写。业务实现不得声明私网上限。" />
<SpiCard name="OutboundSecretProvider" strategy="S-Default" when="缺省读 signer.secrets。FPC1 解密失败即拒。" />
<SpiCard name="OutboundRequestSigner" strategy="S-Default" when="缺省 HMAC-SHA256。signed-scenes 为空时不会被调用。" />

## 与其它模块的配合

- 不强制 cache。熔断状态若要跨实例，使用已引入的 Redis，而不是在本模块再配一套地址。
- 密钥密文依赖 [crypto](/modules/crypto)。没有解密器时 FPC1 密钥启动或调用失败（`OUTBOUND_SECRET_INVALID`）。
- 重试交给 [mq](/modules/mq) 的 Outbox，不要在客户端里循环。
- 入站验签是 [protection](/modules/protection) / [open](/modules/open)，与出站签名方向相反。

## 常见失败

- **`OUTBOUND_STORE_REQUIRED`**：strict 且规则空、Store 空。
- **`OUTBOUND_NOT_WHITELISTED`**：host、端口或场景不在快照里。
- **`OUTBOUND_PRIVATE_FORBIDDEN`**：解析到私网，场景不是 JOB_RPC/FLOW_API，或规则不是平台放行。
- **`OUTBOUND_HTTP_FORBIDDEN`**：明文 HTTP 没有被场景和规则同时允许。
- **`OUTBOUND_ADDRESS_BLOCKED`**：保留、链路本地、云元数据一类地址。
- **`OUTBOUND_BULKHEAD_FULL` / `OUTBOUND_CIRCUIT_OPEN`**：并发或连续失败。
- **`OUTBOUND_SCENE_PRIVATE_CAP`**：自定义场景试图声明私网上限。
- **重定向跟随**：`redirects-enabled` 被打开。缺省必须是 false。

配方见 [出站回调治理](/recipes/outbound-webhook)。
