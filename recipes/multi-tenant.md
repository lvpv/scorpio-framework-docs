---
title: 多租户 SaaS
description: FIELD 行隔离或 DATABASE 分库，配合会话与缓存
---

# 配方：多租户 SaaS

同一套进程服务多个租户。行隔离用 `FIELD`；一租户一库用 `DATABASE`，并引入 `datasource`。租户数据在业务表，框架不建租户主数据。

## 目标架构

```text
请求进入
  → auth 会话带出 tenantId（或受信解析器写入 TenantContext）
  → tenant 按隔离模式改写
       FIELD：TenantLineHandler 追加租户列
       DATABASE：切到该租户数据源
  → mybatis 审计 / 分页
  → 可选 datapermission（行级范围，在租户条件之内）
  → cache / trans 的租户段：无上下文时禁止写成租户 1
```

## 完整依赖清单

```xml
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-web</artifactId>
</dependency>
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-mybatis</artifactId>
</dependency>
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-tenant</artifactId>
</dependency>
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-auth</artifactId>
</dependency>
<!-- 仅 DATABASE -->
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-datasource</artifactId>
</dependency>
```

行级数据权限另引 `scorpio-framework-datapermission`，且必须 `enabled=true`。见 [datapermission](/modules/datapermission)。

## 关键配置

FIELD（缺省隔离模式）：

```yaml
scorpio:
  tenant:
    enabled: true
    multi-tenant: true
    isolation-mode: FIELD
    dev-header-resolver-enabled: false
  auth:
    global-check: true
```

`multi-tenant=true` 时，没有租户上下文抛 `TENANT_REQUIRED`，避免异步线程静默写成别的租户。`multi-tenant=false` 才是单租户兜底（无上下文归平台租户）。生产不要打开 `dev-header-resolver-enabled`：请求头即可伪造租户。

DATABASE：

```yaml
scorpio:
  tenant:
    multi-tenant: true
    isolation-mode: DATABASE
  datasource:
    enabled: true
    flyway:
      enabled: true
      migrate-ds:
        - tenant_a
      locations: classpath:db/migration
```

`spring.datasource.dynamic.*` 仍是动态数据源原生键，框架不转发。Flyway 编排默认关；主库由 Boot 自己跑，`migrate-ds` 只列需要编排的从库。开通租户的建库、注册、显式迁移在业务侧完成。

## 关键 Java

`TenantProvider` 在多租户打开时是 **S-Fail**：按租户 ID 返回隔离模式与数据源等声明。未在租户上声明模式时，回落 `scorpio.tenant.isolation-mode`。

登录时把租户放进会话：

```java
authSession.login(userId, tenantId, username);
```

业务表带租户列（FIELD）。忽略某条内部 SQL 时使用租户模块的忽略注解，不要在拦截器里写死表名白名单当常规路径。

缓存与翻译：

```yaml
scorpio:
  trans:
    tenant-isolation: true
```

`tenant-isolation=true` 且当前线程没有租户时，trans 不查 Provider、不读写缓存，字段走未知值策略。实现 `DictLabelProvider` 时，`tenantId == null` 表示无租户，不得改写成 `1`。

## 验收步骤

1. 租户 A 登录后查询只看到 A 的行；租户 B 看不到。
2. 去掉租户上下文后执行业务 SQL，多租户严格模式下失败，而不是查出全表。
3. DATABASE：A 的连接落在 A 的库；Flyway 只迁移 `migrate-ds` 中的源。
4. 打开 trans 租户隔离后，无租户线程的翻译结果走未知值策略，缓存键里没有伪造的租户 `1`。
5. `dev-header-resolver-enabled` 在生产配置中为 false。

## 失败排查

| 现象 | 先看 |
|---|---|
| 启动缺 `TenantProvider` | 多租户已开但未注册 SPI |
| 异步任务扫到别的租户或直接失败 | 线程池未传递 `TenantContext`；严格模式下这是预期失败，补上下文传递 |
| 缓存串租户 | cache 身份段未带租户，或业务把 null 租户写成 1 |
| 开发头在生产生效 | `dev-header-resolver-enabled=true` |
| 从库没跑迁移 | `scorpio.datasource.flyway.enabled` 仍是 false，或库名不在 `migrate-ds` |
| 行级权限把租户条件又收成空集 | datapermission 未配置表默认 DENY；先配 `DataScopeTableConfig` |

## 模块深潜

- [tenant](/modules/tenant)
- [mybatis](/modules/mybatis)
- [datasource](/modules/datasource)
- [auth](/modules/auth)
- [datapermission](/modules/datapermission)
- [trans](/modules/trans)
- [cache](/modules/cache)
