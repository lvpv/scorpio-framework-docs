---
title: trans
description: 字典标签与展示名批量翻译。无租户不得写成租户 1。
---

## 何时引入 / 何时不要

**引入：** 接口返回前要把字典值、用户/部门 id 换成展示名，并避免逐条查询。

**不要引入：** 前端拿全量字典自己翻；或需要在 SQL 里 join 出名称（那是查询模型，不是展示翻译）。

缺省 `enabled=true`。引入即可翻译。`enabled=false` 时自动配置不进入，翻译切面不注册。原因枚举里的 `TRANS_NOT_ENABLED` 当前路径不会抛出。

## 最小可运行

```xml
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-trans</artifactId>
</dependency>
```

```yaml
scorpio:
  trans:
    enabled: true
    unknown-value-policy: KEEP_VALUE
    tenant-isolation: false
```

```java
@Translate
public class OrderView {
    private String status;

    @TranslateField(dictType = "order_status", target = "statusLabel")
    private String statusLabel;

    @TranslateField(type = "user", target = "creatorName")
    private Long creatorId;
}

@TranslateResult
@GetMapping("/orders/{id}")
public OrderView detail(@PathVariable Long id) {
    return orders.detail(id);
}
```

`dictType` 与 `type` 二选一。都空且源字段是枚举时走枚举直译。`target` 为空时：字段名以 Id/Code 结尾则换成 Name，否则追加 Name。

## 配置面

前缀 `scorpio.trans`。

| 键 | 缺省 | 说明 |
|---|---|---|
| `enabled` | `true` | 总开关 |
| `cache-ttl` | `5m` | 受管缓存与进程内 Map 共用 |
| `unknown-value-policy` | `KEEP_VALUE` | 模块级，无字段级覆盖 |
| `placeholder-text` | `未知` | 仅 `PLACEHOLDER` 使用 |
| `strict-provider-errors` | `false` | `false`：Provider 异常记 warn，本批走未知值策略。`true`：抛 `TRANS_PROVIDER_FAILED` |
| `max-batch-size` | `1000` | 批查分片上限 |
| `max-depth` | `3` | 顶层 depth=0，超过则停止该分支，同层其他字段仍翻 |
| `tenant-isolation` | `false` | `true` 且无线程租户：不查 Provider、不读写缓存，字段走未知值策略 |

`unknown-value-policy`：

| 值 | 未知时 |
|---|---|
| `KEEP_VALUE` | 保留原值 |
| `NULL` | 单值写成 null，不是空串 |
| `EMPTY` | 空串 |
| `PLACEHOLDER` | `placeholder-text` |

## 主路径用法

`@TranslateResult` 先拆 `ActionResult.data`，再翻 `PageResult`、`Iterable` 和带 `@Translate` 的对象。拆完仍不认识则 warn，不抛。

`@Translate` 只回填可变 class。record 遇到后 warn 并跳过，不做 `Field.set`。嵌套只进入字段类型或集合元素带 `@Translate` 的对象。不做 ORM 拦截翻译。

字典：多个 `DictLabelProvider` 按 `@Order` 升序。同一值先返回非空标签的胜出，未命中的值交给下一个。请实现 `labelsOf`；只实现 `labelOf` 时，装配期告警一次，批查退化为逐条。

展示名：`DisplayNameProvider.type()` 对应 `@TranslateField.type`。同一 type 多个 Bean 启动失败（`TRANS_PROVIDER_TYPE_CONFLICT`）。

`joinSeparator` 非空表示多值。`maskType` 非空时脱敏必须成功，否则 `TRANS_MASK_REQUIRED`，不回落明文。本模块不做字段权限判断。

`tenantId == null` 表示无租户。Provider 不得改写成 `1`。`tenant-isolation=false` 时无租户走 GLOBAL 段，缓存键也是 GLOBAL，不是租户 1。

字典变更发布 `DictChangedEvent`（`dictType` 可空表示全量）让缓存失效。有 [cache](/modules/cache) 的 `CacheClient` 时用 `CacheClientTransCache`，否则进程内 `InProcessTransCache`。

## SPI 与扩展

<StrategyLegend />

<SpiCard name="DictLabelProvider" strategy="S-Degrade" when="可注册多个。没有对应 dictType 的实现时，该字段走未知值策略。" />
<SpiCard name="DisplayNameProvider" strategy="S-Degrade" when="按 type 唯一。缺席则该 type 无法翻译。" />
<SpiCard name="TransMasker" strategy="S-Degrade" when="只有写了 maskType 才需要。失败不允许回落明文。" />
<SpiCard name="TransCache" strategy="S-Default" when="无 CacheClient 时用进程内 Map，TTL 仍是 cache-ttl。" />

excel 侧可把字典适配为 `ExcelDictProvider`（`TransDictProviderAdapter`），导入校验与下拉共用 `allLabels`。

## 与其它模块的配合

- 只强制依赖 core。cache 在场则翻译缓存走受管通道，不在场不失败。
- 与 [tenant](/modules/tenant) 配合时，把 `tenant-isolation` 设为 true，避免无上下文误用 GLOBAL 段。
- 脱敏类型若来自 [crypto](/modules/crypto) 的策略表，类型码必须已注册；重复类型在 crypto 侧是 `DESENSITIZE_DUPLICATE`。
- 不替代 [datapermission](/modules/datapermission)。翻译发生在返回值上，不改 SQL。

## 常见失败

- **标签恒为原值**：策略是 `KEEP_VALUE`，且 Provider 返回 null。先确认 Bean 注册与 `dictType` 字符串。
- **无租户时全部变成「未知」**：`tenant-isolation=true` 但线程没有租户。这是配置语义，不是 Provider 坏了。
- **启动 `TRANS_PROVIDER_TYPE_CONFLICT`**：两个展示名 Provider 用了同一个 `type()`。
- **`TRANS_FIELD_CONFIG_CONFLICT`**：`dictType` 与 `type` 同时有值或数据源无法唯一确定。
- **record 字段没有 Name**：`@Translate` 不回填 record。改成可变 class，或在业务里自己组装。
- **深度到 4 层没翻**：`max-depth` 缺省 3（顶层再加 3 层）。
- **脱敏后仍见明文**：`maskType` 为空。非空且脱敏失败时应看到 `TRANS_MASK_REQUIRED`，而不是明文。

能力域见 [表达式与翻译](/domains/expression-trans)。
