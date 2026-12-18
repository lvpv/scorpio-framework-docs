---
title: protection
description: scorpio-framework-protection 模块深潜
---

幂等、互斥锁、限流、签名和熔断。策略写在注解上，配置面只管窗口、签名域和熔断阈值。领域地图见 [防护与策略](/domains/guard)。

## 何时引入 / 何时不要

**引入：** 提交要防双击、结果要回放、同一业务键要串行、开放接口要 HMAC、外部调用要熔断。

**不要引入：** 只做登录鉴权。登录和权限在 [auth](/modules/auth)。本模块的签名是调用方凭据，和用户会话分开。

限流在 Redis 故障时拒绝（503），因为会话、缓存、幂等都在同一套 Redis 上。锁在 Redis 缺席时退到 JVM `ReentrantLock`，单实例互斥仍然成立。

## 场景

- 下单防双击：`@Idempotent(strategy=STRICT, window="5s")`，窗口内第二次 429。
- 支付回放：默认 `RETURN_CACHE`，重复请求返回第一次成功结果。失败不缓存，重试是新请求。
- 表单令牌：`TOKEN_REQUIRED`。业务先调 `IdempotentTokenService.generate()`，提交头 `X-Idempotent-Token`，原子消费后再走回放。
- 库存扣减：`@Lock(key="#skuId", waitTime="3s")`，抢不到锁 409。持有超过 30 秒打 WARN，锁本身按 watchdog 续期。
- 按用户限流：`@RateLimit(permits=20, window="1m", key="#userId")`。空 key 表示该方法全体共享额度。
- 开放回调验签：类上 `@Signature`，或把路径放进 `scorpio.protection.sign.paths`。
- 外部 HTTP：`CircuitBreakerManager.tryAcquire` / `recordSuccess` / `recordFailure`，连续失败到阈值后整集群一起打开。

同一方法可以同时有 `@Idempotent` 和 `@Lock`。幂等锁防重复执行，业务锁做互斥，键空间分开。

## 最小可运行

```xml
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-protection</artifactId>
</dependency>
```

```yaml
scorpio:
  protection:
    enabled: true
    idempotent:
      lock-wait-time: 3s
      token:
        expire: 300s
        consumed-retention: 60s
    sign:
      paths: []
      exclude-paths: []
      window: 300s
    circuit-breaker:
      failure-threshold: 5
      open-duration: 30s
```

签名默认关闭。`paths` 为空时路径域不验签。令牌没有内置 HTTP 路径，由业务接口调用 `generate()` 后交给前端。

## 配置面

前缀 `scorpio.protection`。

| 键 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `enabled` | boolean | `true` | `false` 时装配不生效 |
| `idempotent.lock-wait-time` | duration | `3s` | `RETURN_CACHE` 抢锁等待，超时后退避再拒 |
| `idempotent.token.expire` | duration | `300s` | 未消费令牌 TTL |
| `idempotent.token.consumed-retention` | duration | `60s` | 已消费标记保留，避免双击被当成过期 |
| `sign.paths` | list | 空 | Ant 路径，非空才启用路径域验签 |
| `sign.exclude-paths` | list | 空 | 域内豁免 |
| `sign.window` | duration | `300s` | `abs(now-timestamp)` 上限 |
| `sign.apps.*.secret-key` | string | 无 | 当前 HMAC 密钥，`*` 为 appId |
| `sign.apps.*.previous-key` | string | 空 | 轮换重叠窗 |
| `sign.apps.*.tenant-id` | long | 空 | 验签成功后写入租户（已有租户不覆盖） |
| `sign.apps.*.service-user-id` | long | 空 | 审计主体 |
| `sign.apps.*.rate-limit-qps` | int | 空 | 空=不限，`0`=显式熔断 |
| `circuit-breaker.failure-threshold` | int | `5` | 连续失败打开 |
| `circuit-breaker.open-duration` | duration | `30s` | 打开后冷却，再半开探测 |

注解参数会覆盖方法级行为，不从 yml 读：

| 注解 | 关键属性 | 默认 |
|---|---|---|
| `@Idempotent` | `strategy` | `RETURN_CACHE` |
| | `scope` | `TENANT_USER` |
| | `window` | `5s`（STRICT） |
| | `cacheExpire` | `1h`（回放） |
| | `deleteKeyAfterSuccess` | `false` |
| `@Lock` | `waitTime` | `3s` |
| `@RateLimit` | `permits` / `window` | `100` / `1m` |
| `@Signature` | 无属性 | 标上即受签 |

key 的 SpEL 可使用 `#ip`、`#userId`、`#tenantId`。空 key 时材料是方法签名加规范化参数 JSON。

## 主路径用法

```java
@Idempotent(key = "#cmd.orderNo", strategy = IdempotentStrategy.STRICT, window = "10s", scope = ProtectionScope.TENANT_USER)
@Lock(key = "#cmd.skuId", waitTime = "2s")
@RateLimit(permits = 30, window = "1m", key = "#userId")
public OrderView submit(SubmitCommand cmd) {
    return orderService.submit(cmd);
}
```

令牌：

```java
String token = idempotentTokenService.generate();
```

客户端在提交请求带 `X-Idempotent-Token`。消费失败返回 400。消费成功后的重复请求按 `RETURN_CACHE` 回放。

签名串六段，用换行连接：`appId`、`timestamp`、`nonce`、HTTP 方法、URI、`sha256(body)`。算法 HMAC-SHA256，常数时间比较。请求头：`X-App-Id`、`X-Timestamp`、`X-Nonce`、`X-Signature`。

```yaml
scorpio:
  protection:
    sign:
      paths:
        - /open/callback/**
      exclude-paths:
        - /open/callback/health
      apps:
        partner-a:
          secret-key: ${PARTNER_A_SECRET}
          previous-key: ${PARTNER_A_SECRET_PREV}
          tenant-id: 1001
          service-user-id: 90001
          rate-limit-qps: 50
```

请求上已有 `scorpio.protection.signature.verified` 时，拦截器跳过，避免和 [open](/modules/open) 重复消耗 nonce。`SignatureService.verify` 本身不写 `TenantContext`，拦截器才会注入凭据上的租户。

熔断状态在 Redis，外部系统故障时各实例一起打开：

```java
if (!circuitBreakerManager.tryAcquire("pay-gateway")) {
    throw new IllegalStateException("pay-gateway open");
}
try {
    client.pay(req);
    circuitBreakerManager.recordSuccess("pay-gateway");
} catch (RuntimeException ex) {
    circuitBreakerManager.recordFailure("pay-gateway");
    throw ex;
}
```

身份缺失时幂等穿透：不防护，也不降级成跨租户共享。自调用 `this.submit()` 注解不生效。

## SPI 与扩展

<StrategyLegend />

<SpiCard name="SignAppProvider" strategy="S-Default" when="默认 ConfigSignAppProvider 读 sign.apps。要查库时替换该 Bean。未知 appId 返回 null，验签层 401。" />
<SpiCard name="IdempotentStrategyHandler" strategy="S-Default" when="STRICT、RETURN_CACHE、TOKEN_REQUIRED 已内置。替换同策略 Bean 会改变消费语义，一般保持框架实现。" />
<SpiCard name="LockManager" strategy="S-Default" when="有 Redisson 用分布式锁；没有则 JVM 锁。单实例互斥完整，多实例必须有 Redis。" />
<SpiCard name="PolicyRateLimitSource" strategy="S-Degrade" when="policy 在场时接口级 QPS 以表值为先。policy 未引入时只用注解额度。" />

`paths` 非空但 `apps` 为空时，启动打 WARN，请求期 401。这是运行期拒绝，启动不会因为空凭据直接失败。自定义 `SignAppProvider` 应自缓存，轮换时自己失效。

## 与其它模块的配合

- 幂等标记、令牌和限流桶在 [cache](/modules/cache) 的 Redisson 上。KV 直通缺席时令牌和限流无法工作。
- [policy](/modules/policy) 的 `rateLimit` 维度打开后，表上的 QPS/Burst 优先于注解。默认 `defaults.rate-limit=false`，注解照常生效。
- [auth](/modules/auth) 不验这四枚签名头。开放面同时要用户登录时，两套过滤都要放行路径。
- [tenant](/modules/tenant)：签名成功且当前没有租户时，拦截器写入凭据 `tenantId`。
- 和 cache 的 SingleFlight 分开：那边是回填去重，这边是防重复执行，等待短、冲突即拒。

## 常见失败

| 现象 | 处理 |
|---|---|
| 重复提交仍执行两次 | 方法被同类自调用；或 `scope` 缺用户导致穿透。改为代理调用，并保证登录上下文 |
| 第二次得到 429「请勿重复提交」 | STRICT 窗口未过。拉长 `window`，或改 `RETURN_CACHE` |
| 令牌 400 | 过期、已消费，或头名不是 `X-Idempotent-Token`。消费态会再留 `consumed-retention` |
| 回放结果类型不对 | 回放按方法返回类型反序列化。返回值要能被 Jackson 还原 |
| 锁 409 | `waitTime` 内没抢到。缩短临界区；持有超 30 秒看 WARN |
| 限流 503 而不是 429 | Redis 不可用，fail-closed。先恢复 Redis |
| 改了 `permits` 桶还是旧的 | 桶 key 含注解参数，改参即换桶。空闲桶约 `window×4` 后过期 |
| 验签 401 | appId 未知、时钟超出 `window`、nonce 重放、body 哈希不一致，或 `previous-key` 已撤 |
| 签名路径全员 401 | `paths` 已开但 `apps` 为空。补凭据或提供 `SignAppProvider` |
| 多实例锁失效 | Redis 不在场，锁退回单机。补 Redisson |

## 对照示例

开放回调在身份示例里走路径域加 `apps`。管理端表单防重用 `TOKEN_REQUIRED`，令牌接口由业务 Controller 包装 `generate()`。
