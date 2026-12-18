---
title: expression
description: Aviator 沙箱与公式集。单表达式预算，trace 默认全关。
---

## 何时引入 / 何时不要

**引入：** 需要在服务端执行受控公式（临时表达式或带依赖的公式集），函数与变量必须白名单。

**不要引入：** 规则编排、流程引擎、或把任意 Java 代码交给用户。本模块只求值。数据查询走 SPI，公式本身不产生 SQL。

缺省 `enabled=true`，只依赖 core。

## 最小可运行

```xml
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-expression</artifactId>
</dependency>
```

```yaml
scorpio:
  expression:
    enabled: true
```

```java
expressionService.validate(text, scope);
Object value = expressionService.evaluate(text, scope, env);
```

文本与 AST 走同一条编译、校验、执行链。`validate` 不执行，给发布前预检。

## 配置面

前缀 `scorpio.expression`。九项加 trace 三项。`timeout` / `max-loop-count` / `max-stack-depth` 是**单条表达式**预算。万行重算要调用方自己切片，不要把预算放大到整批。

| 键 | 缺省 | 说明 |
|---|---|---|
| `enabled` | `true` | 总开关 |
| `max-length` | `2048` | 表达式字符上限 |
| `timeout` | `3s` | `Future.cancel(true)` 中断 |
| `max-loop-count` | `10000` | 单表达式循环上限 |
| `max-stack-depth` | `64` | 语法树深度 |
| `max-dependency-depth` | `3` | 公式依赖链。超出即失败 |
| `cache-max-size` | `2000` | 模块私有编译缓存，带命中计数 |
| `trace.enabled` | `false` | 生产只留六件元数据日志 |
| `trace.include-input` | `false` | 即使 trace 打开也不记输入 |
| `trace.include-output` | `false` | 即使 trace 打开也不记输出 |

trace 没有运行时热开关。要看输入输出，改配置并重启，且只在测试环境打开。

## 主路径用法

单表达式：`ExpressionService`。有依赖的一组字段：`FormulaSet` + `FormulaExecutionEngine`。`FormExpressionFacade` 面向表单场景，仍走同一沙箱。

执行模式在 `FormulaExecutionEngine.Mode`。依赖成环是 `EXPR_CYCLE`。未知变量 `EXPR_UNKNOWN_VARIABLE`，未知函数 `EXPR_UNKNOWN_FUNCTION`。超时 `EXPR_TIMEOUT`。

内置函数在启动期注册。业务纯函数实现 `FormulaFunctionProvider`：`namespace()` + `definitions()` + `invoke`。禁止网络、文件、数据库。需要数据时用 `LookupDataProvider` / `AggregateDataProvider`。函数码全局唯一，形态是 `namespace:functionCode`。冲突在启动期失败（`EXPR_FUNCTION_CONFLICT`），注册前先去掉同名函数，不要在运行期往引擎里加函数。

Lookup 请求只有 `objectCode`、`fieldCode`、`condition`。Aggregate 只有 `relationCode`、`fieldCode`、`aggregateFn`（SUM/COUNT/AVG/MAX/MIN）。实现方必须自己做租户与行级权限，并做返回值脱敏。框架不接受公式里的 SQL。

## SPI 与扩展

<StrategyLegend />

<SpiCard name="FormulaFunctionProvider" strategy="S-Degrade" when="不扩展函数则只有内置集。纯函数、只在启动期注册、命名空间内短名唯一。" />
<SpiCard name="LookupDataProvider" strategy="S-Fail" when="公式用了 LOOKUP 但没有 Provider 时求值失败（EXPR_PROVIDER_MISSING）。不用该能力可以不注册。" />
<SpiCard name="AggregateDataProvider" strategy="S-Fail" when="公式用了聚合但没有 Provider 时同样失败。不用可以不注册。" />

数据不在本模块落库。调用方传入变量环境与公式定义。

## 与其它模块的配合

- 不依赖 web、mybatis、cache。编译缓存是模块私有，不要改成 cache 注解。
- 行级权限与脱敏不自动发生。Lookup / Aggregate 实现里调用已经套好 [datapermission](/modules/datapermission) 与脱敏的业务查询。
- 规则是否启用、公式版本发布，不在本模块。

## 常见失败

- **`EXPR_FUNCTION_CONFLICT`**：自定义函数与内置或其他 Provider 重名。调整 namespace，或在注册前移除冲突项。
- **`EXPR_TIMEOUT` / 深度超限**：单条预算不够。先拆公式，不要把 `timeout` 调成分钟级去兜批处理。
- **`EXPR_CYCLE`**：依赖深度超过 `max-dependency-depth`（缺省 3）或成环。
- **`EXPR_PROVIDER_MISSING`**：公式引用了查找/聚合，容器里没有对应 SPI。
- **trace 里看到了证件号**：`trace.include-input=true`。生产保持三级全关。
- **缓存不刷新**：编译缓存键含函数集版本、变量白名单指纹和超时/循环/栈配置。改了函数集才会换代；只改 env 的值不会重新编译。

能力域见 [表达式与翻译](/domains/expression-trans)。
