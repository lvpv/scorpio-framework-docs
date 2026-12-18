---
title: file
description: scorpio-framework-file 模块深潜
---

对象怎么放、台账记不记，由 `profile` 决定。`path` / `object` / `transfer` 没有台账。`library` / `ops` 才有受众、配额和七个 Store。台账记在进程里还是数据库里，由 `persistence` 的 `ephemeral` / `durable` 决定。配方见 [文件治理档](/recipes/file-governance)，领域地图见 [文件与表格](/domains/file-excel)。

## 何时引入 / 何时不要

**引入：** 上传图片或附件，要校验类型和大小，或要按租户记账、发短票、做分片。

**不要引入：** 业务只在自己的表里存一个外部 URL，从不读盘。本模块不提供通用文件管理 HTTP。平台的上传接口自己调用 `FileService`。

`enabled=false` 时不装配门面。已删除的键 `simple-mode`、`endpoint-enabled` 一旦出现，启动即 `FILE_LEGACY_KEY_FORBIDDEN`。

## 场景

- 站点资源、可重启的公开 URL：`profile=path`。`put` 落本地盘，返回 `domain + public-path-prefix + objectKey`。不读租户、不写台账。命令里禁止带 `audience`、`role`、`businessType`、`businessId`。
- 只要对象存储、不要文件行：`profile=object` 或 `transfer`。这三档都是 path-like：不能同时存在任一台账 Store，也不能 `governance=true`。
- 业务附件：`profile=library`。`upload` 写元数据，默认同租户、同摘要、同大小复用 Blob，新的 `fileId`。受众默认 `PRIVATE`。
- 运维档：`profile=ops`。Store 必须齐，不会自动补进程内台账。
- 演示会重启即丢：`profile=library` 且不注册 JDBC Store。装配放入 `InMemoryFileLedger`（`ephemeral`）并 WARN。
- 生产台账：`persistence=durable`，七个 Store 全部由业务 JDBC 实现。若仍是进程内实现，启动只 WARN「重启即丢」，不会假装已经落库。
- 配额：`governance=true`（library/ops 默认）时检查租户总容量 `max-tenant-bytes`。`governance=false` 跳过配额和占用汇总，单文件上限和受众照旧。
- 公开读：上传时显式 `FileAudience.PUBLIC`。稳定路径是公开前缀、文件号、`content` 三段。`TENANT` 只给本租户登录成员。
- Excel 大表：任务档要求本模块是 `library` 或 `ops`，见 [excel](/modules/excel)。

`profile` 留空：没有任何台账 Store 时解析为 `path`，并把 `governance` 收成 `false`。已经有任一 Store 却没写 profile，启动 `FILE_PROFILE_MISCONFIGURED`，必须显式写 `library` 或 `ops`。

## 最小可运行

path：

```yaml
scorpio:
  file:
    enabled: true
    profile: path
    domain: http://127.0.0.1:8080
    public-path-prefix: /files
    exposure: embedded
    access: none
    base-path: ./data/file
    max-file-size: 100MB
```

library，进程内台账：

```yaml
scorpio:
  file:
    enabled: true
    profile: library
    persistence: ephemeral
    governance: true
    require-tenant: true
    max-file-size: 100MB
    max-tenant-bytes: 10GB
```

```xml
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-file</artifactId>
</dependency>
```

path 的 `domain` 必须是 `http(s)://host[:port]`，没有路径、没有尾斜杠。缺了是 `FILE_DOMAIN_REQUIRED`。`access=login` 不能和 `exposure=embedded` 同时用：登录门由业务 HTTP 来做，静态映射本身验不了登录。

## 配置面

前缀 `scorpio.file`。

| 键 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `enabled` | boolean | `true` | 总开关 |
| `profile` | string | 空 | `path` / `object` / `transfer` / `library` / `ops`。空则按有没有 Store 解析 |
| `persistence` | string | `ephemeral` | 仅 library/ops。`ephemeral` 进程内；`durable` 要求 JDBC Store |
| `governance` | boolean | `true` | `false` 跳过配额与占用汇总。path 档必须为 false（空 profile 解析成 path 时会改掉） |
| `require-tenant` | boolean | `true` | library/ops 无租户上下文则 `FILE_TENANT_REQUIRED` |
| `allow-all-types` | boolean | `false` | `true` 放开扩展名白名单。危险黑名单仍在 |
| `domain` | string | 空 | path 档必填的对外源 |
| `public-path-prefix` | string | `/files` | path URL 前缀 |
| `public-content-path-prefix` | string | `/file/public` | library 公开读前缀 |
| `exposure` | string | `embedded` | `embedded` 应用内映射；`external` 交给 Nginx/CDN |
| `access` | string | `none` | `none`：URL 即可读。`login`：业务门验过再 `readByKey` |
| `max-file-size` | string | `100MB` | 单文件上限。governance 关闭也生效 |
| `max-tenant-bytes` | string | `10GB` | 仅 governance 打开时的租户容量 |
| `allowed-types` | list | jpg、jpeg、png、gif、webp、pdf、office、txt、csv、zip、dmg | `allow-all-types=false` 时生效 |
| `dangerous-types` | list | jsp、php、exe、html、js、svg、jar 等 | 不可关 |
| `presigned-url-ttl` | duration | `5m` | 短票默认寿命 |
| `presign-hmac-secret` | string | 空 | 空则进程级随机，重启后旧票失效 |
| `presign-hmac-secret-previous` | string | 空 | 轮换重叠一个 TTL |
| `delete-grace-period` | duration | `7d` | 删除宽限 |
| `multipart.active-timeout` | duration | `30m` | 分片活跃超时 |
| `multipart.paused-retention` | duration | `7d` | 暂停会话保留 |
| `multipart.max-parts` | int | `10000` | 分片数上限 |
| `audit.enabled` | boolean | `true` | 下载审计 |
| `audit.audit-exempt-types` | list | 空 | 免审计扩展名 |
| `audit.preview-audit-enabled` | boolean | `false` | 预览是否记审计 |
| `audit.retention` | duration | `180d` | 下载日志留存 |
| `base-path` | string | 空 | 本地根。空则用 `local-storage-path` |
| `local-storage-path` | string | `./data/file` | `base-path` 为空时的根 |

S3 配置行在 `StorageConfigStore`，不在这份 yml。类型为 S3 但 classpath 没有 AWS SDK 时，`FILE_S3_SDK_REQUIRED`。

## 主路径用法

path：

```java
FilePutResult saved = fileService.put(FileUploadCommand.builder()
        .originalName("cover.png")
        .stream(input)
        .contentType("image/png")
        .instantUploadEnabled(true)
        .build());
String url = saved.url();
InputStream again = fileService.readByKey(saved.objectKey());
```

library：

```java
FileMetadata meta = fileService.upload(FileUploadCommand.builder()
        .originalName("contract.pdf")
        .stream(input)
        .contentType("application/pdf")
        .audience(FileAudience.PRIVATE)
        .instantUploadEnabled(true)
        .build());
InputStream body = fileService.readContent(meta.fileId(), ReadPurpose.DOWNLOAD);
String ticket = fileService.presign(meta.fileId(), Duration.ofMinutes(5));
fileService.changeAudience(meta.fileId(), FileAudience.PUBLIC);
fileService.delete(meta.fileId());
```

`upload` 在 governance 打开时调用配额。受众缺省 `PRIVATE`。`PUBLIC` 和 `TENANT` 必须显式指定。删文件进入宽限，清理线程按 `delete-grace-period` 再收对象。

分片走 `FileMultipartService`：活跃超时、暂停保留、`max-parts` 都在 `multipart` 段。会话过期是 `FILE_UPLOAD_SESSION_EXPIRED`，已传分片会被清掉。

短票密钥留空时每个进程一把随机密钥。多实例要配置同一把 `presign-hmac-secret`，轮换时把旧值放到 `presign-hmac-secret-previous`。

存储密钥若是 FPC1 密文，需要 [crypto](/modules/crypto) 桥。解不开是 `FILE_SECRET_DECRYPT_FAILED`。

## ephemeral 与 durable

| | ephemeral | durable |
|---|---|---|
| 配置 | `persistence=ephemeral`（默认） | `persistence=durable` |
| 适用 | `library` 的演示、测试 | 生产台账 |
| 实现 | `profile=library` 且没有业务 Store 时，自动 `InMemoryFileLedger` | 业务实现下面七个接口的 JDBC |
| 重启 | 元数据、授权、会话、Blob 索引都丢。盘上文件还在 `base-path` | 随数据库 |
| 误配 | `durable` 但仍只有内存实现：启动 WARN，行为仍是重启即丢 | path/object/transfer 写了 durable 没有台账语义 |

七个 Store，library/ops 缺一即 `FILE_STORE_REQUIRED`：

`StorageConfigStore`、`FileMetadataStore`、`FileUsageStore`、`FileDownloadLogStore`、`FileUploadSessionStore`、`FileBlobStore`、`FileGrantStore`。

`ops` 不会自动注册内存台账。`library` 才会。

## governance

`governance=true` 时，`FileQuotaService` 按租户已用容量加本文件大小对比 `max-tenant-bytes`，超出 `FILE_QUOTA_EXCEEDED`。占用汇总写入 `FileUsageStore`。

`governance=false`：

- 不做配额、不写占用汇总。
- `max-file-size` 仍由 `FileValidator` 执行，超限 `FILE_TOO_LARGE`。
- 扩展名白名单、危险黑名单、内容与声明类型不一致（`FILE_TYPE_MISMATCH`）仍执行。
- 受众（`PUBLIC` / `TENANT` / `PRIVATE`）和 Grant 仍执行，关配额不等于公开读。

path 档把 `governance=true` 视为配置冲突。空 profile 被解析成 path 时，装配会把 governance 改成 false。

`require-tenant=true` 时，library 上传和读取没有 `TenantContext` 就失败，不会回落平台租户 `1`。

## SPI 与扩展

<StrategyLegend />

<SpiCard name="七个台账 Store" strategy="S-Fail" when="library/ops 必须齐套。library 缺席时框架只补进程内 ephemeral 台账。ops 缺席直接失败。path 档若已有任一 Store 则启动失败。" />
<SpiCard name="ObjectStorage / ObjectStorageFactory" strategy="S-Default" when="本地盘默认。S3 在 SDK 与存储配置都在场时装配。新型号实现 Factory。" />
<SpiCard name="FileScanner" strategy="S-Degrade" when="可选杀毒。没有实现则不做扫描。扫描不通过 FILE_INFECTED。" />
<SpiCard name="StorageSecretDecryptor" strategy="S-Degrade" when="密钥是明文时可缺席。FPC1 密文需要 crypto 桥，否则 FILE_SECRET_DECRYPT_FAILED。" />
<SpiCard name="CdnPurge" strategy="S-Degrade" when="exposure=external 时可选。没有实现则只改台账，不主动刷新 CDN。" />
<SpiCard name="AttachedAccessCallback" strategy="S-Degrade" when="业务附件的额外授权。没有回调时只认受众和 Grant。" />

清理线程在 library/ops 启动：约 5 分钟回收分片，约 1 小时处理宽限和过期文件，约 1 天清理下载日志。

## 与其它模块的配合

- [crypto](/modules/crypto) 解密存储密钥，并给下载审计之外的字段脱敏提供算法。文件模块不自己生成主密钥。
- [excel](/modules/excel) 的 `profile=task` 通过 `ExcelFileChannel` 读写产物。file 的 profile 必须是 `library` 或 `ops`，否则 excel 启动 `EXCEL_FILE_PROFILE_REQUIRED`。sync 档的 excel 可以不引入 file。
- [tenant](/modules/tenant）提供上下文。`require-tenant=true` 与租户模块的严格模式一致：没有上下文就拒绝。
- [web](/modules/web) 的上传大小限制要大于等于 `max-file-size`，否则容器先返回 413，到不了 `FILE_TOO_LARGE`。
- path 的 `exposure=embedded` 由 `FilePathResourceConfiguration` 做静态映射。`external` 时 Nginx 指向 `base-path`，应用只发 URL。

## 常见失败

| 现象 | 原因码 | 处理 |
|---|---|---|
| 启动失败 | `FILE_LEGACY_KEY_FORBIDDEN` | 删掉 `simple-mode`、`endpoint-enabled`，改用 `profile` |
| 启动失败 | `FILE_PROFILE_MISCONFIGURED` | path 档却有 Store 或 governance；profile 空但已有 Store；`access=login` 且 `exposure=embedded`；profile 名字不在五档 |
| 启动失败 | `FILE_DOMAIN_REQUIRED` | path 补 `scheme://host[:port]` |
| 启动失败 | `FILE_STORE_REQUIRED` | library/ops 补齐七个 Store，或 library 接受内存台账 |
| 启动失败 | `FILE_S3_SDK_REQUIRED` | 引入 AWS SDK，或把存储类型改回 local |
| 上传 413 | 容器限制小于 `max-file-size` | 同时调大 web 的 multipart 与本模块上限 |
| 类型被拒 | `FILE_TYPE_FORBIDDEN` / `FILE_TYPE_MISMATCH` | 扩展名进白名单且魔数一致。危险后缀无法放开 |
| 配额 | `FILE_QUOTA_EXCEEDED` | 加大 `max-tenant-bytes`，或该环境 `governance=false`（受众仍在） |
| 无租户 | `FILE_TENANT_REQUIRED` | 先建立租户上下文。path 档不读租户 |
| 在 path 上调用 `upload` | `FILE_PROFILE_UNSUPPORTED` | path 用 `put` / `readByKey` / `deleteByKey` |
| 短票全失效 | 密钥是进程随机或已轮换 | 固定 `presign-hmac-secret`，旧密钥留在 previous |
| 重启后文件行没了 | `ephemeral` 或 durable 误配成内存实现 | 看启动 WARN，改 JDBC Store 且 `persistence=durable` |
| 密文密钥 | `FILE_SECRET_DECRYPT_FAILED` | 引入 crypto 并配置能解开该 FPC1 的主密钥 |
| 扫描 | `FILE_INFECTED` | 按扫描器结果拒绝，换文件 |

## 对照示例

身份示例的头像若只存公开 URL，用 `profile=path` 加 `domain`。合同、导入源文件用 `library`，生产把 `persistence` 设为 `durable` 并实现七个 Store。
