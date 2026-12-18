---
title: policy
description: scorpio-framework-policy 模块深潜
---

按路径覆盖五维开关：鉴权、租户、限流、加密、日志。库里只存覆盖行；没有行就用 `defaults`。`ENCRYPT` 和 `LOG` 已占位，当前没有消费方接线。领域地图见 [防护与策略](/domains/guard)。

## 何时引入 / 何时不要

**引入：** 同一进程里，管理端要登录、开放接口要匿名、个别路径要关租户行、接口级 QPS 要运营可改。

**不要引入：** 所有路径都用代码注解，且不需要运行期改策略。缺 `PolicyStore` 时模块仍能启动，行为等于零覆盖、全走默认值。

## 场景

- 内部管理：保持 `defaults.auth=true`、`defaults.tenant=true`。只为 `/actuator/**` 写一行 `auth=DISABLE`（禁止用 `/**` 或 `/*` 关认证）。
- 开放平台进程：`defaults.auth=false`，再为 `/admin/**` 写 `auth=ENABLE`。
- 健康检查免租户：一行 `path=/health`、`tenant=DISABLE`，其余继承。
- 接口限流运营：`rateLimit=ENABLE`，并填 `rateLimitQps`、`rateLimitBurst`。[protection](/modules/protection) 以表值优先于注解。
- 改完策略：业务在写入后调用 `PolicySnapshot.refresh(description)`。没人调用时，最多等 `refresh-interval`（默认 30 秒）校准。多实例在 Redisson 在场时还会广播。

## 最小可运行

```xml
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-policy</artifactId>
</dependency>
```

```yaml
scorpio:
  policy:
    enabled: true
    refresh-interval: 30s
    defaults:
      auth: true
      tenant: true
      rate-limit: false
      encrypt: false
      log: false
```

`refresh-interval` 小于等于 0 时关闭定时校准，只靠显式 `refresh`。

## 配置面

前缀 `scorpio.policy`。默认层是布尔，没有 `INHERIT`。`INHERIT` 只出现在覆盖行上，回落目标就是这里的布尔值。

| 键 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `enabled` | boolean | `true` | 总开关 |
| `refresh-interval` | duration | `30s` | 快照定时重载。非正数关闭 |
| `defaults.auth` | boolean | `true` | [auth](/modules/auth) 是否默认要登录 |
| `defaults.tenant` | boolean | `true` | [tenant](/modules/tenant) 是否默认隔离 |
| `defaults.rate-limit` | boolean | `false` | 接口级限流默认关，注解限流仍可用 |
| `defaults.encrypt` | boolean | `false` | 占位，crypto 尚未消费 |
| `defaults.log` | boolean | `false` | 占位，log 尚未消费 |

覆盖行 `PolicyOverride` 的字段：

| 字段 | 含义 |
|---|---|
| `path` | Ant，例如 `/open/api/**` |
| `method` | `ALL` 或大写方法名；空当 `ALL` |
| `auth` / `tenant` / `rateLimit` / `encrypt` / `log` | `INHERIT(0)` / `ENABLE(1)` / `DISABLE(2)`。空编码当成 `INHERIT` |
| `rateLimitQps` / `rateLimitBurst` | 仅 `rateLimit=ENABLE` 时由 protection 读取 |

`path` 为 `/**` 或 `/*` 且 `auth=DISABLE` 会被拒绝，避免整站免登录。

## 主路径用法

Filter 每个请求解析一次。匹配由框架做，Store 只返回全量覆盖行。

```java
@Component
public class DbPolicyStore implements PolicyStore {

    @Override
    public List<PolicyOverride> listOverrides() {
        return rows.stream()
                .map(row -> PolicyOverride.of(
                        row.path(), row.method(),
                        row.auth(), row.tenant(), row.rateLimit(),
                        row.encrypt(), row.log(),
                        row.qps(), row.burst()))
                .toList();
    }

    @Override
    public void markChanged() {
        snapshot.refresh("policy-admin");
    }
}
```

匿名放行一行：

```java
new PolicyOverride(
        "/public/pricing",
        "GET",
        PolicyState.DISABLE,
        PolicyState.INHERIT,
        PolicyState.INHERIT,
        PolicyState.INHERIT,
        PolicyState.INHERIT,
        null,
        null);
```

`auth=DISABLE` 时，[auth](/modules/auth) 按该路径匿名放行。`tenant=DISABLE` 时租户拦截跳过。限流打开且填了 QPS，protection 用表值建桶。

快照在本进程内存。`refresh` 重载 Store 并通知 `PolicyRefreshBroadcaster`。没有 Redisson 时广播实现缺席，其它实例靠定时校准跟上。

## SPI 与扩展

<StrategyLegend />

<SpiCard name="PolicyStore" strategy="S-Degrade" when="缺席等于零覆盖，全部走 defaults。实现方返回全部行，框架做 Ant 匹配。变更后调用 refresh，否则只靠定时校准。" />
<SpiCard name="PolicyRefreshBroadcaster" strategy="S-Default" when="Redisson 在场时用 RTopic。缺席时本进程 refresh 仍生效，其它实例等待 refresh-interval。" />

Store 不要自己做路径匹配，把行交给快照。`markChanged` 默认空操作；不转发到 `refresh` 时，变更会迟到一个校准周期。

## 与其它模块的配合

- [auth](/modules/auth) 读解析后的 `needAuth`。全局 `global-check` 仍在，策略把路径标成匿名后，拦截器放行。
- [tenant](/modules/tenant) 经 `PolicyTenantDecider` 看 `needTenant`。关掉的路径不再要求租户上下文。
- [protection](/modules/protection) 在 `rateLimit=ENABLE` 时用行上的 QPS/Burst，注解额度退居其次。
- [cache](/modules/cache) 提供 Redisson。没有 Redis 时策略仍可用，只是缺少即时广播。
- `encrypt`、`log` 两维保持默认即可。字段加密看 [crypto](/modules/crypto) 注解，操作日志看 [log](/modules/log) 的 `@OperationLog`。

## 常见失败

| 现象 | 处理 |
|---|---|
| 改了库，请求仍走旧策略 | 写入端没有 `refresh`。调用 `PolicySnapshot.refresh`，或把 `refresh-interval` 调小 |
| 只有一台机器更新 | 广播需要 Redisson。其它实例最多等一个校准周期 |
| 整站突然要登录或突然匿名 | `defaults.auth` 与预期相反，且没有覆盖行 | 改默认值，或补精确路径行 |
| 想用 `/**` 关登录被拒绝 | 安全红线。改成具体前缀，例如 `/public/**` |
| 某字段写成 null 后维度乱跳 | 构造器把 null 收成 `INHERIT`。要关闭必须显式 `DISABLE` |
| 限流没按表走 | `rateLimit` 仍是 `INHERIT`，而默认 `rate-limit=false`。行上设 `ENABLE` 并填 QPS |
| 关了租户仍写入 `tenant_id` | `tenant=DISABLE` 只跳过拦截。业务代码若自己写上下文，策略不会擦掉 |
| `refresh-interval: 0s` 后永不更新 | 定时校准已关。每次变更都要显式 `refresh` |

## 对照示例

身份中心的策略表映射到 `PolicyOverride.of`。开放接口与管理接口分路径，避免一行通配盖掉认证。
