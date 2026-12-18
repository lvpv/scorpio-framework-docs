---
title: mq
description: scorpio-framework-mq 模块深潜
---

领域事件有两档。`local`（默认）只在本进程发布，可靠三方法直接拒绝。`reliable` 把事件写入 Outbox，由调度器认领后再投递。配方见 [可靠事件](/recipes/reliable-events)，领域地图见 [消息与任务](/domains/async)。

## 何时引入 / 何时不要

**引入：** 事务提交后要通知本进程监听器，或要在崩溃后仍能投出登录审计、权限变更这类事件。

**不要引入：** 调用方和被调用方在同一次同步返回里就能做完。不要用可靠档携带大快照；载荷上限默认 256KB，事件里放 ID。

`profile` 只认 `local` 和 `reliable`。没有第三档，也不会在缺少 `OutboxStore` 时悄悄退回普通 `publish`。

## 场景

- 本进程解耦：`profile=local`，`transport=local`。`eventBus.publish(event)` 在事务提交后交给 Spring 监听器。`publishReliable`、`publishDelayed`、`publishBatch` 拒绝，原因在核心码 `EVENT_RELIABLE_NOT_SUPPORTED`。
- 崩溃可恢复：`profile=reliable`，业务提供 `OutboxStore`。`publishReliable` 与业务事务一起 `insert`。调度器按租约认领，投递成功标 `DELIVERED`。
- 延迟：`publishDelayed(event, Duration.ofMinutes(10))`，仅可靠档。`delay` 必须为正。
- 同一聚合按序：`OutboxStore.nextSequence`。更小序号未 `DELIVERED`（含待处理、处理中、失败、死信）时，更大序号不能被认领。
- 跨实例消费：`transport=redis` 或 `transport=queue`。**可靠档当前只允许 `transport=local`**。Redis / Rocket 的对端 ack 还不能回写同一行 Outbox，启动即 `EVENT_RELIABLE_REMOTE_ACK_REQUIRED`。
- 广播：`broadcast.enabled=true` 后才能 `publishBroadcast`。默认关闭，调用直接 `EVENT_BROADCAST_DISABLED`。
- 登录日志可靠：见 [log](/modules/log)。log 的 `RELIABLE` 走这条 Outbox；mq 仍是 local 时，log 降级为异步批量。

local 档不写账，也不要注册一个永远空转的调度器。

## 最小可运行

本地：

```yaml
scorpio:
  mq:
    enabled: true
    profile: local
    transport: local
    broadcast:
      enabled: false
    event-packages: []
```

可靠：

```yaml
scorpio:
  mq:
    enabled: true
    profile: reliable
    transport: local
    event-packages:
      - com.example.app.event
    outbox:
      dispatch-interval: 5s
      batch-size: 100
      lease-duration: 30s
      max-retries: 8
      retention: 7d
      cleanup-batch: 500
      payload-max-bytes: 262144
```

```xml
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-mq</artifactId>
</dependency>
```

可靠档必须有业务自己的 `OutboxStore`。框架不提供内存 Store Bean。测试里的 `InMemoryOutboxStore` 只在测试源码，不会进生产装配。

## 配置面

前缀 `scorpio.mq`。

| 键 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `enabled` | boolean | `true` | 总开关 |
| `profile` | enum | `local` | `local`：只本进程。`reliable`：落账并启动调度 |
| `transport` | enum | `local` | `local` / `redis` / `queue`。可靠档只能 `local` |
| `queue.type` | string | `rocketmq` | `transport=queue` 时。Rabbit、Kafka 用自定义 `EventTransport` |
| `queue.name-server` | string | `127.0.0.1:9876` | RocketMQ |
| `queue.topic` | string | `scorpio-event` | 统一 topic，tag 为事件类型 |
| `queue.producer-group` | string | `scorpio-mq-producer` | 生产者组 |
| `queue.consumer-group` | string | `scorpio-mq-consumer` | 消费者组 |
| `queue.stream-max-len` | int | `10000` | Redis Stream 裁剪上限 |
| `event-packages` | list | 空 | 扫描 `@DomainEventType`。空列表不扫描 |
| `outbox.dispatch-interval` | duration | `5s` | 仅 reliable |
| `outbox.batch-size` | int | `100` | 每轮认领上限 |
| `outbox.lease-duration` | duration | `30s` | 认领者崩溃后的接管窗口 |
| `outbox.max-retries` | int | `8` | 进入死信的次数 |
| `outbox.backoff` | duration 列表 | 八档离散 | 第 n 次失败前的等待 |
| `outbox.retention` | duration | `7d` | `DELIVERED` 保留 |
| `outbox.cleanup-batch` | int | `500` | 每轮清理上限 |
| `outbox.payload-max-bytes` | int | `262144` | 超过即 `EVENT_PAYLOAD_TOO_LARGE` |
| `broadcast.enabled` | boolean | `false` | `false` 时 `publishBroadcast` 拒绝 |

`transport=redis` 需要 Redisson。`transport=queue` 且 `type=rocketmq` 需要 Rocket 客户端。通道 Bean 缺失时 `EVENT_TRANSPORT_UNAVAILABLE`。

## 主路径用法

事件类放在 `event-packages` 里，并标类型码。类型码冲突启动失败：`EVENT_TYPE_DUPLICATE`。发布时没有类型码：`EVENT_TYPE_MISSING`。未注册：`EVENT_TYPE_NOT_REGISTERED`。

```java
@Transactional
public void approve(long orderId) {
    orderRepository.approve(orderId);
    eventBus.publish(new OrderApprovedEvent(orderId));
}
```

`publish` 把监听器放到事务 `afterCommit`。没有事务时立即发布。

可靠：

```java
eventBus.publishReliable(new LoginRecordedEvent(userId));
eventBus.publishDelayed(new RemindEvent(taskId), Duration.ofHours(2));
eventBus.publishBatch(List.of(created, stockReserved));
```

监听仍是 `@EventListener` 或 `@TransactionalEventListener`。可靠档的跨进程投递由 `OutboxDispatcher` 调用 `EventTransport`；`transport=local` 时投回本进程 Spring 事件。

`OutboxStore` 要点：

- `insert` / `insertBatch` 与业务事务同库。同一租户加 `eventId` 再写视为幂等。
- `tenantId` 允许 null，实现不得改写成平台租户。
- `claimBatch` 把行改成 `PROCESSING` 并写下 owner。`FAILED` 未到 `nextRetryTime`、`DEAD`、`availableAt` 未到，都不能领。
- `markDelivered` / `markRetry` / `markDead` / `renewLease` 仅在租约仍属于该 owner 时返回 true。
- 管理查询用可选的 `OutboxAdminStore`。没有它不影响投递。
- 消费侧去重用可选的 `InboxDedup`。

广播：

```yaml
scorpio:
  mq:
    broadcast:
      enabled: true
```

```java
eventBus.publishBroadcast(new CacheInvalidateEvent(cacheName));
```

需要 Redisson 的 `EventBroadcaster`。通道异常为 `EVENT_BROADCAST_FAILED`。

## SPI 与扩展

<StrategyLegend />

<SpiCard name="OutboxStore" strategy="S-Fail" when="profile=reliable 时必须由使用方提供。缺席启动失败 EVENT_OUTBOX_STORE_REQUIRED。local 档不调用它。框架不注册内存实现。" />
<SpiCard name="OutboxAdminStore" strategy="S-Degrade" when="管理端查询、重放可选。没有它调度仍认领投递。" />
<SpiCard name="InboxDedup" strategy="S-Degrade" when="消费端幂等可选。不提供则由业务监听器自己去重。" />
<SpiCard name="EventTransport" strategy="S-Default" when="transport=local 时框架给 LocalEventTransport。redis / queue 按配置装配。自定义中间件注册自己的 Bean。" />
<SpiCard name="EventTypeContributor" strategy="S-Degrade" when="除 event-packages 扫描外，模块可以贡献事件类。log 模块用它登记审计事件。" />
<SpiCard name="EventBroadcaster" strategy="S-Degrade" when="broadcast.enabled=false 时不需要。打开后没有广播通道则发布失败。" />

认领者崩溃超过 `lease-duration` 后，其它实例可以再次 `claimBatch`。

## 与其它模块的配合

- [log](/modules/log) 的登录、安全默认 `delivery=RELIABLE`。本模块是 `local` 时那些日志降成异步队列，进程崩溃会丢队列中的批次。要对齐可靠，两处同时打开。
- [cache](/modules/cache) / [policy](/modules/policy) 的失效广播走各自的 Redisson topic，不经过 Outbox。不要把缓存失效塞进可靠事件来「顺便」清本地缓存。
- [id](/modules/id) 可在写入 Outbox 前生成主键。Store 也可以在主键为空时自行分配。
- [tenant](/modules/tenant）：事件上的租户原样进入 `nextSequence` 和行记录。消费线程要自己恢复租户上下文。

## 常见失败

| 现象 | 原因码 | 处理 |
|---|---|---|
| `publishReliable` 被拒绝 | `EVENT_RELIABLE_NOT_SUPPORTED`（核心码） | 当前是 `local`。改为 `profile=reliable` 并提供 Store |
| 启动失败 | `EVENT_OUTBOX_STORE_REQUIRED` | 注册 `OutboxStore`。不要指望框架内存实现 |
| 启动失败 | `EVENT_RELIABLE_REMOTE_ACK_REQUIRED` | 可靠档把 `transport` 改回 `local`。跨进程通道等 ack 能回写同一行再开 |
| 启动失败 | `EVENT_TRANSPORT_UNAVAILABLE` | `redis` 需要 Redisson；`queue` 需要对应客户端；可靠档还要通道 Bean 存在 |
| 启动失败 | `EVENT_TYPE_DUPLICATE` | 两个类用了同一个 `@DomainEventType` |
| 发布失败 | `EVENT_TYPE_NOT_REGISTERED` / `EVENT_TYPE_MISSING` | 包名写入 `event-packages`，类上补类型码 |
| 发布失败 | `EVENT_PAYLOAD_TOO_LARGE` | 改成携带 ID。上限 `payload-max-bytes` |
| 发布失败 | `EVENT_DELAY_INVALID` | `delay` 用正的 `Duration` |
| 广播被拒绝 | `EVENT_BROADCAST_DISABLED` | `broadcast.enabled=true` |
| 事件一直 PROCESSING | 认领者挂了且租约未过 | 等 `lease-duration`，或检查 `renewLease` 是否把租约续死 |
| 顺序反了 | 更小序号仍是 FAILED/DEAD | 先处理死信或等重试成功。更大序号会被挡住 |
| 序列化失败 | `EVENT_SERIALIZATION_FAILED` | 字段要能被 Jackson 写出。时间格式若要纳秒，不要改成 `JsonUtils` 的秒级格式 |

`tablePresent()` 默认 true。实现发现账本表不存在时应返回 false，调度会停在明确失败上，而不是对空库空转。

## 对照示例

身份示例若只在进程内刷新权限，保持 `local`。审计要落 Outbox 时，平台提供 `OutboxStore` 的 JDBC 实现，并与登录日志的可靠投递共用同一档位。
