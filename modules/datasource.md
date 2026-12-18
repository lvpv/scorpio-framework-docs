---
title: datasource
description: scorpio-framework-datasource 模块深潜
---

在 dynamic-datasource 之上做驱动白名单、方言和多库 Flyway。连接池参数与源清单走官方 `spring.datasource.dynamic.*`，本模块只保留增强项。领域地图见 [持久化与租户](/domains/persistence)。

## 何时引入 / 何时不要

**引入：** 运行期登记从库、租户独立库，或主库以外的库要走同一套迁移脚本。

**不要引入：** 只有一个 Spring Boot 主数据源。单库用 [mybatis](/modules/mybatis) 即可。`enabled=false` 时退回 dynamic-ds 原生行为。

依赖纪律：使用裸 `com.alibaba:druid`。不要引入 `druid-spring-boot-3-starter` 或 `druid-spring-boot-4-starter`。父 POM 已禁止这两份 starter：它们和 dynamic-ds 同场时会按 `spring.datasource.type` 建一个空池，把进程拖死。连接池实现用裸 Druid 或 Hikari，动态源配置写在 `spring.datasource.dynamic.*`。

## 场景

- 读写分离：官方 yml 登记 `master` / `slave`，业务 `@DS`。本模块不转发这组键。
- 管理端新增数据源：`DynamicDataSourceManager.addDataSource`。驱动类和 JDBC URL 必须已在白名单，否则 `DRIVER_NOT_WHITELISTED`。
- 预置种子：`scorpio.datasource.driver-whitelist: [mysql, dm]`。种子只是类型名，三元组由方言表在启动时补全，再灌进 `DriverWhitelistRegistry`。新驱动还可以在运行期 `register`，注册表在内存里，持久化归平台。
- 租户独立库：由 [tenant](/modules/tenant) 的 `DATABASE` 模式调用本模块路由。`dsKey` 形如 `tenant_` 加租户号。
- 从库迁移：`flyway.enabled=true`，`migrate-ds` 列出要跑脚本的源。主源不放进清单，Boot 自己的 Flyway 已经跑过。只读库不要列入。
- 跨线程保持路由：`executor` 段的线程池带数据源装饰器。普通线程池不会复制当前 `dsKey`。

内置方言：MySQL、PostgreSQL、Oracle、SQL Server、达梦、人大金仓。没有方言时注册自定义 `AbstractDatabase` Bean，否则 `DATABASE_DIALECT_NOT_FOUND`。

## 最小可运行

```xml
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-datasource</artifactId>
</dependency>
```

```yaml
spring:
  datasource:
    dynamic:
      primary: master
      datasource:
        master:
          url: jdbc:mysql://127.0.0.1:3306/app
          username: app
          password: ${DB_PASSWORD}
          driver-class-name: com.mysql.cj.jdbc.Driver
scorpio:
  datasource:
    enabled: true
    driver-whitelist:
      - mysql
    flyway:
      enabled: false
```

白名单种子为空时，只认运行期登记过的三元组。生产应至少写上实际使用的类型名。

## 配置面

前缀 `scorpio.datasource`。`spring.datasource.dynamic.*` 原样生效，不要在本前缀下再抄一份 URL。

| 键 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `enabled` | boolean | `true` | `false` 回到 dynamic-ds 原生 |
| `driver-whitelist` | list | 空 | 类型名种子，如 `mysql`、`dm`、`postgresql` |
| `flyway.enabled` | boolean | `false` | 多库编排。默认关，启动重操作要显式开 |
| `flyway.migrate-ds` | list | 空 | 要迁移的源名。不含主源、不含只读库 |
| `flyway.locations` | string | `classpath:db/migration` | 与主源共用脚本位置，库结构同构 |
| `defaults.initial-size` | int | `1` | 管理界面预填，新建池的初始连接 |
| `defaults.min-idle` | int | `1` | 最小空闲 |
| `defaults.max-active` | int | `20` | 最大活跃 |
| `defaults.max-wait` | long | `60000` | 获取连接超时，毫秒 |
| `defaults.test-while-idle` | boolean | `true` | 空闲检测 |
| `defaults.validation-query` | string | `SELECT 1 FROM DUAL` | 兼容 Oracle 的探测 SQL |
| `executor.core-pool-size` | int | `2` | 数据源感知线程池 |
| `executor.max-pool-size` | int | `8` | 最大线程 |
| `executor.queue-capacity` | int | `200` | 队列 |
| `executor.thread-name-prefix` | string | `ds-aware-` | 线程名前缀 |

`defaults` 是预填值，调用 `addDataSource` 时可以逐项覆盖。非法池参数抛 `POOL_CONFIG_INVALID`。

## 主路径用法

运行期登记（参数会先过白名单和池校验）：

```java
dataSourceManager.addDataSource(
        "report",
        "jdbc:mysql://127.0.0.1:3306/report",
        "report",
        password,
        "com.mysql.cj.jdbc.Driver");
dataSourceManager.removeDataSource("report");
boolean present = dataSourceManager.hasDataSource("report");
```

多库迁移：

```yaml
scorpio:
  datasource:
    flyway:
      enabled: true
      locations: classpath:db/migration
      migrate-ds:
        - tenant_seed
        - archive
```

编排器在单例就绪后按清单执行。某一库失败抛 `MULTI_DS_MIGRATION_FAILED`，启动中止。脚本与主库同构；从库结构不同就不要放进 `migrate-ds`。

自定义方言实现 `AbstractDatabase` 并注册成 Bean，`DatabaseRegistry` 会把它和内置方言放在一起。驱动 JAR 不在 classpath 时，`DriverLoader` 按登记的坐标加载；类找不到是 `DRIVER_LOAD_FAILED`。

事务已经 `begin` 之后切换 `@DS` 或租户库，抛 `TRANSACTION_DATASOURCE_CONFLICT`。把换源放到事务边界之外。

## SPI 与扩展

本模块没有「缺了就启动失败」的业务 Store。扩展点是方言和白名单注册表。

<StrategyLegend />

<SpiCard name="AbstractDatabase" strategy="S-Default" when="MySQL、PostgreSQL、Oracle、SQL Server、达梦、金仓已内置。新型号注册一个 Bean。找不到方言时 DATABASE_DIALECT_NOT_FOUND。" />
<SpiCard name="DriverWhitelistRegistry" strategy="S-Default" when="启动把种子补成三元组灌入内存表。动态登记走 register。未登记的 URL 或驱动类拒绝建池。" />

框架不提供数据源 CRUD 的 HTTP，也不建业务表。管理界面在平台侧，调用 `DynamicDataSourceManager`。

## 与其它模块的配合

- [tenant](/modules/tenant) 的 `DATABASE` 模式依赖本模块。未引入时租户模块启动失败。路由键由 `TenantDatasourceConfig.dsKey` 决定。
- [mybatis](/modules/mybatis) 继续使用动态源上的 `SqlSession`。行级租户条件仍由 tenant 插件追加，换库不会取消行条件。
- [job](/modules/job) 的 `profile=jdbc` 需要一个 `DataSource`。Quartz 表放在主源上，和 `migrate-ds` 的从库清单分开配置。
- 线程池使用本模块的 `executor` 或 `DynamicDataSourceTaskDecorator`，避免异步丢失当前源。

## 常见失败

| 现象 | 原因码 | 处理 |
|---|---|---|
| 新建源被拒绝 | `DRIVER_NOT_WHITELISTED` | 把类型写入 `driver-whitelist`，或运行期登记三元组 |
| 驱动类找不到 | `DRIVER_LOAD_FAILED` | 依赖里加入 JDBC 驱动，或核对 `driverClass` |
| 注册后立刻不可用 | `DATASOURCE_REGISTER_FAILED` | 看 URL、账号和池参数；`validatePoolParams` 先于建池 |
| 事务中切库 | `TRANSACTION_DATASOURCE_CONFLICT` | 换源放到事务开始之前 |
| 启动迁移失败 | `MULTI_DS_MIGRATION_FAILED` | 核对 `migrate-ds` 是否含只读库、脚本是否与主库同构 |
| 方言报错 | `DATABASE_DIALECT_NOT_FOUND` | 补 `AbstractDatabase` Bean |
| 池参数非法 | `POOL_CONFIG_INVALID` | `min-idle` 不要大于 `max-active`，`max-wait` 保持正数 |
| 进程卡在启动 | 引入了 Druid starter | 改用裸 Druid。starter 与 dynamic-ds 冲突 |
| 异步查询打到主库 | 线程没带装饰器 | 使用 `ds-aware-` 池或 `TaskDecorator` |

## 对照示例

身份示例若只连一个库，可以不引入本模块。租户独立库和管理端「数据源」页再打开 `driver-whitelist` 与 `DynamicDataSourceManager`。
