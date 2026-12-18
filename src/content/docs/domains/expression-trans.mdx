---
title: 表达式与翻译
description: 沙箱公式与批量展示名
---

# 表达式与翻译

涉及：[expression](/modules/expression)、[trans](/modules/trans)。

两者都只依赖 core，可以单独引入。expression 求值，不编排规则，不落公式表。trans 翻译返回值，不改 SQL，不做 ORM 拦截。

表达式的超时、循环次数、栈深是**单条**预算。trace 三级缺省全关，没有热开关。翻译的未知值策略是模块级的，缺省 `KEEP_VALUE`。`tenantId == null` 不得写成 `1`。

## 推荐坐标

| 形态 | 坐标 | 配置要点 |
|---|---|---|
| 临时公式 | `expression` | 默认预算即可。`ExpressionService.evaluate` |
| 带依赖的字段公式 | `expression` | `FormulaSet`，`max-dependency-depth` 缺省 3 |
| 跨对象取值 | 再实现 Lookup / Aggregate | 实现里自己做租户、行级权限和脱敏 |
| 字典与展示名 | `trans` | `@Translate` + `@TranslateResult`。优先实现 `labelsOf` |
| 多租户翻译 | `trans` + `tenant` | `tenant-isolation=true`，无租户则不查不缓存 |
| 翻译走 Redis | `trans` + `cache` | TTL 仍看 `scorpio.trans.cache-ttl` |

## 反模式

- 在公式文本里写 SQL，指望 `QuerySpec` 或 datapermission 去解析。LOOKUP 只有 objectCode / fieldCode / condition。
- 运行期往 Aviator 注册函数。函数只在启动期进入，重名即 `EXPR_FUNCTION_CONFLICT`。
- 把 `timeout` 调到分钟级去做万行重算。调用方按批切片。
- 生产打开 `trace.include-input`。输入里会有业务字段。
- 用 record 装 `@Translate` 还期待回填。record 会被跳过。
- `dictType` 与 `type` 同时写在一个字段上。数据源必须且只能有一种。
- `maskType` 已写，脱敏失败仍返回明文。框架会以 `TRANS_MASK_REQUIRED` 拒绝。
