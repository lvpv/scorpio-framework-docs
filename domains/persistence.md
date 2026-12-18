---
title: 持久化与租户
description: mybatis、数据源、租户、行级权限与动态 SQL
---

# 持久化与租户

涉及：[mybatis](/modules/mybatis)、[datasource](/modules/datasource)、[tenant](/modules/tenant)、[datapermission](/modules/datapermission)、[dynamic](/modules/dynamic)、[id](/modules/id)。

框架不建业务表，也不在启动时跑业务迁移。DDL 脚本由使用方执行。`scorpio.datasource.flyway.enabled` 缺省 false。

无租户上下文时，[trans](/modules/trans) 与 [cache](/modules/cache) 禁止把租户写成 `1`。`tenant.multi-tenant=true` 时，缺失上下文应失败，而不是静默归到平台租户。

## 推荐坐标

| 形态 | 坐标 | 配置要点 |
|---|---|---|
| 单库 CRUD | `mybatis` + `id` | `scorpio.mybatis.enabled=true`，`id.mybatis-bridge-enabled=true` 接管 `ASSIGN_ID` |
| 行隔离 SaaS | 再加 `tenant` + `web` + `auth` | `isolation-mode=FIELD`，`dev-header-resolver-enabled=false` |
| 一租户一库 | 再加 `datasource` | `isolation-mode=DATABASE`，从库迁移写入 `flyway.migrate-ds` |
| 行级范围 | 再加 `datapermission` | `enabled=true`，四 SPI 齐套。未配置表 DENY |
| 运行期表结构 | `dynamic`（可单独） | 无 yml。只 `compile()`，执行仍在你的 JDBC |

配方：[多租户 SaaS](/recipes/multi-tenant)。字段密文见 [字段加密落地](/recipes/field-crypto)。

## 反模式

- 在 L1 里建 `sys_user` / `sys_tenant`。租户主数据是业务或平台的表，`TenantProvider` 只读声明。
- `datapermission.enabled=true` 但不实现四个 SPI，指望「先全放行」。启动会因 `SPI_PROVIDER_REQUIRED` 失败；未配置表是 DENY 不是放行。
- 用 `@IgnoreDataScope` 包住整个 Service，等于关掉行级权限。
- 把用户输入拼进 `QuerySpec.andRawPredicate`。值必须走占位参数。
- `dynamic` 生成语句后用裸 JDBC 执行，却以为 tenant 拦截器还会补租户条件。裸 JDBC 不会。
- 生产打开 `dev-header-resolver-enabled`。请求头即可越权。
