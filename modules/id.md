---
title: id
description: scorpio-framework-id 模块深潜
---

发号门面：雪花主键、批量主键、业务单号、周期单号。CosId 的引擎配置用官方 `cosid.*`，本模块只保留桥接和治理项。领域地图见 [缓存与发号](/domains/cache-id)。

## 何时引入 / 何时不要

**引入：** 主键要走统一雪花，或业务单号要按租户加前缀、按日按月归零。MyBatis `@TableId(type = IdType.ASSIGN_ID)` 在桥打开时由 `ScorpioIdentifierGenerator` 接管。

**不要引入：** 数据库自增即可，且没有单号格式。不要在这里再包一层 `cosid.*` 的镜像配置。

`enabled=false` 时门面调用抛 `ID_NOT_ENABLED`。桥开关单独用 `mybatis-bridge-enabled`。

## 场景

- 实体主键：插入时不赋值，`ASSIGN_ID` 调用 `nextId()`。CosId 的 `default` generator 可用时用它；不可用时降级进程内雪花，并打 WARN。多实例若都走进程内雪花，可能撞号，应配置 `cosid.*` 机器号。
- 一次预取：`nextBatch(count)`，内部仍是逐个雪花。
- 订单号：`nextFormatted(tenantId, "order", "SN-", 6)`，形如 `SN-` 加周期段加补零序号。租户隔离在 key 上，不会把缺省租户改写成 `1`。
- 日报编号：`nextPeriodic(..., Period.DAY, 6)`，周期按 `Asia/Shanghai`。月报、年报用 `MONTH`、`YEAR`。
- 动态业务键：`bizKey` 第一次使用时懒注册。注册表上限 `dynamic-registry-max-size`（默认 1000），超过抛 `IllegalStateException`。
- 关闭桥：`mybatis-bridge-enabled=false`，`ASSIGN_ID` 回到 MyBatis 内建雪花。此时不要再假设主键来自 `ScorpioIdService`。

动态号段需要 CosId JDBC store。没有 store 时 `nextFormatted` / `nextPeriodic` 抛 `ID_ENGINE_UNAVAILABLE`。`nextId` 仍可走进程内兜底。

## 最小可运行

```xml
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-id</artifactId>
</dependency>
```

```yaml
scorpio:
  id:
    enabled: true
    mybatis-bridge-enabled: true
    dynamic-registry-max-size: 1000
    default-sequence-length: 6
cosid:
  namespace: my-app
  machine:
    enabled: true
    machine-id: 1
```

`cosid.generators`、`cosid.stores`、`cosid.codec` 按 CosId 文档直接写。本模块不复制这些键。

## 配置面

前缀 `scorpio.id`。

| 键 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `enabled` | boolean | `true` | `false` 时 `nextId` 等抛 `ID_NOT_ENABLED` |
| `mybatis-bridge-enabled` | boolean | `true` | `true` 接管 `ASSIGN_ID`。`false` 用 MyBatis 内建雪花 |
| `dynamic-registry-max-size` | int | `1000` | `bizKey` 到号段生成器的缓存上限 |
| `default-sequence-length` | int | `6` | `nextFormatted` / `nextPeriodic` 未传正位数时的补零宽度 |

机器号、时钟回拨、号段步长都在 `cosid.*`。

## 主路径用法

```java
long id = scorpioIdService.nextId();
List<Long> ids = scorpioIdService.nextBatch(20);

String orderNo = scorpioIdService.nextFormatted(tenantId, "order", "SN-", 6);
String daily = scorpioIdService.nextPeriodic(
        tenantId, "report", "R", Period.DAY, 6);
```

`sequenceLength <= 0` 时用 `default-sequence-length`。`prefix` 空串表示不加前缀。`count <= 0` 的批量调用直接 `IllegalArgumentException`。

实体：

```java
@TableId(type = IdType.ASSIGN_ID)
private Long id;
```

桥打开且 CosId `default` generator 缺失时，插入仍能拿到进程内雪花，日志是「本次降级进程内雪花」。这是为了未配 CosId 的项目不会在插入时被桥打断。生产多实例要配机器号，避免兜底撞号。

号段耗尽时原因码 `ID_SEQUENCE_EXHAUSTED`。`bizKey` 配置缺失时 `ID_SEQUENCE_CONFIG_MISSING`。桥被关掉却仍依赖本生成器时 `ID_MYBATIS_BRIDGE_NOT_ENABLED`。

## SPI 与扩展

发号没有业务 Store SPI。引擎是 CosId，门面是 `ScorpioIdService`。

<StrategyLegend />

<SpiCard name="CosIdRuntime" strategy="S-Degrade" when="缺席或 default generator 不可达时，nextId 用进程内雪花并 WARN。多实例必须配置 cosid 机器号。" />
<SpiCard name="DynamicSegmentRegistry" strategy="S-Fail" when="nextFormatted 与 nextPeriodic 需要它。没有 JDBC store 时这两个方法抛 ID_ENGINE_UNAVAILABLE。nextId 不依赖它。" />

自定义号段步长、机器分配写在 `cosid.*`，不要再包一个 Scorpio 前缀。

## 与其它模块的配合

- [mybatis](/modules/mybatis) 的主键策略在桥打开时走本生成器。关闭桥后两套雪花不要混用在同一张表。
- [tenant](/modules/tenant）：单号方法的第一个参数就是租户。调用方传入当前上下文的租户号。缺省不会改写成平台租户。
- [mq](/modules/mq) 的 Outbox 主键可以由调用方用 `nextId()` 填好再 `insert`。Store 也允许主键为空时自己分配。
- [excel](/modules/excel) 任务号由任务服务生成，不强制走本模块。业务行主键仍建议 `ASSIGN_ID`。

## 常见失败

| 现象 | 原因码 | 处理 |
|---|---|---|
| 任何发号都失败 | `ID_NOT_ENABLED` | `scorpio.id.enabled=true` |
| 单号失败、主键仍成功 | `ID_ENGINE_UNAVAILABLE` | 配 `cosid.stores.*` 与 JDBC。主键兜底不覆盖单号 |
| 单号规则缺失 | `ID_SEQUENCE_CONFIG_MISSING` | 补该 `bizKey` 的号段配置 |
| 序号到顶 | `ID_SEQUENCE_EXHAUSTED` | 加大号段或缩短周期（改用 `nextPeriodic`） |
| 插入主键不是本模块的 | `ID_MYBATIS_BRIDGE_NOT_ENABLED` | 打开 `mybatis-bridge-enabled`，并确认类型是 `ASSIGN_ID` |
| 多实例主键冲突 | 都在用进程内雪花 | 配置 `cosid.machine`，让 `default` generator 可达 |
| 启动后业务键越来越多最终抛错 | 超过 `dynamic-registry-max-size` | 加大上限，或收敛 `bizKey`，避免把用户输入当键 |
| 单号没有按日归零 | 用了 `nextFormatted` | 周期归零用 `nextPeriodic` |

## 对照示例

身份示例的用户、租户主键使用 `ASSIGN_ID`。订单类单号在业务服务里调用 `nextFormatted`，把租户号从 `TenantContext` 传入。
