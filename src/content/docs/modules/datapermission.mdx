---
title: datapermission
description: 行级数据权限。未配置表一律 DENY，四 SPI 缺一不可。
---

## 何时引入 / 何时不要

**引入：** SELECT / UPDATE / DELETE 要按用户的数据范围改写 WHERE。范围是角色并集：全部、本租户、本人、本部门、本部门及以下、自定义部门、行政区划，以及 100 起的业务自定义码。

**不要引入：** 只有租户隔离（用 [tenant](/modules/tenant)），或权限只到接口（用 [auth](/modules/auth)）。本模块不决定「能不能访问这个 URL」。

缺省 `enabled=false`。引入 jar 且不打开开关时，拦截器不装配，SQL 零改写。

## 最小可运行

```xml
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-datapermission</artifactId>
</dependency>
```

依赖 `mybatis`。四个 Bean 都要有，否则启动抛 `SPI_PROVIDER_REQUIRED`。

```yaml
scorpio:
  datapermission:
    enabled: true
```

```java
@Bean
DataScopeConfigProvider tableColumns() {
    return table -> "order_main".equals(table)
            ? new DataScopeTableConfig("order_main", "create_by", "org_id", "tenant_id", null)
            : null;
}

@Bean
DataScopeUserProvider userScopes(ScopeDirectory directory) {
    return userId -> directory.scopesOf(userId);
}

@Bean
OrgClosureProvider orgTree() {
    return (orgIds, column) -> OrgClosureProvider.ofIds(directory.descendants(orgIds), column);
}

@Bean
RegionProvider regions() {
    return (regionCode, level) -> directory.regionCodes(regionCode, level);
}
```

`findByTableName` 返回 null 表示该表未配置，框架 **DENY**（永不默认放行）。`loadScopes` 返回空列表时走本人（`SELF`）。范围内含「全部」则并集短路，不再加谓词。

## 配置面

前缀 `scorpio.datapermission`。`ScorpioDatapermissionProperties` 只有一项。不透传 `sa-token.*` 或 MyBatis 原生键。

| 键 | 缺省 | 说明 |
|---|---|---|
| `enabled` | `false` | `true` 才装配 `DataPermissionInterceptor`、`@IgnoreDataScope` 与请求清理 Filter |

没有表名单、没有范围枚举、没有「未配置则放行」开关。表 → 列在 `DataScopeConfigProvider`，用户 → 范围在 `DataScopeUserProvider`。

## 主路径用法

拦截器覆盖 SELECT、UPDATE、DELETE。每条被拦截 SQL、每张表都会问一次表配置；每个语句问一次用户范围。两次都在热路径上，实现必须自缓存，不要每次回库。

内置范围码：

| 码 | 枚举 | 用到的列 / SPI |
|---|---|---|
| 1 | `ALL` | 不加条件 |
| 2 | `TENANT_ALL` | `tenantIdColumn`。租户模块已加等值时再加一次，结果相同 |
| 3 | `SELF` | `userIdColumn`。无任何范围配置时的兜底 |
| 4 | `ORG` | `orgIdColumn` |
| 5 | `ORG_AND_CHILD` | `OrgClosureProvider` 的 IN 或子查询 |
| 6 | `CUSTOM_ORG` | `DataScopeUserProvider.DataScope.customOrgIds` |
| 7 | `REGION` | 省级直接放行；市及以下用 `RegionProvider` |
| ≥100 | 自定义 | `DataScopePredicateProvider`，谓词必须是 `SqlPredicate`，禁止拼接 SQL 字符串 |

某范围缺列时降级为本人，并打 ERROR。本人列也缺则 fail-closed 拒绝该表。

内部任务、迁移、对账用 `@IgnoreDataScope`（类或方法）。切面只包住被注解的调用，普通请求结束由 `DataScopeRequestCleanerFilter` 清 ThreadLocal，避免线程池复用读到上一次的范围。纯 job 进程没有 Servlet 时不注册该 Filter。

## SPI 与扩展

<StrategyLegend />

<SpiCard name="DataScopeConfigProvider" strategy="S-Fail" when="enabled=true 时必须有。返回 null = 该表 DENY。" />
<SpiCard name="DataScopeUserProvider" strategy="S-Fail" when="enabled=true 时必须有。空列表走本人，不是全表。" />
<SpiCard name="OrgClosureProvider" strategy="S-Fail" when="启用即要求 Bean 在场，即使当前没有「本部门及以下」角色。可用 ofIds 或 ofSubquery。" />
<SpiCard name="RegionProvider" strategy="S-Fail" when="启用即要求 Bean 在场。省级不调用它；空集合按恒假处理。" />
<SpiCard name="DataScopePredicateProvider" strategy="S-Degrade" when="没有自定义码可以不注册。scopeCode() ≥ 100；同码以后注册的覆盖。" />

## 与其它模块的配合

- 依赖 [mybatis](/modules/mybatis) 的拦截器编排位。`scorpio.mybatis.enabled=false` 时增强不注册，数据权限无处可挂。
- 与 [tenant](/modules/tenant) 叠加：租户条件先圈库或圈行，本模块再在圈内收范围。`TENANT_ALL` 不是租户模块的替代品。
- 不读 [policy](/modules/policy) 的五维开关。接口能不能进，仍由 auth 决定。
- [expression](/modules/expression) 的 Lookup / Aggregate 若要遵守行级权限，由业务 Provider 自己调用受控查询，本模块不会改写 Aviator。

## 常见失败

- **启动 `SPI_PROVIDER_REQUIRED`**：四个必需 SPI 少一个。自定义码 Provider 不算这四个。
- **业务表突然 0 行**：`findByTableName` 返回了 null。未配置就是拒绝，不是漏加条件。
- **部门范围变成只看本人**：`orgIdColumn` 没配，缺列降级 SELF。
- **后台任务扫不全**：线程上仍有用户范围。方法加 `@IgnoreDataScope`，不要在 SQL 里写死 `1=1`。
- **范围串请求**：忽略注解的 ThreadLocal 在异常路径没清掉。确认 Filter 已注册（Servlet 应用），order 为最高优先级附近。
- **热路径打满数据库**：Provider 没有缓存。框架不会替你缓存表配置和角色范围。

配方场景见 [多租户 SaaS](/recipes/multi-tenant)。
