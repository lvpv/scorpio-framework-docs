---
title: 缓存与发号
description: 多级缓存身份段与 CosId 桥
---

# 缓存与发号

涉及：[cache](/modules/cache)、[id](/modules/id)。

缓存的策略在注解里。配置面只有总开关和应用编码。物理 key 带应用段，避免多系统共用一个 Redis 时互撞。Redis 地址用 `spring.data.redis.*`，不要在 `scorpio.cache` 下再写 host。

发号门面在 id。`mybatis-bridge-enabled=true`（缺省）时，`@TableId(ASSIGN_ID)` 走 Scorpio，而不是 MyBatis-Plus 内建雪花。CosId 的机器号与号段用 `cosid.*`。

## 推荐坐标

| 形态 | 坐标 | 配置要点 |
|---|---|---|
| 本地缓存即可 | `cache` | `enabled=true`。无 Redis 时不要开启依赖 Redis 的 protection / open |
| 多应用共 Redis | `cache` | 显式 `application-code`，不要都空着落到 `scorpio` |
| 主键与业务单号 | `id` + `mybatis` | 桥接打开。动态号段上限 `dynamic-registry-max-size`（缺省 1000） |
| 翻译缓存 | `trans` + `cache` | 有 `CacheClient` 则翻译走受管缓存，TTL 仍是 `scorpio.trans.cache-ttl` |

无租户时缓存身份段保持「无租户」，不要写成租户 `1`。与 [多租户 SaaS](/recipes/multi-tenant) 一起用时尤其要核对。

## 反模式

- 在 `scorpio.cache` 里复制 Redis 主机、口令、哨兵。那些键不会被读取。
- 多个部署共用默认应用编码 `scorpio`，键空间叠在一起。
- 关闭 `id.enabled` 后仍调用发号门面。调用失败是 `ID_NOT_ENABLED`，不会静默改用本地递增。
- 关闭 mybatis 桥却以为 `ASSIGN_ID` 还是 CosId。关掉之后是 MyBatis-Plus 自己的生成器。
- 把幂等锁和 cache SingleFlight 合成一个工具。前者冲突即拒，后者等待回填。
