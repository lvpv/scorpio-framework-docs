---
title: 文件治理档
description: library / ops 台账、配额与授权；path 档只做磁盘 URL
---

# 配方：文件治理档

`file` 的档位由 `profile` 决定，不要用「本地盘 / S3」代替档位。

| profile | 台账 | 典型用途 |
|---|---|---|
| `path` | 无 | 应用内或 Nginx 暴露的静态 URL |
| `object` / `transfer` | 无 | 对象或传输，仍无治理台账 |
| `library` / `ops` | 有 | 元数据、配额、授权、审计 |

`profile` 留空时：没有任何 Store → 解析为 `path`；已经有 Store → 启动失败，必须显式写成 `library` 或 `ops`。

## 目标架构

```text
上传
  → 扩展名白名单 + 危险黑名单 + 单文件大小
  → 字节落盘（base-path）或对象存储
  → library/ops：FileMetadataStore / FileBlobStore / 配额 / 授权
  → 短票或 PUBLIC 稳定 URL
下载
  → access=login 时由业务 HTTP 先验登录，再 readByKey
  → durable：下载审计可写 FileDownloadLogStore
```

`path` / `object` / `transfer` 不能带台账 Store，且 `governance` 必须是 false，否则 `FILE_PROFILE_MISCONFIGURED`。`profile` 留空且没有任何 Store 时会解析成 `path` 并把 governance 收成 false。已经有 Store 却没写 profile，同样失败。

`profile=library` 且七个 Store 一个都没有时，框架注册进程内台账并告警，重启即丢。`persistence=durable` 但仍是这份内存实现时，只 WARN，不会改成失败。`ops` 没有这套内存兜底，缺任一 Store 则 `FILE_STORE_REQUIRED`。

## 完整依赖清单

```xml
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-file</artifactId>
</dependency>
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-crypto</artifactId>
</dependency>
```

`file` 传递 `core`，加密桥接 `crypto`。短票 HMAC 为空时用进程级随机密钥，重启后旧票失效；生产应配置 `presign-hmac-secret`。

## 关键配置

path 档（无台账）：

```yaml
scorpio:
  file:
    enabled: true
    profile: path
    governance: false
    domain: https://files.example.com
    public-path-prefix: /files
    exposure: embedded
    access: none
    base-path: ./data/file
    max-file-size: 100MB
    allow-all-types: false
```

`domain` 在 path 档必填，形如 `scheme://host[:port]`，无路径、无尾斜杠。

library + 持久台账：

```yaml
scorpio:
  file:
    profile: library
    persistence: durable
    governance: true
    require-tenant: true
    max-tenant-bytes: 10GB
    public-content-path-prefix: /file/public
    presigned-url-ttl: 5m
    presign-hmac-secret: ${FILE_PRESIGN_SECRET}
    presign-hmac-secret-previous: ${FILE_PRESIGN_SECRET_PREVIOUS:}
    delete-grace-period: 7d
    multipart:
      active-timeout: 30m
      paused-retention: 7d
      max-parts: 10000
    audit:
      enabled: true
      preview-audit-enabled: false
      retention: 180d
```

`governance=false` 时跳过配额与占用汇总，library 下单文件上限与受众仍在。`require-tenant=true`（缺省）时，library/ops 没有租户上下文就拒绝。

## 关键 Java

生产 JDBC 台账要实现这七个接口。library 在一个都没有时用进程内兜底；ops 缺任一即启动失败：

- `FileMetadataStore`、`FileBlobStore`
- `FileGrantStore`、`FileUsageStore`
- `StorageConfigStore`、`FileUploadSessionStore`
- `FileDownloadLogStore`（审计开启时）

类型与大小在进入 Store 之前校验。危险扩展名（`jsp`、`html`、`svg`、`jar` 等）不可关。`allow-all-types=true` 只放开白名单，黑名单仍生效。

加密列不是文件模块的事。字段密文见 [字段加密落地](/recipes/field-crypto)。表格任务要能读写产物时，`profile` 必须是 `library` 或 `ops`，见 [异步导入导出](/recipes/excel-task)。

## 验收步骤

1. path 档上传一张 png，得到带 `domain` + `public-path-prefix` 的 URL，库中无文件台账表写入。
2. 上传 `.jsp` 或 `.html` 被拒绝。
3. 超过 `max-file-size` 失败；HTTP 层超限时是 413。
4. `profile=library` 且七个 Store 都没有：能启动，日志有进程内台账 WARN。`persistence=durable` 时再多一条「重启即丢」。`profile=ops` 且缺 Store：启动失败，`FILE_STORE_REQUIRED`。
5. 无租户上下文调用 library 上传，在 `require-tenant=true` 时被拒绝。
6. 短票在 `presigned-url-ttl` 之后失效；轮换期旧密钥仍能验过一个 TTL。

## 失败排查

| 现象 | 先看 |
|---|---|
| 有 Store 但启动失败 | `profile` 仍为空，或 path 档 `governance` 仍是 true |
| path 档启动失败 | `domain` 为空或带了路径 |
| 合法的 xlsx 被拒 | 不在 `allowed-types`，且 `allow-all-types=false` |
| 配额不生效 | `governance=false`，或 `max-tenant-bytes` 未按预期 |
| 重启后短票全失效 | `presign-hmac-secret` 为空，用了进程随机密钥 |
| excel task 启动失败 | file 档不是 `library`/`ops`，通道 `supportsTaskArtifacts()` 为 false |

## 模块深潜

- [file](/modules/file)
- [crypto](/modules/crypto)
- [excel](/modules/excel)
- [web](/modules/web)：请求体 413 与 `max-body-size` 是另一层限制
