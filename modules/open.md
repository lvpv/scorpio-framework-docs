---
title: open
description: 开放 API 防线。缺省关闭，打开后 fail-closed。
---

## 何时引入 / 何时不要

**引入：** 一批接口给外部系统机器调用，要验签、配额、可选幂等和审计，身份是 OPENAPI 而不是浏览器会话。

**不要引入：** 只有自己的登录用户。用 [auth](/modules/auth)。内部防双击用 [protection](/modules/protection) 的 `@Idempotent`，不要借开放幂等头。

`enabled` 缺省 **false**。true 时启动检查 Redis 底座，缺失即 `OPEN_REDIS_REQUIRED`。

## 最小可运行

```xml
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-open</artifactId>
</dependency>
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-protection</artifactId>
</dependency>
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-cache</artifactId>
</dependency>
```

```yaml
scorpio:
  open:
    enabled: true
    paths:
      - /open/v1/**
  protection:
    sign:
      paths:
        - /open/v1/**
      apps:
        demo:
          secret-key: ${OPEN_APP_SECRET}
          tenant-id: 1
          service-user-id: 1
```

禁止 `paths: /**`。验签细节与应用密钥只写在 `scorpio.protection.sign`，open 不复读窗口和密钥。

## 配置面

前缀 `scorpio.open`。

| 键 | 缺省 | 说明 |
|---|---|---|
| `enabled` | `false` | 关闭则不装配 Filter。打开后全防线 fail-closed |
| `paths` | `[]` | 配置辅通道：存量接口零侵入纳入开放。全局默认行为 |
| `idempotency.snapshot-ttl` | `24h` | 成功响应快照的重试回放窗口 |
| `idempotency.lock-wait` | `3s` | 同键并发第二请求的等待。超时冲突 |
| `policy.refresh-interval` | `30s` | 动态策略校准。非正数关闭定时校准 |

幂等键格式、body 上限不在配置里：`Idempotency-Key` 必须是 8～128 位字母数字及 `._:-`；body 上限 1MB（`OPEN_BODY_TOO_LARGE`）。

## 主路径用法

两条纳入方式：

1. 方法或类上的 `@OpenApi`。方法级整颗胜出。
2. `scorpio.open.paths` 的 Ant 风格列表。

优先级：`OpenApiPolicyStore` 动态行 > 注解 > 配置路径。

`@OpenApi` 缺省 `sign=true`、`idempotent=false`、`rateLimit=true`、`audit=true`。

- 验签失败或然头：401。成功后写入 `ActorType.OPENAPI`、凭据上的租户与 `serviceUserId`，请求结束成对清除。签名材料里的 uri 含规范化 query。
- `sign=false`：匿名公开。忽略 `X-App-Id`，不写租户与执行身份。请同时 `rateLimit=false`。幂等不能与免签同时打开。
- `idempotent=true`：要已验签的 appId 加 `Idempotency-Key`。同键同 body 回放快照；同键不同 body 是 `OPEN_IDEMPOTENCY_PAYLOAD_MISMATCH`；执行中第二请求超过 `lock-wait` 是 `OPEN_IDEMPOTENCY_CONFLICT`。
- 审计：进入开放链即开槽，拒绝也记元数据，事件类型 `OpenApiAuditEvent`。

有 auth 时，扫描到的 `@OpenApi` 路径贡献给登录白名单（含路径变量）。无 auth 时跳过贡献，验签仍执行。免登录不是免防线。

open 复用 protection 的验签结果，避免 nonce 被占两次。

## SPI 与扩展

<StrategyLegend />

<SpiCard name="OpenApiPolicyStore" strategy="S-Degrade" when="无 Bean 时只有注解和 paths。listOverrides 返回全量行，非法行启动即 OPEN_POLICY_INVALID。" />
<SpiCard name="OpenWhitelistPublisher" strategy="S-Degrade" when="需要把放行路径推给外部网关时再实现。" />
<SpiCard name="SignAppProvider" strategy="S-Fail" when="属于 protection。sign.paths 非空且 yml apps 为空时必须有 Bean。" />

`markChanged` 缺省是空操作。不转发 `OpenPolicySnapshot.refresh()` 时，变更最多延迟一个 `policy.refresh-interval`。

## 与其它模块的配合

- 依赖 [web](/modules/web) 的过滤器链与 [protection](/modules/protection) 的签名、配额。
- Redis 来自 [cache](/modules/cache)。没有它不能打开本模块。
- [policy](/modules/policy) 的五维默认值不代替开放动态策略。两套快照不要写成同一个 Store。
- 可靠审计落库需要 [mq](/modules/mq) 或业务监听 `OpenApiAuditEvent`。模块本身不建审计表。

## 常见失败

- **`OPEN_REDIS_REQUIRED`**：`enabled=true` 但没有 Redis 底座。
- **路径过宽被拒**：`/**` 或等价的全站匹配。
- **验签过了仍 401 登录**：auth 全局检查开着，路径没有进 `@OpenApi` 白名单，也不在 `exclude-urls`。
- **`OPEN_IDEMPOTENCY_KEY_INVALID`**：头缺失或字符集不对。
- **动态策略不生效**：没调用 `markChanged`，且校准间隔被设成 0。
- **免签接口被限流**：`rateLimit` 仍是缺省 true。匿名公开要显式 false。

完整接线见 [开放 API](/recipes/open-api)。
