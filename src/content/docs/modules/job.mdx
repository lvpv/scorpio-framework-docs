---
title: job
description: scorpio-framework-job 模块深潜
---

Quartz 的薄壳。消费 Spring Boot 已有的 `Scheduler`，不另注册一套 `@Primary SchedulerFactoryBean`。分档 `memory`（默认）和 `jdbc`。领域地图见 [消息与任务](/domains/async)。

## 何时引入 / 何时不要

**引入：** 进程里要按 Cron 或一次性时间跑任务，处理器用 Java 写好，管理端只选 code。

**不要引入：** 没有调度。不要靠 `scorpio.job.enabled=false` 假装 Quartz 不存在：该开关只停 Scorpio 侧装配，不会排除 Boot 的 `QuartzAutoConfiguration`。classpath 上暂时留着本模块时，自行配置：

```yaml
spring:
  autoconfigure:
    exclude: org.springframework.boot.quartz.autoconfigure.QuartzAutoConfiguration
```

业务处理器只实现 `execute`。不要在业务里调用 `JobScheduleService.create`。建任务、改 Cron、暂停，由身份中心一类的管理服务写台账并登记 Quartz。

## 场景

- 单机演示：`profile=memory`，与 `spring.quartz.job-store-type=memory` 对齐。未发现业务 Store 时注册进程内 `JobConfigStore` / `JobLogStore`，重启即丢，启动打 WARN。
- 集群调度：`profile=jdbc`。必须有 `DataSource`，否则 `JOB_DATASOURCE_REQUIRED`。Quartz 用 JDBC JobStore。台账改为业务 JDBC 实现，避免和 Quartz 表一起重启丢失。未写官方 `job-store-type` 时，jdbc 档会补上 `jdbc`。
- 两键不一致：`memory` 对上 JDBC，或 `jdbc` 对上 RAM，启动 `JOB_PROFILE_CONFLICT`。
- 关单：`JobHandler` 的 Bean 名即处理器名。管理端 Cron 引用这个名字。
- 失败重试：任务声明幂等后才能开重试。次数读 Trigger 上的 `scorpioRetryAttempt`，不要用 Quartz 的 `getRefireCount()`。退避表默认 1s、5s、15s、30s、60s，硬顶 `max-retry-count`。
- 上次还在跑：`SKIP_IF_RUNNING` 用 TriggerListener 否决，不拉 Redis，也不依赖 [protection](/modules/protection)。
- 停用：对账把停用任务 pause。jdbc 台账为空时不删除集群里已有的 Job。
- 悬挂：`RUNNING` 超过 `recovery-timeout`（默认 15 分钟）没有更新，启动时 `recoverHanging`。
- 日志清理：内置系统任务按 `cleanup-interval` 跑，每批 `cleanup-batch`。留存天数先看任务级，再看动态全局，最后是 `log-retention-days`。

## 最小可运行

```xml
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-job</artifactId>
</dependency>
```

```yaml
scorpio:
  job:
    enabled: true
    profile: memory
    recovery-timeout: 15m
    log-retention-days: 90
    cleanup-batch: 500
    cleanup-interval: 5m
    max-retry-count: 5
    retry-backoff:
      - 1s
      - 5s
      - 15s
      - 30s
      - 60s
spring:
  quartz:
    job-store-type: memory
```

jdbc 档把 `profile` 和 `spring.quartz.job-store-type` 都设为 `jdbc`，并提供数据源。Quartz 自己的表结构用官方脚本，本模块不建业务任务表。

## 配置面

前缀 `scorpio.job`。线程池、集群检查间隔等 Quartz 参数用 `spring.quartz.*`，不要抄进本前缀。

| 键 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `enabled` | boolean | `true` | 只停 Scorpio 装配 |
| `profile` | string | `memory` | `memory` 或 `jdbc`。其它值启动期非法 |
| `recovery-timeout` | duration | `15m` | `RUNNING` 无更新视为悬挂 |
| `log-retention-days` | int | `90` | 留存链的最后一档。任务级天数、Store 的 `log-retention-days` 优先于本值 |
| `cleanup-batch` | int | `500` | 清理批大小，避免长事务锁表 |
| `cleanup-interval` | duration | `5m` | 内置清理任务间隔 |
| `retry-backoff` | duration 列表 | 1s、5s、15s、30s、60s | 第 n 次重试前等待 `backoff[min(n-1, 末档)]` |
| `max-retry-count` | int | `5` | 重试硬顶 |

## 主路径用法

```java
@Component
public class OrderTimeoutCloseHandler implements JobHandler {
    @Override
    public JobResult execute(JobContext ctx) {
        orderService.closeExpired(ctx.tenantId());
        return JobResult.ok();
    }
}
```

登记名优先级：`@JobHandlerAnnotation` 的非空值，然后 `code()` 的非空值，然后 Spring Bean 名（类名首字母小写）。要固定名字：

```java
@Component
@JobHandlerAnnotation("order-timeout-close")
public class OrderTimeoutCloseHandler implements JobHandler {
    @Override
    public JobResult execute(JobContext ctx) {
        return JobResult.ok();
    }
}
```

不可重试的业务错误抛 `NonRetriableException`，调度不会按退避再跑。`JobResult.fail` 且任务开了重试时才进入退避。开重试但处理器未声明幂等，写入端应拒绝，原因 `JOB_RETRY_REQUIRES_IDEMPOTENT`。

Cron 非法 `JOB_CRON_INVALID`。时区只接受 IANA，例如 `Asia/Shanghai`，否则 `JOB_TIMEZONE_INVALID`。

管理服务（平台，不在本模块）在保存前调用注册表 `assertRegistered(code)`，再通过 `JobScheduleService` 做 create、update、delete、pause、resume、triggerNow、pauseTenant。失败告警可填 Webhook URL，由 `WebhookJobAlarmChannel` 发出。自定义 `JobAlarmChannel` 会一并收到。

执行日志写 `JobLogStore`。配置写 `JobConfigStore`：`listEnabled` 给启动对账，`listAll` 含停用，对账时 pause，不把停用任务当成悬空删除。

## SPI 与扩展

<StrategyLegend />

<SpiCard name="JobHandler" strategy="S-Fail" when="任务只能引用已注册 code。找不到 JOB_HANDLER_NOT_FOUND，重名 JOB_HANDLER_DUPLICATE。" />
<SpiCard name="JobConfigStore" strategy="S-Default" when="缺席时进程内台账并 WARN。memory 档可接受。jdbc 生产应自备 JDBC 实现，否则重启丢配置，但 Quartz JDBC 里的触发仍可能在。" />
<SpiCard name="JobLogStore" strategy="S-Default" when="与配置台账相同：缺席走进程内日志。两个 Store 若最终都没有 Bean，启动 JOB_STORE_REQUIRED。" />
<SpiCard name="JobAlarmChannel" strategy="S-Default" when="框架带 Webhook 通道。sender 为空时告警不外发。追加自己的通道 Bean 即可。" />
<SpiCard name="JobFeatureGate" strategy="S-Degrade" when="插件模块在场时用于按功能开关隐藏处理器。没有插件时不影响登记。" />

`profile=jdbc` 且没有 `DataSource`：`JOB_DATASOURCE_REQUIRED`。这和 Store 的内存兜底是两件事。

## 与其它模块的配合

- [datasource](/modules/datasource) 或 Boot 主数据源给 jdbc 档使用。迁移脚本不要和业务 Flyway 清单混在同一个「从库」上，除非 Quartz 表确实在那个库。
- [tenant](/modules/tenant）：执行前框架按配置快照写入 `TenantContext`，平台任务的租户号是 `1`。`pauseTenant` 按租户停任务。处理器读 `ctx.tenantId()`，不要再从请求里猜租户。
- [mq](/modules/mq) 适合「发生过一次」的领域事件。固定时刻扫表用本模块。不要在 Cron 里再 `publishReliable` 作为唯一记录，两套重试会叠在一起。
- [protection](/modules/protection) 的锁不参与 `SKIP_IF_RUNNING`。集群互斥靠 Quartz 的 JDBC 触发器。
- [plugin](/modules/plugin) 的功能开关经 `JobFeatureGate` 影响处理器是否可被引用。

## 常见失败

| 现象 | 原因码 | 处理 |
|---|---|---|
| 保存任务失败 | `JOB_HANDLER_NOT_FOUND` | code 与 Bean 名或注解一致，并确认类被扫描 |
| 启动失败 | `JOB_HANDLER_DUPLICATE` | 两个处理器登记成同一个名字 |
| Cron 保存失败 | `JOB_CRON_INVALID` / `JOB_TIMEZONE_INVALID` | 表达式与 IANA 时区 |
| 开了重试被拒 | `JOB_RETRY_REQUIRES_IDEMPOTENT` | 处理器保证同参可重复，或关掉重试 |
| jdbc 起不来 | `JOB_DATASOURCE_REQUIRED` | 提供数据源，或改回 `profile=memory` |
| 两套存储类型打架 | `JOB_PROFILE_CONFLICT` | `scorpio.job.profile` 与 `spring.quartz.job-store-type` 同为 memory 或同为 jdbc |
| Store 缺失 | `JOB_STORE_REQUIRED` | 内存兜底被排除时会出现。恢复默认 Bean 或自备实现 |
| 调度 API 失败 | `JOB_SCHEDULE_FAILED` | 看 Quartz 异常：表未建、集群时钟、触发器状态 |
| 重启后任务没了 | memory 台账 | 预期行为。生产改 jdbc 且自备 Store |
| 停用的任务还在跑 | 对账尚未跑，或被当成删除 | 停用是 pause。看启动日志里的对账 |
| 任务重叠 | 没设跳过 | 管理端选 `SKIP_IF_RUNNING` |
| 悬挂一直 RUNNING | 进程在超时前被杀 | 等 `recovery-timeout` 后重启，或手动触发恢复 |
| `enabled=false` 后 Quartz 仍起线程 | 开关不管 Boot 自动配置 | 用上面的 `spring.autoconfigure.exclude` |

## 对照示例

身份中心的「定时任务」页从处理器目录选 code，写入自己的 `JobConfigStore`，再调 `JobScheduleService`。示例进程只想跑一个超时关单时，用 `memory` 加一个 `JobHandler` Bean 即可，管理数据重启会丢。
