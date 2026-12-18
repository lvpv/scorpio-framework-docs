---
title: dynamic
description: 参数化动态 SQL / DDL 构建器。只生成语句，不执行、无配置前缀。
---

## 何时引入 / 何时不要

**引入：** 运行期才知道表名与列，又必须参数化、标识符可校验。例如低代码列表、受控 DDL 草案。

**不要引入：** 表结构在编译期就固定。用 MyBatis Mapper。本模块没有 Spring 自动配置，也没有 `scorpio.dynamic.*`。

零 Boot。只依赖 core。

## 最小可运行

```xml
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-dynamic</artifactId>
</dependency>
```

没有 yml。调用方自己 `compile()`，再用 JDBC 或 MyBatis 执行编译结果。本模块不拿连接、不跑脚本。

```java
QuerySpec.Compiled query = QuerySpec.from("order_main")
        .mysql()
        .select("id", "status")
        .eq("tenant_id", tenantId)
        .orderBy("id", false)
        .limit(20)
        .compile();
```

`query.sql()` 使用 `?` 占位，值在 `query.params()`。缺省标识符引号是 ANSI 双引号，`mysql()` 改为反引号。

## 配置面

没有 `ScorpioDynamicProperties`。

不要发明 `scorpio.dynamic.enabled`。标识符策略、方言、是否执行，都在 API 调用点决定。

| 能力 | 入口 | 说明 |
|---|---|---|
| 查询 | `QuerySpec` | SELECT + WHERE + ORDER + LIMIT/OFFSET |
| 插入 | `InsertSpec` | 列与值都参数化 |
| 更新 | `UpdateSpec` | SET 与 WHERE 参数化 |
| 删除 | `DeleteSpec` | WHERE 参数化 |
| DDL | `DialectDdlBuilder` | 只生成语句。方言 `ANSI`、`MYSQL`。Oracle / SQL Server 未覆盖 |
| 标识符 | `SafeIdentifier` | 非法即 `IDENTIFIER_INVALID` |

函数投影只有白名单：`selectCount()`、`selectCastAsChar`、`selectDateFormat`。日期格式固定为 `%Y-%m-%d %H:%i:%s`（常量 `MYSQL_DATETIME_PATTERN`），调用方不能传入格式串。

## 主路径用法

过滤值一律占位。禁止把原始 SQL 片段拼进规格，除非你明确调用 `andRawPredicate` 注入租户、数据权限或逻辑删除谓词。那一行的责任在调用方：谓词字符串里不要再拼接用户输入。

空投影编译失败：`QUERY_EMPTY_PROJECTION`。超出构建器能力：`QUERY_UNSUPPORTED`。表名或列名不是合法标识符：`IDENTIFIER_INVALID`；不在你自己的允许名单：`IDENTIFIER_NOT_ALLOWED`。

DDL 用 `ColumnDef` + `ColumnType`。语句非法是 `DDL_INVALID`。动态表操作缺少租户上下文时 `TENANT_REQUIRED`——这是构建器在你要求租户谓词时的失败，不是 tenant 模块的拦截器。

空白判断用 `Objects`，不要引入 Spring `StringUtils`。本模块保持 core-only。

## SPI 与扩展

<StrategyLegend />

无 SPI。方言扩展就是新的构建调用，不注册 Bean。

## 与其它模块的配合

- 与 [mybatis](/modules/mybatis)、[tenant](/modules/tenant)、[datapermission](/modules/datapermission) 没有自动编排。你若把编译后的 SQL 交给 MyBatis 执行，后续拦截器仍可能改写；若用裸 JDBC，租户与行级条件必须在 `QuerySpec` 里写上。
- 不替代 [expression](/modules/expression)。公式不编译成 SQL。
- 不执行 [plugin](/modules/plugin) 的迁移计划。

## 常见失败

- **`IDENTIFIER_INVALID`**：表名带了引号、空格或点路径。先过 `SafeIdentifier.of`。
- **`QUERY_EMPTY_PROJECTION`**：忘了 `select`。
- **`QUERY_UNSUPPORTED`**：想要 JOIN、子查询或自定义函数。构建器不提供这些。
- **用户输入进了 `andRawPredicate`**：占位符没覆盖到的部分会被执行。把值放进参数列表。
- **找 `scorpio.dynamic` 配置不生效**：键不存在。行为只看代码。
- **生成了 Oracle DDL 却不像 Oracle**：`DialectDdlBuilder` 只覆盖 ANSI 与 MySQL 引号和常见类型。

能力域见 [持久化与租户](/domains/persistence)。
