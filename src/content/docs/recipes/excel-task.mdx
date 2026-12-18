---
title: 异步导入导出
description: excel profile=task，列快照、任务库与可写文件通道
---

# 配方：异步导入导出

小表用缺省 `profile=sync`，在请求线程里读写。超过同步写出阈值，或需要进度、取消、断点恢复时，改 `profile=task`。

任务执行只用**提交当时的列快照**。之后改数据源定义，不影响已提交任务。

## 目标架构

```text
提交
  → ExcelTaskService.submitImport / submitExport
  → ExcelTaskStore 记下 handler 或 dataSource code、列快照、规则
执行
  → 固定 2 个工作线程 + 30s 轮询 recoverOnce
  → ExcelImportHandler 按批消费（单行失败不阻断）
  → ExcelFileChannel 读源、发布产物
清理
  → task-retention 到期后 cleanExpiredOnce
```

没有 `ExcelTaskStore` 时，task 档会注册 `InMemoryExcelTaskStore` 并打 WARN。进程重启任务丢失。生产要自己的持久 Store。

同步占位通道 `supportsTaskArtifacts()==false`。task 档因此 **S-Fail**（`EXCEL_FILE_CHANNEL_REQUIRED`）。接 file 模块时，`scorpio.file.profile` 必须是 `library` 或 `ops`。

## 完整依赖清单

```xml
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-excel</artifactId>
</dependency>
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-file</artifactId>
</dependency>
```

excel 不硬依赖 file，但 task 档必须有一个 `supportsTaskArtifacts()` 为 true 的 `ExcelFileChannel`。file 在 `library`/`ops` 时由装配桥接。字典可复用 [trans](/modules/trans) 的 `TransDictProviderAdapter`，或自写 `ExcelDictProvider`。

## 关键配置

```yaml
scorpio:
  excel:
    enabled: true
    profile: task
    max-import-rows: 50000
    batch-import-size: 200
    sync-export-row-threshold: 10000
    max-export-rows: 1000000
    task-retention: 24h
    unknown-column-strategy: ignore
  file:
    profile: library
    persistence: durable
```

已删除且出现即启动失败的键：`mask-enabled`、`permission-enabled`、`batch-import-enabled`、`simple-mode`、`endpoint-enabled`。

`unknown-column-strategy` 只接受 `ignore`（缺省）或 `error`。导入超过 `max-import-rows` 失败。同步导出超过 `sync-export-row-threshold` 失败，并提示改上限或改 task。`max-export-rows` 对同步和任务都生效。

## 关键 Java

```java
@Component
class OrderImportHandler implements ExcelImportHandler {
    @Override
    public String code() {
        return "order-import";
    }

    @Override
    public List<ExcelRowError> handle(ExcelImportContext context, List<ExcelImportRow> batch) {
        return orders.ingest(context, batch); // null 元素表示该行成功
    }
}
```

提交导入：

```java
String taskId = excelTaskService.submitImport(
        tenantId, userId, "order-import", sourceFileId, columns, rules, params);
```

`handlerCode`、列快照、`sourceFileId` 缺一不可。导出用 `submitExport(tenantId, userId, dataSourceCode, columns, ...)`；`columns` 为空时，在提交当下冻结 `ExcelDataSource.definition()`。

取消与进度以 `batch-import-size` 为边界。轮询线程名 `scorpio-excel-task-poller`：每 30 秒 `recoverOnce`（挂起超过约 60 秒的 PENDING、约 5 分钟无更新的 RUNNING），每 120 拍清理过期任务。

## 验收步骤

1. `profile=sync` 导出超过 `sync-export-row-threshold` 失败，提示改 task。
2. 改为 `task` 且 file 仍是 `path`：启动失败，要求 `library` 或 `ops`。
3. file 改为 `library` 后启动成功。日志里 taskStore 不是「无」。未自备 Store 时能看到 InMemory 的 WARN。
4. `submitImport` 返回任务号；工作线程按批调用 `order-import`；错误行进入错误报告，其他行继续。
5. 提交后修改 handler 的列定义，已在跑的任务仍用快照。
6. 进程在 RUNNING 中被杀掉（持久 Store）：恢复后轮询把任务重新拉起。内存 Store 则任务消失。
7. 超过 `task-retention` 的任务被清理，产物经通道 `deleteArtifact`。

## 失败排查

| 现象 | 先看 |
|---|---|
| `EXCEL_TASK_STORE_REQUIRED` | task 档最终仍没有 Store（内存 Bean 未注册成功） |
| `EXCEL_FILE_CHANNEL_REQUIRED` | 只有同步占位通道 |
| `EXCEL_FILE_PROFILE_REQUIRED` | 接了 file，但 profile 不是 library/ops |
| `EXCEL_COLUMN_SNAPSHOT_REQUIRED` | 导入没传列，或导出既没列也没有数据源定义 |
| `EXCEL_IMPORT_HANDLER_NOT_FOUND` | `code()` 与 `submitImport` 的 handlerCode 不一致 |
| `EXCEL_CONFIG_INVALID` | `unknown-column-strategy` 不是 ignore/error，或用了已删除的旧键 |
| 重启后任务没了 | 正在用 `InMemoryExcelTaskStore` |
| 未知列表头直接失败 | 策略被改成 `error` |

## 模块深潜

- [excel](/modules/excel)
- [file](/modules/file)
- [trans](/modules/trans)：字典标签可桥到导入校验
- 配方 [文件治理档](/recipes/file-governance)
