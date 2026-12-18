---
title: excel
description: scorpio-framework-excel 模块深潜
---

同步读写和异步任务是两档。`profile=sync`（默认）在请求线程里写出、读入。`profile=task` 把导入导出放进任务表，由工作线程认领，产物经 `ExcelFileChannel` 落地。领域地图见 [文件与表格](/domains/file-excel)。

## 何时引入 / 何时不要

**引入：** 接口要下载 xlsx、上传表格并按行校验，或大表不能占住 HTTP 线程。

**不要引入：** 只导出 CSV 字符串。本模块依赖表格引擎，任务档还要文件落点。`enabled=false` 不装配门面和任务链。

已删除且出现即启动失败的键：`mask-enabled`、`permission-enabled`、`batch-import-enabled`、`simple-mode`、`endpoint-enabled`。原因码 `EXCEL_LEGACY_KEY_FORBIDDEN`。

## 场景

- 几百行当场下载：`sync`。`ExcelService.write` 直接写 `OutputStream`。行数超过 `sync-export-row-threshold`（默认 1 万）失败，提示改阈值或改 `task`。硬顶是 `max-export-rows`（默认 100 万），两档都生效。
- 管理端小批量导入：`sync` 的 `importData`。超过 `max-import-rows`（默认 5 万）失败。批大小 `batch-import-size`（默认 200）既是交给 `ExcelImportHandler` 的批，也是任务取消的边界。
- 十万行导出：`profile=task`。`ExcelTaskService.submitExport` 返回任务号，调用方轮询 `getTask`。产物用 `presignResult`。
- 大文件导入：先把 xlsx 放进 [file](/modules/file) 的 library/ops，再 `submitImport`。错误行进错误报告，`presignErrorReport` 下载。
- 未知列表头：默认 `unknown-column-strategy=ignore`。改 `error` 则表头对不上即失败。
- 列要脱敏：`@ExcelColumn(maskType="PHONE")`。脱敏服务不可用或失败时整次导出拒绝，`EXCEL_MASK_REQUIRED`，不会写出明文。
- 演示任务：不提供 `ExcelTaskStore` 时，task 档注册 `InMemoryExcelTaskStore` 并 WARN。重启丢任务。生产用自己的 Store。没有可写产物的通道时启动失败，内存 Store 不能代替文件通道。

sync 档不装配任务线程、不要求 file。task 档若 classpath 上有 file，其 `profile` 必须是 `library` 或 `ops`。

## 最小可运行

同步：

```yaml
scorpio:
  excel:
    enabled: true
    profile: sync
    max-import-rows: 50000
    batch-import-size: 200
    sync-export-row-threshold: 10000
    max-export-rows: 1000000
    unknown-column-strategy: ignore
```

任务：

```yaml
scorpio:
  excel:
    enabled: true
    profile: task
    task-retention: 24h
    batch-import-size: 200
  file:
    profile: library
```

```xml
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-excel</artifactId>
</dependency>
```

`profile` 只接受 `sync` 和 `task`，空白按 sync。其它值 `EXCEL_PROFILE_INVALID`。

## 配置面

前缀 `scorpio.excel`。

| 键 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `enabled` | boolean | `true` | `false` 不装配门面与任务链 |
| `profile` | string | `sync` | `sync` 或 `task` |
| `max-import-rows` | int | `50000` | 导入行上限，超过 `EXCEL_ROW_LIMIT_EXCEEDED` |
| `batch-import-size` | int | `200` | handler 批大小；任务取消和进度的批次边界 |
| `sync-export-row-threshold` | int | `10000` | 仅同步写出。超过 `EXCEL_SYNC_EXPORT_LIMIT` |
| `max-export-rows` | int | `1000000` | 同步和任务共用的导出行硬顶 |
| `task-retention` | duration | `24h` | 任务保留。过期由轮询标过期并清理产物 |
| `unknown-column-strategy` | string | `ignore` | `ignore` 或 `error` |

## 主路径用法

同步导出、导入：

```java
excelService.write(response.getOutputStream(), OrderRow.class, rows);

ExcelService.ImportResult result = excelService.importData(input, columns, orderImportHandler);
byte[] template = excelService.generateTemplate(columns, rules, "订单导入");
```

行类型用注解：

```java
@ExcelExport
public class OrderRow {
    @ExcelColumn(value = "订单号", order = 1, longText = true)
    private Long id;

    @ExcelColumn(value = "手机", order = 2, maskType = "PHONE")
    private String mobile;

    @ExcelColumn(value = "状态", order = 3, dictType = "order_status")
    private String status;
}
```

`longText=true` 时按文本写出，避免表格把长整型改成科学计数。Long / BigInteger 即使不标也会按文本写出。字典列需要 `ExcelDictProvider`。没有提供者时字典列保持原值。

导入处理器按批返回行级错误，单行失败不打断同批其它行：

```java
@Component
public class OrderImportHandler implements ExcelImportHandler {
    @Override
    public String code() {
        return "order-import";
    }

    @Override
    public List<ExcelRowError> handle(ExcelImportContext context, List<ExcelImportRow> batch) {
        return batch.stream()
                .map(this::check)
                .filter(Objects::nonNull)
                .toList();
    }
}
```

导出数据源内部要自己做租户和数据权限。框架只按 `code()` 找到已注册的 Bean：

```java
@Component
public class OrderExcelDataSource implements ExcelDataSource {
    @Override
    public String code() {
        return "order-export";
    }

    @Override
    public List<ExcelColumnDefinition> definition() {
        return columns;
    }

    @Override
    public void export(ExcelQueryContext context, ExcelRowSink sink) {
        for (OrderRow row : orderQuery.list(context)) {
            sink.write(Map.of("id", row.getId(), "mobile", row.getMobile()));
        }
    }
}
```

任务：

```java
String taskId = excelTaskService.submitExport(
        tenantId, userId, "order-export", columns, query, "订单", "orders.xlsx");
String importId = excelTaskService.submitImport(
        tenantId, userId, "order-import", sourceFileId, columns, null, null);
ExcelTask task = excelTaskService.getTask(tenantId, userId, taskId);
excelTaskService.cancel(tenantId, userId, taskId);
String url = excelTaskService.presignResult(tenantId, userId, taskId);
```

`getTask` 核对租户和用户，对不上是 `EXCEL_TASK_NOT_FOUND`。取消只打标记，执行线程在批次边界变成 `CANCELED`。状态由 Store 以 CAS 推进：`PENDING` 到 `RUNNING`，再进入 `SUCCESS` / `PARTIAL` / `FAILED` / `CANCELED`。

轮询线程会捞心跳超时的 `RUNNING` 和创建过久仍 `PENDING` 的任务。保留期外标过期并 `deleteArtifact`。

## SPI 与扩展

<StrategyLegend />

<SpiCard name="ExcelTaskStore" strategy="S-Default" when="仅 task 档。未提供时注册 InMemoryExcelTaskStore 并 WARN，重启即丢。若运行期 Store 缺失，启动检查仍是 EXCEL_TASK_STORE_REQUIRED。" />
<SpiCard name="ExcelFileChannel" strategy="S-Fail" when="task 档必须 supportsTaskArtifacts=true。只有同步占位通道时 EXCEL_FILE_CHANNEL_REQUIRED。file 的 library/ops 会桥接 FileServiceExcelChannel。" />
<SpiCard name="ExcelImportHandler" strategy="S-Fail" when="导入时按 code 查找。未注册 EXCEL_IMPORT_HANDLER_NOT_FOUND。code 空或重复 EXCEL_DUPLICATE_HANDLER。" />
<SpiCard name="ExcelDataSource" strategy="S-Fail" when="导出时按 code 查找。未注册 EXCEL_DATA_SOURCE_NOT_FOUND。code 重复 EXCEL_DUPLICATE_DATA_SOURCE。实现内部执行租户与数据权限。" />
<SpiCard name="ExcelDictProvider" strategy="S-Degrade" when="有 dictType 的列才需要。缺席时不翻译，导出不因此失败。" />
<SpiCard name="ExcelMasker" strategy="S-Fail" when="列上 maskType 非空则必须成功。crypto 在场时由桥提供。缺席或失败 EXCEL_MASK_REQUIRED。" />

`ExcelTaskProgressListener` 可选，用于把进度推到界面。没有监听器时进度仍写在任务行上。

## 与其它模块的配合

- [file](/modules/file）：sync 不依赖它。task 在 file 在场时要求 `scorpio.file.profile=library|ops`，否则 `EXCEL_FILE_PROFILE_REQUIRED`。通道读源、发布产物、预签名、删除，excel 不直接依赖存储 SDK。
- [crypto](/modules/crypto) 提供列脱敏。没有 mask 列可以不引入 crypto。
- [tenant](/modules/tenant）：`submit*` 和 `getTask` 的 `tenantId` 由调用方传入。数据源 SPI 里继续用租户上下文过滤行，任务表的租户边界不能代替查询条件。
- [id](/modules/id) 不负责任务号。行主键仍可用 `ASSIGN_ID`。
- 字段权限不在 `@ExcelColumn` 上裁剪。谁能导出由业务接口决定。

## 常见失败

| 现象 | 原因码 | 处理 |
|---|---|---|
| 启动失败 | `EXCEL_LEGACY_KEY_FORBIDDEN` | 删除五个旧键，只留 `profile` |
| 启动失败 | `EXCEL_PROFILE_INVALID` | 只写 `sync` 或 `task` |
| 启动失败 | `EXCEL_CONFIG_INVALID` | `unknown-column-strategy` 只接受 `ignore` / `error` |
| task 起不来 | `EXCEL_FILE_CHANNEL_REQUIRED` | 提供能读写产物的通道。引入 file 且 profile 为 library 或 ops |
| task 起不来 | `EXCEL_FILE_PROFILE_REQUIRED` | 把 file 从 path 改成 library/ops |
| task 起不来 | `EXCEL_TASK_STORE_REQUIRED` | 内存 Store 没挂上时才会看到。检查是否被排除自动配置 |
| 同步导出中断 | `EXCEL_SYNC_EXPORT_LIMIT` | 调大 `sync-export-row-threshold`，或改 `profile=task` |
| 导出被硬顶 | `EXCEL_EXPORT_ROW_LIMIT_EXCEEDED` | 调大 `max-export-rows` 或缩小查询 |
| 导入被拒绝 | `EXCEL_ROW_LIMIT_EXCEEDED` | 调大 `max-import-rows` 或改 task |
| 表头不符 | `EXCEL_HEADER_MISMATCH` | 用模板下载的表头，或策略改回 `ignore` |
| 处理器找不到 | `EXCEL_IMPORT_HANDLER_NOT_FOUND` / `EXCEL_DATA_SOURCE_NOT_FOUND` | `code()` 与提交参数一致，Bean 要被扫描到 |
| code 冲突 | `EXCEL_DUPLICATE_HANDLER` / `EXCEL_DUPLICATE_DATA_SOURCE` | 每个 code 只留一个 Bean |
| 脱敏失败 | `EXCEL_MASK_REQUIRED` | 引入 crypto，或去掉该列 `maskType` |
| 文件不是表格 | `EXCEL_FILE_TYPE_INVALID` | 仅 xlsx/xls |
| 查任务 失败 | `EXCEL_TASK_NOT_FOUND` | 租户或用户与提交时不一致 |
| 任务没有列 | `EXCEL_COLUMN_SNAPSHOT_REQUIRED` / `EXCEL_COLUMNS_REQUIRED` | 提交时带上列定义 |
| 重启后任务没了 | 用的是内存 Store | 看 WARN，改成 JDBC `ExcelTaskStore` |
| 取消没立刻停 | 设计如此 | 当前批次结束后才 `CANCELED`。批大小见 `batch-import-size` |

## 对照示例

身份示例的小表导出保持 `sync`。导入用户这类可能上万行的操作用 `task`，源文件先上传到 file library，再提交 `handlerCode`。
