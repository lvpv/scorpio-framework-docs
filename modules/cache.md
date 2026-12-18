---
title: cache
description: scorpio-framework-cache 模块深潜
---

方法缓存、编程门面和跨实例失效。策略写在注解上，配置面只留总开关和应用编码。Redis 拓扑走 `spring.data.redis`，本模块用 Redisson 自适应单机、哨兵和集群。领域地图见 [缓存与发号](/domains/cache-id)。

## 何时引入 / 何时不要

**引入：** 字典、配置、权限快照这类读多写少的数据要跨请求复用；多应用共用一套 Redis，需要按应用名隔离物理键；下游模块（限流计数、nonce、路由）需要 String KV。

**不要引入：** 数据每次都必须打到数据库，或者缓存一致性窗口不能接受。本模块运行期读写失败是 fail-open 穿透，适合性能件，不适合「必须命中缓存才正确」的账本。

## 场景

- 租户字典：类上 `scope=TENANT`、`mode=REDIS`，方法 `@ScorpioCacheable`，改字典后 `@ScorpioCacheEvict`。
- 用户工作台：`TENANT_USER` 或 `TENANT_USER_ORG`。组织切换只换激活组织段，不把组织集合拼进 key。
- 全局枚举：`scope=GLOBAL`。身份段固定 `global`，不读租户。
- 热点接口：`mode=MULTI`，本地 Caffeine 挡读，Redis 做共享层，失效走 RTopic。`localTtl` 必须小于等于 `redisTtl`。
- 单测或单实例：`mode=LOCAL`。没有 Redis 也能跑。
- 后台任务：请求线程没有登录态时，用 `cacheClient.withIdentity(tenantId, userId)` 显式带身份，避免 TENANT 档因缺身份而穿透。
- 防护计数：`setIfAbsent` / `increment` 走 KV 直通。这条通道要求 Redisson 在场，受管 LOCAL 模式不提供它。

## 最小可运行

```xml
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-cache</artifactId>
</dependency>
```

```yaml
spring:
  application:
    name: my-app
  data:
    redis:
      host: 127.0.0.1
      port: 6379
scorpio:
  cache:
    enabled: true
    application-code: my-app
```

`application-code` 空着时，装配回填 `spring.application.name`；两者都空则用 `scorpio`。它是物理 key 的第二段，多应用共用 Redis 时靠它隔开。

## 配置面

前缀 `scorpio.cache`。键很少，因为 TTL、模式、身份档都在 `@ScorpioCacheConfig` 上，没有 yml 覆盖。总表见 [配置键总表](/reference/config)。

| 键 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `enabled` | boolean | `true` | `false` 时整段装配不生效 |
| `application-code` | string | 空，回填应用名，再缺省 `scorpio` | 物理 key 第二段 |

注解上的策略（类级 `@ScorpioCacheConfig`，标在实现类）：

| 属性 | 默认 | 含义 |
|---|---|---|
| `name` | 必填 | `[a-zA-Z0-9]` 开头，2～128 位，允许 `:._-` |
| `scope` | `TENANT` | `GLOBAL` / `TENANT` / `TENANT_USER` / `TENANT_USER_ORG` |
| `mode` | `REDIS` | `LOCAL` / `REDIS` / `MULTI` |
| `redisTtl` | `30m` | L2 条目 TTL，格式 `24h` / `30m` / `30s` |
| `localTtl` | `60s` | L1 TTL。`MULTI` 启动校验 `localTtl ≤ redisTtl` |
| `localMaxSize` | `1000` | Caffeine `maximumSize` |
| `cacheNull` | `false` | 是否写空值信封 |
| `nullTtl` | `30s` | 空值信封 TTL |

方法注解只额外覆盖 `scope`（`UNDEFINED` 表示跟随类声明）、key、condition、unless、sync。缓存名未在类上声明或 `CacheClient.register` 注册，启动或调用期抛 `CACHE_NAME_UNREGISTERED`。同名定义参数或值类型不一致，抛 `CACHE_DEFINITION_CONFLICT`。

## 主路径用法

读缓存：身份缺失时穿透执行、不回填。`sync=true`（默认）在 miss 时单飞，避免击穿。回填发生在事务 `afterCommit` 之后。

```java
@ScorpioCacheConfig(name = "dict", scope = CacheScope.TENANT, mode = CacheMode.REDIS, redisTtl = "30m")
@Service
public class DictQueryService {

    @ScorpioCacheable(key = "#type", unless = "#result == null")
    public List<DictItem> listByType(String type) {
        return dictMapper.selectByType(type);
    }

    @ScorpioCacheEvict(key = "#type")
    public void save(String type, DictItem item) {
        dictMapper.insert(item);
    }
}
```

写后更新用 `@ScorpioCachePut`：先跑业务，提交成功再写缓存。`cacheNull=false` 时 `put(null)` 不覆盖旧值；要删键用 `evict`。一次写影响多份缓存时，重复标 `@ScorpioCacheEvict`（可重复注解）。

编程门面与注解共用同一套定义、身份和存储。类型以注册定义为准。

```java
cacheClient.get("dict", type, new TypeReference<List<DictItem>>() {}, () -> dictMapper.selectByType(type));

cacheClient.forGlobal().get("enum", "status", Status.class, this::loadStatus);

String physical = cacheClient.keyOf("dict", type);
```

KV 直通只接受 String，给防护和实时模块用：

```java
boolean first = cacheClient.setIfAbsent("scorpio:nonce:" + nonce, "1", Duration.ofMinutes(5));
long count = cacheClient.increment("scorpio:window:" + userId, Duration.ofMinutes(1));
```

同类里 `this.listByType()` 不走切面。要命中注解，从 Spring 代理调用。

Redisson 不在场时：`LOCAL` 照常；`REDIS` 读恒 miss、写空操作；`MULTI` 退成纯 L1，没有广播。装配日志会写明「RedissonClient 缺席」。反序列化损坏的条目会被删掉并当 miss，连接失败则穿透并计入 `CacheStats.failures`，不会误删。

## SPI 与扩展

<StrategyLegend />

<SpiCard name="CacheStore" strategy="S-Default" when="框架按 mode 装配 Local / Redis / MultiLevel。业务一般不替换；Redisson 缺席时 REDIS 穿透、MULTI 退成 L1。" />
<SpiCard name="CacheIdentityProvider" strategy="S-Default" when="默认读 TenantContext / UserContext。消息消费可换实现从消息头取身份；返回 null 字段会穿透，异常应上抛，吞掉会变成永远穿透。" />

替换身份源时注册一个 `CacheIdentityProvider` Bean。`resolve()` 在 `GLOBAL` 档可以返回 `CacheIdentity.GLOBAL_IDENTITY`。

## 与其它模块的配合

- [protection](/modules/protection) 的 nonce、幂等标记和限流计数走本模块 KV。没有 Redisson 时这些通道明确拒绝，受管 LOCAL 缓存仍可用。
- [policy](/modules/policy) 的跨实例刷新在 Redisson 在场时走 `RedissonPolicyBroadcaster`；没有 Redis 时靠 `refresh-interval` 定时校准。
- [tenant](/modules/tenant)：`TENANT` 及以上档缺租户就穿透，不会把租户写成 `1`。单租户进程把 `multi-tenant=false` 后，上下文会落到平台租户，缓存身份段才会稳定。
- JSON 用框架 ObjectMapper。值类型演进不兼容时走损坏自愈，调用方重新 loader。

## 常见失败

| 现象 | 原因 | 处理 |
|---|---|---|
| 启动 `CACHE_DEFINITION_CONFLICT` | 同名缓存 TTL、模式、值类型不一致 | 合并成一份 `@ScorpioCacheConfig`，或改名 |
| 调用 `CACHE_NAME_UNREGISTERED` | 方法引用了未声明的 `cacheName` | 在实现类声明，或 `register(CacheDefinition)` |
| `CACHE_CONFIG_INVALID` | 缓存名或 TTL 格式不对 | 名用约定字符；TTL 用 `30m` 这种 DurationStyle |
| `MULTI` 起不来 | `localTtl` 大于 `redisTtl` | 把本地窗口收进 Redis TTL 之内 |
| 串租户 / 串用户 | `scope` 过宽，或后台线程没带身份 | 按数据归属选 `TENANT` / `TENANT_USER`；任务用 `withIdentity` |
| 改了库缓存还在 | 失效发生在提交前被回滚，或自调用没进切面 | 失效注解打在事务方法的代理入口；确认 `afterCommit` |
| 永远打到数据库 | 身份缺失穿透，或 Redis 不在场且 mode 是 `REDIS` | 看装配日志；补登录上下文或改 `LOCAL` |
| KV 抛 `IllegalStateException` | 直通需要 Redisson | 配 `spring.data.redis` 并引入 Redisson；受管缓存改走注解 |

排障时看 `cacheClient.stats(cacheName)` 的失败计数，以及 `keyOf` 给出的物理位置。

## 对照示例

身份中心的字典和会话侧缓存按上面的类级声明使用。编程注册只留给没有注解载体的模块内部通道。
