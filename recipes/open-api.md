---
title: 开放 API
description: 机器调用的验签、配额、幂等与审计
---

# 配方：开放 API

把一批 HTTP 接口暴露给外部系统。身份是应用凭据，不是浏览器登录。验签成功后执行身份为 `OPENAPI`。

## 目标架构

```text
调用方
  → 带 X-App-Id / 时间戳 / 随机串 / 签名
  → open 路径匹配（注解 @OpenApi 或 scorpio.open.paths）
  → protection 验签（同一 nonce 只占一次）
  → 可选幂等（Idempotency-Key + 响应快照）
  → 可选配额
  → 业务方法
  → OpenApiAuditEvent
```

`enabled=false` 时整条防线不装配。打开后是 fail-closed：Redis 底座必须在场，路径不能写成 `/**`。

## 完整依赖清单

```xml
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-web</artifactId>
</dependency>
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-protection</artifactId>
</dependency>
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-open</artifactId>
</dependency>
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-cache</artifactId>
</dependency>
```

`open` 设计依赖 `web` + `protection`。开启后若没有 Redis 底座，启动失败，原因码 `OPEN_REDIS_REQUIRED`。有登录白名单需求时再引 `auth`：`@OpenApi` 会把匹配到的路径贡献给 auth 白名单，免登录不等于免验签。

## 关键配置

```yaml
scorpio:
  open:
    enabled: true
    paths:
      - /open/v1/**
    idempotency:
      snapshot-ttl: 24h
      lock-wait: 3s
    policy:
      refresh-interval: 30s
  protection:
    sign:
      paths:
        - /open/v1/**
      window: 5m
      apps:
        partner-demo:
          secret-key: ${OPEN_APP_SECRET}
          tenant-id: 1001
          service-user-id: 90001
          rate-limit-qps: 50
```

禁止 `paths: /**`。`sign.paths` 与 open 路径对齐。凭据也可以不写在 yml 里，改为 `SignAppProvider` Bean（签名路径非空时该 SPI 为 **S-Fail**）。动态上下线用 `OpenApiPolicyStore`，缺席时 **S-Degrade** 为纯静态（注解 + 配置路径）。

幂等参数只在 open 自己的配置里。签名窗口、应用密钥不要在 `scorpio.open` 下再写一份。

## 关键 Java

```java
@OpenApi
@PostMapping("/open/v1/orders")
public OrderAck create(@RequestBody OrderCommand command) {
    return orders.create(command);
}
```

`@OpenApi` 缺省：`sign=true`、`rateLimit=true`、`audit=true`、`idempotent=false`。

- `sign=false` 是匿名公开：忽略 `X-App-Id`，不写租户与执行身份。请同时写 `rateLimit=false`。幂等不能和免签同时打开。
- `idempotent=true` 要求已验签的 appId，以及请求头 `Idempotency-Key`（8～128 位，字母数字及 `._:-`）。
- 运行时覆盖优先级：动态策略 > 注解 > 配置路径。

幂等回放窗口是 `scorpio.open.idempotency.snapshot-ttl`（缺省 24h）。同键第二请求在 `lock-wait`（缺省 3s）内等不到锁，返回冲突（`OPEN_IDEMPOTENCY_CONFLICT`）。同键不同 body 拒绝（`OPEN_IDEMPOTENCY_PAYLOAD_MISMATCH`）。

## 验收步骤

1. `enabled=false` 时 `/open/v1/**` 不走验签。
2. 打开后，缺签名头得到 401，业务方法未执行。
3. 用 `partner-demo` 的密钥签过的请求进入业务，审计事件带 OPENAPI 身份与 `service-user-id`。
4. 时钟偏差超过 `sign.window`（缺省 300s）被拒绝。
5. `idempotent=true` 时，相同 `Idempotency-Key` 与相同 body 回放首次响应；改 body 后被拒绝。
6. 把 `paths` 改成 `/**` 不能通过启动或安全校验。

## 失败排查

| 现象 | 先看 |
|---|---|
| `OPEN_REDIS_REQUIRED` | 未引入 cache / Redis，或 open 不该打开 |
| 启动失败，签名应用为空 | `sign.paths` 非空但 `apps` 与 `SignAppProvider` 都没有 |
| 验签过了仍被登录拦截 | auth 已引入，但该路径没有被 `@OpenApi` 贡献进白名单，也不在 `exclude-urls` |
| 幂等 409 | 同键请求还在执行，超过 `lock-wait` |
| 动态策略不生效 | `OpenApiPolicyStore.markChanged` 未转发刷新，最坏要等 `policy.refresh-interval`（缺省 30s；非正数关闭校准） |
| body 被拒 | 开放请求体上限 1MB，原因码 `OPEN_BODY_TOO_LARGE` |

## 模块深潜

- [open](/modules/open)
- [protection](/modules/protection)
- [cache](/modules/cache)
- [policy](/modules/policy)：路径五维开关，和开放动态策略不是同一张表

内部写接口防重不要用本配方的 `Idempotency-Key`，用 [幂等写接口](/recipes/idempotent-api)。
