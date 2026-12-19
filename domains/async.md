---
title: 消息与任务
description: 本地事件、Outbox、Quartz 与操作日志投递
---

# 消息与任务

涉及：[mq](/modules/mq)、[job](/modules/job)、[log](/modules/log)。

消息默认只在当前进程内投递。需要“业务成功后一定发出去”时，再打开可靠投递，并由你提供事件存储。可靠投递失败时不会悄悄改成普通发送。

传输是另一轴：`transport=local|redis|queue`。可靠档也可以只在本进程消费。

登录日志与安全日志的缺省投递是 `RELIABLE`。没有落库的 `LogStore` 时，不要把 SLF4J 降级说成已经审计入库。操作日志缺省 `ASYNC`，队列满了改为同步直写，不静默丢。

## 推荐坐标

| 形态 | 坐标 | 配置要点 |
|---|---|---|
| 进程内解耦 | `mq` | `profile=local`，`broadcast.enabled=false` |
| 事务消息 | `mq` + 自研 `OutboxStore` | `profile=reliable`。`tenantId` 为 null 时不得写成平台租户 |
| 跨应用 | 再选 transport | `queue` + RocketMQ，或自写 `EventTransport` |
| 定时任务 | `job` | `profile` 与 `spring.quartz.job-store-type` 同为 memory 或 jdbc |
| 操作日志 | `log` | 排除验证码与健康检查。可靠档再接 `LogStore` |

出站 HTTP 不要写在监听器里裸调。见 [出站回调治理](/recipes/outbound-webhook) 与 [可靠事件](/recipes/reliable-events)。

## 反模式

- `profile=local` 却调用 `publishReliable`，并捕获异常后改调 `publish`。失败应当让事务可见。
- 可靠档不提供 Store，指望框架带一个内存 Outbox。框架不注册生产 Store。
- `broadcast.enabled=false`（缺省）仍调用 `publishBroadcast`。
- job 的 `profile=jdbc` 但 Quartz 仍是 memory，或反过来。两边必须对齐。
- 在框架里建任务业务表。`JobConfigStore` / `JobLogStore` 由使用方实现。
- 用 mq 的重试去补偿文件上传或 Excel 任务。那两条链有自己的保留期与恢复线程。
