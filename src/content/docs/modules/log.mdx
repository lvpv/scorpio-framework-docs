---
title: log
description: scorpio-framework-log 模块深潜
---

采集操作、登录和安全日志，脱敏后按同步、异步或可靠三种方式投递。框架只定义写入口；落库表在业务的 `LogStore`。没有 Store 时用 `Slf4jLogStore` 打结构化日志并 WARN，启动不失败。领域地图见 [消息与任务](/domains/async)。

## 何时引入 / 何时不要

**引入：** 管理操作要留痕，登录成功失败要审计，权限变更要可靠投递。

**不要引入：** 只需要 logback 文件日志。本模块是审计事件，不是替代应用日志框架。`enabled=false` 时装配条件短路，编程式写入会得到 `LOG_NOT_ENABLED`。

操作日志只记录标了 `@OperationLog` 的方法。未标注的接口不产生操作日志。

## 场景

- 普通改单：`@OperationLog(module="order", type=UPDATE)`，投递跟随 `operation.default-delivery`（默认 `ASYNC`）。请求体和响应默认不记。
- 高风险审批：`delivery=SYNC`，与业务同一线程直写。失败可阻断业务，对应 `LOG_DELIVERY_FAILED`。
- 登录与安全：配置默认 `RELIABLE`。mq 的可靠档在场时走 Outbox；mq 不在或 `profile=local` 时降到 `ASYNC` 并 WARN，主流程继续。
- 验证码、健康检查：已在 `operation.exclude-paths`，默认 `/auth/captcha` 与 `/actuator`。
- 登出也要记：`login.record-logout=true`。默认关。
- 字段掩码：参数对象上 `@LogMask(MaskType.PHONE)`。字段名黑名单（口令、密钥一类）在 `mask.enabled=false` 时仍然生效，关掉的只是注解层。
- 落库：实现 `LogStore` 的四方法。业务 Bean 优先于 `Slf4jLogStore`。

`policy.defaults.log` 尚未接线。开不开操作日志以注解和本配置为准。

## 最小可运行

```xml
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-log</artifactId>
</dependency>
```

```yaml
scorpio:
  log:
    enabled: true
    operation:
      enabled: true
      default-delivery: ASYNC
      exclude-paths:
        - /auth/captcha
        - /actuator
    login:
      enabled: true
      record-logout: false
      delivery: RELIABLE
    security:
      enabled: true
      delivery: RELIABLE
    async:
      queue-capacity: 10000
      batch-size: 200
      flush-interval: 1s
    mask:
      enabled: true
      max-text-length: 2000
```

零配置即可启动：三段日志开着，操作走异步，登录和安全声明可靠，没有 mq 时自动降到异步。

## 配置面

前缀 `scorpio.log`。`enabled` 与自动配置上的条件是同一键，缺省 `true`。

| 键 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `enabled` | boolean | `true` | 总开关 |
| `operation.enabled` | boolean | `true` | 操作日志 |
| `operation.default-delivery` | string | `ASYNC` | 注解 `delivery=DEFAULT` 时使用。`SYNC` / `ASYNC` / `RELIABLE` |
| `operation.exclude-paths` | list | `/auth/captcha`、`/actuator` | 这些路径不产生操作日志 |
| `login.enabled` | boolean | `true` | 登录日志 |
| `login.record-logout` | boolean | `false` | 是否记登出 |
| `login.delivery` | string | `RELIABLE` | 登录段投递 |
| `security.enabled` | boolean | `true` | 安全日志 |
| `security.delivery` | string | `RELIABLE` | 安全段投递 |
| `async.queue-capacity` | int | `10000` | 有界队列。满了降级同步直写，不丢 |
| `async.batch-size` | int | `200` | 批量条数 |
| `async.flush-interval` | duration | `1s` | 批量间隔 |
| `mask.enabled` | boolean | `true` | `false` 只关 `@LogMask`。字段名黑名单仍在 |
| `mask.max-text-length` | int | `2000` | 超长截断并做标记 |

## 主路径用法

```java
@OperationLog(
        module = "order",
        type = OperationType.UPDATE,
        desc = "审批通过订单",
        recordRequest = true,
        recordDiff = true,
        delivery = LogDeliveryMode.DEFAULT,
        risk = RiskLevel.HIGH)
public void approve(ApproveCommand cmd) {
    // 业务
}
```

`recordRequest`、`recordResponse`、`recordDiff` 默认都是 `false`。打开后记脱敏并截断的快照。Header 黑名单注解绕不过。差异只记录调用方放进审计上下文的 before/after。

掩码：

```java
public class ApproveCommand {
    @LogMask(MaskType.PHONE)
    private String mobile;
}
```

登录事件由 `AuthEventListener` 接 [auth](/modules/auth) 的登录成功、失败、登出、踢人。安全事件走 `LogService` 编程写入。三类条目最终都进 `LogStore`：

```java
@Component
public class JdbcLogStore implements LogStore {
    @Override
    public void saveOperation(OperationLogEntry entry) { /* 单条 */ }
    @Override
    public void saveBatch(List<OperationLogEntry> entries) { /* ASYNC 批量 */ }
    @Override
    public void saveLogin(LoginLogEntry entry) { /* 登录 */ }
    @Override
    public void saveSecurity(SecurityLogEntry entry) { /* 安全 */ }
}
```

三张表按 append-only 使用：实现里不要做更新覆盖。表结构归业务。

可靠投递在 mq 提供 `EventBus` 时，`ReliableDelivery` 调用 `publishReliable`。事件类随 log 模块登记。投递失败记 ERROR，不把登录请求打成 500。`SYNC` 才具备阻断语义。

留存天数若要按类型区分，实现 `RetentionPolicy`。缺席时由业务任务自己删，框架不建清理表。

## SPI 与扩展

<StrategyLegend />

<SpiCard name="LogStore" strategy="S-Degrade" when="缺席时 Slf4jLogStore 打日志并 WARN，不落库、不阻止启动。业务 Bean 存在则取代它。" />
<SpiCard name="RetentionPolicy" strategy="S-Degrade" when="可选。没有实现时框架不按策略删历史。清理任务放在业务或 job。" />
<SpiCard name="LogRequestSupport" strategy="S-Default" when="Servlet 环境使用 ServletLogRequestSupport 取 IP、URI、头。非 Servlet 可替换。" />

`LOG_STORE_UNAVAILABLE` 出现在编程路径明确要求 Store、而运行期实现不可用时。默认装配会先放上 Slf4j 实现，正常启动看不到这个码。

## 与其它模块的配合

- [auth](/modules/auth) 发布登录、登出、踢人、顶人事件。本模块监听后写登录日志。`record-logout=false` 时登出事件不落登录表。
- [mq](/modules/mq)：`RELIABLE` 需要 `profile=reliable` 和 `OutboxStore`。mq 缺席或仍是 `local` 时，路由器把可靠档降成 `ASYNC`。要登录日志抗进程崩溃，按 [可靠事件](/recipes/reliable-events) 打开可靠档。
- [crypto](/modules/crypto) 的脱敏类型与 `@LogMask` 对齐。黑名单字段不依赖 crypto 也截断。
- [policy](/modules/policy) 的 `log` 维度当前不决定本注解是否生效。
- 队列满时异步通道改同步调用 `LogStore`，Store 变慢会拖住请求线程。容量和 `flush-interval` 按写入量一起看。

## 常见失败

| 现象 | 处理 |
|---|---|
| 接口没有操作日志 | 方法没有 `@OperationLog`，或路径在 `exclude-paths` |
| 日志只有 logback、没有表 | 没有业务 `LogStore`，当前是 `Slf4jLogStore`。补 JDBC 实现 |
| 请求体是空的 | `recordRequest` 默认 false。显式打开 |
| 口令出现在日志里 | 黑名单未覆盖该字段名，且没标 `@LogMask`。补注解；不要关黑名单预期 |
| `mask.enabled=false` 后手机号仍是掩码 | 字段名命中黑名单。黑名单不可关 |
| 文本被截断 | 超过 `max-text-length`（默认 2000） |
| 登录日志在重启后丢了 | 实际走了 `ASYNC`。打开 mq 可靠档，并确认 `login.delivery=RELIABLE` |
| 审批接口 500 | `delivery=SYNC` 且 Store 抛错，触发 `LOG_DELIVERY_FAILED`。先修存储，或改回 `ASYNC` |
| 高峰期接口变慢 | 队列满，降级成同步写。加大 `queue-capacity`，或加快 `batch-size` |
| 调用 `LogService` 失败 | `LOG_NOT_ENABLED`：`scorpio.log.enabled=false` |

## 对照示例

身份中心实现 `LogStore` 写三张审计表。示例进程若只想看结构化日志，可以不提供 Store，接受 WARN 和 Slf4j 输出。
