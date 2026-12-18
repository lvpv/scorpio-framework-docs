---
title: 可靠事件
description: local 进程内事件，或 reliable Outbox 投递
---

# 配方：可靠事件

领域事件分两档，不要混用。

- `local`：本进程 Spring 事件，默认可跑，不写账。
- `reliable`：事务 Outbox。必须有 `OutboxStore` 和调度器，禁止静默降成普通 `publish`。

## 目标架构

```text
业务事务
  → SpringEventBus.publish              （local：当场分发）
  → SpringEventBus.publishReliable      （reliable：与业务同一事务 insert Outbox）
调度器（仅 reliable）
  → claimBatch（租约） → 传输（local / redis / queue） → markDelivered
  → 失败退避，超过 max-retries 进死信
```

传输和档位是两件事。`profile=local` 时可靠三方法直接拒绝且不写账。`profile=reliable` 时 `transport` 才决定投到本进程、Redis Stream 还是 RocketMQ。

## 完整依赖清单

```xml
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-mq</artifactId>
</dependency>
```

`mq` 只强制依赖 `core`。`transport=redis` 需要 Redisson；`transport=queue` 且 `queue.type=rocketmq` 需要对应客户端。Outbox 的 JDBC 实现由使用方提供，框架不提供生产 Store，也不自动建表。

日志可靠档同理：登录/安全日志缺省 `delivery=RELIABLE`，投递后落 `LogStore`。没有可靠投递底座时不要假装已经落库。

## 关键配置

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

可靠 + 本进程消费：

```yaml
scorpio:
  mq:
    profile: reliable
    transport: local
    outbox:
      dispatch-interval: 5s
      batch-size: 100
      lease-duration: 30s
      max-retries: 8
      retention: 7d
      cleanup-batch: 500
      payload-max-bytes: 262144
```

跨应用再改：

```yaml
scorpio:
  mq:
    transport: queue
    queue:
      type: rocketmq
      name-server: 127.0.0.1:9876
      topic: scorpio-event
      producer-group: scorpio-mq-producer
      consumer-group: scorpio-mq-consumer
```

`transport=redis` 时用 `queue.stream-max-len`（缺省 10000）裁剪 Stream。RabbitMQ / Kafka 不内置，注册自己的 `EventTransport` Bean。`broadcast.enabled` 缺省 false，关闭时 `publishBroadcast` 直接拒绝。

## 关键 Java

```java
eventBus.publish(new OrderCreated(orderId));          // 仅 local 档
eventBus.publishReliable(new OrderCreated(orderId));  // 仅 reliable 档，同事务落账
eventBus.publishDelayed(event, Duration.ofMinutes(5));
```

`OutboxStore` 在 `profile=reliable` 时 **S-Fail**。实现至少提供：

- `insert` / `insertBatch`：同一租户 + `eventId` 再写视为幂等
- `nextSequence`：`tenantId` 允许 null，不得改写成平台租户
- `claimBatch`：租约互斥；同聚合更小序号未投递时，较大序号不可认领
- `markDelivered` / `markFailed` / `markDead`：租约已不属于该 owner 时返回 false

`OutboxAdminStore` 只服务管理查询，没有它不影响投递。

## 验收步骤

1. `profile=local` 时 `publish` 同步到达本进程监听器；调用 `publishReliable` 被拒绝且表中无新行。
2. `profile=reliable` 且没有 `OutboxStore` 时启动失败。
3. 业务事务回滚时 Outbox 行也不在。
4. 事务提交后，一个调度周期内（缺省 5s）消息被认领并投递，状态变为 DELIVERED。
5. 消费失败达到 `max-retries`（缺省 8）后进入死信，不再被 `claimBatch` 领走。
6. 相同 `eventId` 再发布不产生第二行。

## 失败排查

| 现象 | 先看 |
|---|---|
| 可靠发布被拒绝 | `profile` 仍是 `local` |
| 启动失败缺 Store | reliable 档未注册 `OutboxStore` |
| 消息卡住不动 | 调度未跑；或同聚合更小序号仍是 PENDING / FAILED |
| 实例崩溃后不接管 | `lease-duration` 未到（缺省 30s） |
| payload 被拒 | 超过 `payload-max-bytes`（缺省 256KB） |
| 广播调用失败 | `broadcast.enabled=false` |
| 监听器看不到跨实例消息 | `transport` 仍是 `local`，认领者与消费者在同一进程 |

## 模块深潜

- [mq](/modules/mq)
- [log](/modules/log)：可靠日志投递
- 出站 Webhook 的 HTTP 段不要放在监听器里裸调，见 [出站回调治理](/recipes/outbound-webhook)
