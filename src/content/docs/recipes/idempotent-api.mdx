---
title: 幂等写接口
description: protection 三策略防重；开放面幂等走 open
---

# 配方：幂等写接口

登录用户或内部服务的写接口，用 `protection` 的 `@Idempotent`。这是「这个用户这次操作不要执行两次」。

开放 API 的 `Idempotency-Key` 是另一条链（验签 appId + HTTP 响应快照），见 [开放 API](/recipes/open-api)。不要在同一方法上叠两套。

## 目标架构

```text
调用方
  → auth（可选，提供 #userId / #tenantId）
  → @Idempotent 切面
       STRICT        短窗互斥，窗口内重复 429
       RETURN_CACHE  成功结果回放；失败不缓存
       TOKEN_REQUIRED 先取 Token，原子消费后再回放
  → 业务方法（仅首次或失败后的新请求）
  → cache / Redis 保存标记或结果
```

身份缺席时**穿透**：不防护，也不降级成全局共享键。多租户下缺省范围是 `TENANT_USER`，A 租户与 B 租户同参不是重复。

Redis 故障时限流是 fail-closed。幂等依赖同一底座，Redis 不可用时不要期望注解仍正确。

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
  <artifactId>scorpio-framework-cache</artifactId>
</dependency>
```

`protection` 传递 `core` 与 `cache`。需要登录身份段时再引 `auth`。

## 关键配置

幂等策略写在注解上。配置面只放实例参数：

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
```

`lock-wait-time` 是 `RETURN_CACHE` 抢锁等待，超时后探测再拒绝。Token 未消费 TTL 缺省 300s；消费后保留 60s，让双击的第二发得到明确拒绝，而不是「Token 过期」。

签名域保持关闭，除非这条接口同时是开放面。

## 关键 Java

结果回放（缺省策略）：

```java
@Idempotent(key = "#command.requestId", cacheExpire = "1h")
@PostMapping("/orders")
public OrderAck create(@RequestBody CreateOrder command) {
    return orders.create(command);
}
```

短窗防双击：

```java
@Idempotent(strategy = IdempotentStrategy.STRICT, window = "5s", message = "请勿重复提交")
@PostMapping("/orders/{id}/pay")
public void pay(@PathVariable Long id) {
    payments.pay(id);
}
```

Token 前置：业务接口调用 `IdempotentTokenService.generate()` 把 32 位 Token 交给前端，提交时再带上。框架不代挂 HTTP 路径。消费失败 400；消费成功后走回放。业务失败不把 Token 改回未消费，失败重提要重新取 Token。没有 `RedissonClient` 时 generate / consume 直接拒绝。

`key` 为空时，材料是方法签名加参数的规范化 JSON。预置变量 `#ip`、`#userId`、`#tenantId`。`scope` 缺省 `ProtectionScope.TENANT_USER`；批任务可改为 `TENANT` 或 `GLOBAL`。`deleteKeyAfterSuccess=true` 表示成功即删标记，适合一次性操作。

同类里 `this.pay()` 不走切面。必须经 Spring 代理调用。

## 验收步骤

1. `RETURN_CACHE`：相同 key 的第二次请求不进业务方法，响应与第一次成功结果一致。
2. 第一次业务抛错：第二次仍会执行。失败不回放。
3. `STRICT`：成功后 `window` 内再次调用被拒绝，文案为注解 `message`。
4. 两个租户使用相同业务键：各自执行一次。
5. 未登录且 scope 需要用户：请求穿透，不与其他匿名用户共用一把锁。确认这是否符合预期；公开写接口应改为显式 key，或先要求登录。
6. `scorpio.protection.enabled=false` 时注解不生效，写接口会执行多次。

## 失败排查

| 现象 | 先看 |
|---|---|
| 注解完全无效 | 自调用；或 `protection.enabled=false`；或方法不是 Spring Bean |
| 第二次仍执行成功逻辑 | 策略是 `RETURN_CACHE` 但第一次失败；或 key SpEL 每次不同 |
| 租户之间互相挡 | `scope=GLOBAL`，或 key 里没有租户且 scope 不是 `TENANT_USER` |
| 并发第二请求被拒 | `RETURN_CACHE` 在 `lock-wait-time` 内没等到第一次完成 |
| Token 双击一个 400 一个成功 | 消费态保留期内第二发应拒绝；若得到「过期」，检查 `consumed-retention` |
| 与 cache 单飞搅在一起 | 幂等锁是正确性（冲突即拒）；cache SingleFlight 是回填去重。不要共用一把实现 |

## 模块深潜

- [protection](/modules/protection)
- [cache](/modules/cache)
- [auth](/modules/auth)
- [open](/modules/open)：机器调用的幂等头
