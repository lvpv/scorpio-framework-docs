---
title: tenant
description: scorpio-framework-tenant 模块深潜
---

请求上的租户上下文、行级 `tenant_id` 改写，以及独立库路由。默认多租户严格、字段隔离。配方见 [多租户](/recipes/multi-tenant)，领域地图见 [持久化与租户](/domains/persistence)。

## 何时引入 / 何时不要

**引入：** 表带 `tenant_id`，或一部分租户要独立数据源。本模块负责上下文、SQL 行条件和库路由，租户主数据表在业务侧。

**不要引入：** 进程完全没有租户概念，也不想在行上留 `tenant_id`。若只是暂时单租户、以后要拆，把 `multi-tenant=false`：无上下文时归平台租户 `1`，行上仍有租户标记。

`enabled=false` 关掉增强层，适合被传递依赖时的逃生，不删除表上的列。

## 场景

- 共享表：`isolation-mode=FIELD`（默认）。MyBatis 行插件追加 `tenant_id`。无上下文且 `multi-tenant=true` 时抛 `CoreExceptionCode.TENANT_REQUIRED`，避免异步线程把数据写成平台租户。
- 单租户部署：`multi-tenant=false`。无上下文归平台租户 `1`。
- 独立库：`isolation-mode=DATABASE`，并引入 [datasource](/modules/datasource)。`TenantProvider.findDatasourceConfig` 返回 `dsKey` 与 JDBC。一库多租户时多个租户返回同一个 `dsKey`。
- 个别租户覆盖全局模式：`TenantInfo.isolationMode` 非空。空则跟随 yml。判定点只有 `TenantIsolationResolver`。
- 平台任务扫全表：方法上 `@IgnoreTenant`，切面进入 `TenantIgnoreScope`。没有 AspectJ 时该注解不注册。
- 本地联调：`dev-header-resolver-enabled=true`，用请求头模拟租户。生产保持 `false`，头可以被伪造。
- 登录后切租户：会话里的租户由 [auth](/modules/auth) 写入，`SessionTenantRequestResolver` 读取。开发头解析器只在开关打开时参与。

`SCHEMA` 在枚举里预留。配置或租户声明该模式会启动失败：`SCHEMA_MODE_NOT_SUPPORTED`。

## 最小可运行

```xml
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-tenant</artifactId>
</dependency>
```

```yaml
scorpio:
  tenant:
    enabled: true
    multi-tenant: true
    isolation-mode: FIELD
    dev-header-resolver-enabled: false
```

字段隔离不要求 `TenantProvider`。状态防线（禁用租户）在没有 Provider 时跳过。

## 配置面

前缀 `scorpio.tenant`。

| 键 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `enabled` | boolean | `true` | `false` 时增强层退出 |
| `multi-tenant` | boolean | `true` | `true`：无上下文抛 `TENANT_REQUIRED`。`false`：无上下文归平台租户 `1` |
| `isolation-mode` | enum | `FIELD` | 未在 `TenantInfo` 声明模式的租户用此默认。`FIELD` / `DATABASE`；`SCHEMA` 启动失败 |
| `dev-header-resolver-enabled` | boolean | `false` | 开发头解析。生产关闭 |

数据源地址、账号不在本配置面。`DATABASE` 的连接来自 `TenantProvider`。

## 主路径用法

业务实现元数据。存储和缓存都在业务侧；隔离模式变更时自己清缓存。

```java
@Component
public class JdbcTenantProvider implements TenantProvider {

    @Override
    public TenantInfo findById(Long tenantId) {
        TenantRow row = repository.find(tenantId);
        if (row == null) {
            return null;
        }
        return new TenantInfo(row.id(), row.isolationMode(), row.status());
    }

    @Override
    public TenantDatasourceConfig findDatasourceConfig(Long tenantId) {
        return null;
    }
}
```

`TenantInfo.of(id)` 表示跟随全局模式且启用。`status` 为空视为启用；`DISABLED` 时请求期 `TENANT_DISABLED`。

独立库：

```java
@Override
public TenantDatasourceConfig findDatasourceConfig(Long tenantId) {
    return new TenantDatasourceConfig(
            "tenant_" + tenantId,
            url, username, password, driverClass);
}
```

`dsKey` 约定 `tenant_` 加租户号。路由发生在 `TenantDatabaseRoutingFilter`。已开启的事务里换库会失败，见 [datasource](/modules/datasource) 的 `TRANSACTION_DATASOURCE_CONFLICT`。

后台以指定租户执行：

```java
tenantExecutor.execute(tenantId, () -> orderMapper.selectList(null));
```

跳过行条件：

```java
@IgnoreTenant
public List<Tenant> listAll() {
    return tenantMapper.selectList(null);
}
```

生命周期事件：`TenantCreatedEvent`、`TenantEnabledEvent`、`TenantDisabledEvent`、`TenantDeletedEvent`。开通步骤走 `TenantProvisionService` 的业务实现；默认实现只定义流程钩子，建库 SQL 在业务。

[policy](/modules/policy) 把路径解析成不需要租户时，`PolicyTenantDecider` 让该请求跳过隔离。

## SPI 与扩展

<StrategyLegend />

<SpiCard name="TenantProvider" strategy="S-Fail" when="isolation-mode=DATABASE 时必须注册，否则启动 TENANT_PROVIDER_REQUIRED。FIELD 可不注册，此时不做禁用租户拦截。" />
<SpiCard name="TenantRequestResolver" strategy="S-Default" when="默认从会话取租户。dev-header-resolver-enabled=true 时额外注册开发头解析器。" />
<SpiCard name="PolicyTenantDecider" strategy="S-Degrade" when="policy 未引入时按本模块开关执行。policy 在场则按路径覆盖决定是否要租户。" />
<SpiCard name="TenantProvisionService" strategy="S-Default" when="默认实现提供开通钩子。建库、种子数据由业务覆盖。" />

`findById` 返回 null 表示租户不存在。`findDatasourceConfig` 在字段隔离租户上返回 null。

## 与其它模块的配合

- [mybatis](/modules/mybatis) 挂租户行插件。忽略表由实体扫描和 `@IgnoreTenant` 决定。无租户上下文时禁止把租户写成 `1`，除非 `multi-tenant=false`。
- [datasource](/modules/datasource) 是 `DATABASE` 的路由底座。未引入时启动 `DATASOURCE_MODULE_REQUIRED`。驱动必须在白名单内。
- [auth](/modules/auth) 登录和切租户写会话，本模块从会话还原上下文。
- [cache](/modules/cache) 的 `TENANT` 档在上下文缺失时穿透，和这里的 `TENANT_REQUIRED` 同一方向：缺身份就不共享缓存。
- [file](/modules/file) 的 library/ops 默认 `require-tenant=true`，没有上下文拒绝上传。
- 异步线程要自己传入 `TenantExecutor` 或任务装饰器。线程池不会自动复制 ThreadLocal，除非使用带装饰器的执行器。

## 常见失败

| 现象 | 原因码 | 处理 |
|---|---|---|
| 异步任务写入失败 | `TENANT_REQUIRED` | `multi-tenant=true` 且线程上没有上下文。用 `TenantExecutor`，或确认该任务确实是单租户再关严格模式 |
| 数据进了租户 1 | `multi-tenant=false` | 这是单租户兜底。要严格隔离就改回 `true` |
| 启动即失败 | `SCHEMA_MODE_NOT_SUPPORTED` | 改 `FIELD` 或 `DATABASE` |
| 启动即失败 | `DATASOURCE_MODULE_REQUIRED` | `DATABASE` 需要 datasource 依赖 |
| 启动即失败 | `TENANT_PROVIDER_REQUIRED` | 注册 `TenantProvider`，并实现 `findDatasourceConfig` |
| 请求 被拒绝 | `TENANT_DISABLED` | `TenantInfo.status` 为禁用。启用租户或清缓存 |
| 路由失败 | `TENANT_ROUTING_FAILED` | 核对 `dsKey`、URL、驱动白名单；事务中不要换源 |
| 请求头改了租户没生效 | 开发开关关闭 | 仅本地打开 `dev-header-resolver-enabled`。生产以会话为准 |
| `@IgnoreTenant` 仍带条件 | 没有 AspectJ | 切面不注册。改用 `TenantIgnoreScope` 编程进入 |
| 缓存串租户 | 上下文丢失后穿透失败被当成命中 | 先修上下文，再看 [cache](/modules/cache) 的 scope |

## 对照示例

身份示例的租户表实现 `TenantProvider`。字段隔离部署保持默认 yml；要按租户分库时，只给那些租户的 `TenantInfo.isolationMode` 设为 `DATABASE`。
