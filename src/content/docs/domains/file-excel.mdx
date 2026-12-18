---
title: 文件与表格
description: 文件档位与同步 / 任务导入导出
---

# 文件与表格

涉及：[file](/modules/file)、[excel](/modules/excel)、[crypto](/modules/crypto)。

文件档位是 `path` / `object` / `transfer` / `library` / `ops`，不是「本地还是 S3」这一个开关。前三档没有治理台账。`library` 与 `ops` 才有元数据、配额和授权。`profile` 留空时：无 Store 解析为 `path`；已有 Store 则启动失败，必须写明 `library` 或 `ops`。

excel 缺省 `sync`。`task` 要可写产物的 `ExcelFileChannel`。接 file 时，file 档必须是 `library` 或 `ops`。未提供 `ExcelTaskStore` 会注册内存实现并告警，重启丢任务。

## 推荐坐标

| 形态 | 坐标 | 配置要点 |
|---|---|---|
| 静态 URL | `file` | `profile=path`，`domain` 必填，`access=none` 或 `login` |
| 治理台账 | `file` + `crypto` | `profile=library`，`persistence=durable`，Store 齐套，`presign-hmac-secret` 显式配置 |
| 小表导入导出 | `excel` | `profile=sync`，行数超过 `sync-export-row-threshold` 会失败 |
| 异步任务 | `excel` + `file` | `excel.profile=task`，`file.profile=library` 或 `ops`，生产使用持久 `ExcelTaskStore` |

配方：[文件治理档](/recipes/file-governance)、[异步导入导出](/recipes/excel-task)。

## 反模式

- 用 `allow-all-types=true` 关掉危险扩展名。黑名单不可关，`html` / `svg` / `jsp` 仍拒绝。
- path 档不写 `domain`，或把路径写进 domain。domain 只有 `scheme://host[:port]`。
- `presign-hmac-secret` 留空上生产。密钥是进程随机的，重启后短票全失效。
- excel task 配 `file.profile=path`。通道不能承接任务产物。
- 任务提交之后改列定义，指望正在跑的任务跟着变。执行只用提交时的列快照。
- 把已删除的 `simple-mode`、`endpoint-enabled` 写回 yml。出现即启动失败。
