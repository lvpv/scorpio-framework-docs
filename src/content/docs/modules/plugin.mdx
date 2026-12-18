---
title: plugin
description: 插件描述、签名、ZIP 与功能门禁。不负责安装市场。
---

## 何时引入 / 何时不要

**引入：** 要校验第三方包：描述文件、SemVer、Ed25519、ZIP 限额、功能码、迁移位置计划。

**不要引入：** 没有插件包，只是业务模块拆分。普通 Maven 模块不走这里。

进程内加载是 [plugin-runtime](/modules/plugin-runtime)，另引坐标，并打开 `scorpio.plugin.runtime.host-enabled`。

`enabled` 缺省 **false**。

## 最小可运行

```xml
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-plugin</artifactId>
</dependency>
```

```yaml
scorpio:
  plugin:
    enabled: true
    feature-gate:
      check-mode: STRICT
```

描述是严格 JSON：重复键、未知字段读取失败（`PLUGIN_DESCRIPTOR_INVALID`）。校验失败是 `PLUGIN_DESCRIPTOR_VALIDATION_FAILED`。

## 配置面

前缀 `scorpio.plugin`。宿主相关键也在这一个类里，没有 `scorpio.plugin-runtime` 前缀。

| 键 | 缺省 | 说明 |
|---|---|---|
| `enabled` | `false` | 协议模块总开关 |
| `descriptor-dir` | `./plugins` | 只供 runtime 扫描 `*.jar` |
| `feature-gate.check-mode` | `STRICT` | `STRICT` 每次问当前门禁；`STARTUP` 启动后只读快照 |
| `package-limits.max-package-size` | `8388608` | 8MiB |
| `package-limits.max-total-unpacked` | `33554432` | 32MiB |
| `package-limits.max-file-size` | `4194304` | 4MiB |
| `package-limits.max-entries` | `2000` | ZIP 条目上限 |
| `runtime.host-enabled` | `false` | 协议 jar 不创建宿主。runtime 坐标在此为 true 时才创建 |
| `runtime.trusted-keys` | `{}` | `keyId` → X.509 公钥 base64。不接受 URL |
| `runtime.health-timeout` | `30s` | 新实例健康检查 |
| `runtime.swap-grace` | `5s` | 切换后关闭旧实例的宽限 |

## 主路径用法

`PluginDescriptor` 字段：`id`（`[a-z0-9-]{3,64}`）、`name`、`version`（SemVer）、`edition`（`community` / `enterprise`）、`requiresCore`、`requiresPlugins`、`conflicts`、`features`、`runtime`（`IN_PROCESS` / `PROCESS`）、`server`、`ui`、`migrations`、`publisher`、`signature`。

签名原文形态：`ed25519:<keyId>:<signatureBase64>`。

`server.basePackage` 是扫描包。id 含连字符时必须声明；否则只接受无连字符 id，映射为 `plugin.<id>`。

`migrations.location` 锚定 `db/plugin/{id}/`。`PluginMigrationPlan` 只描述 `pluginId`、`location`、`historyTable`。框架不跑 Flyway。

`FeatureGate.isEnabled`：缺省 `CommunityFeatureGate`，非 `ee.` 前缀开放，`ee.` 关闭。`PLUGIN_FEATURE_DISABLED` 表示功能码没开。HTTP 与方法上可以挂门禁拦截，判定应是内存操作。

依赖缺失或循环：`PLUGIN_DEPENDENCY_INVALID`。与已安装插件冲突：`PLUGIN_CONFLICT`。核心版本范围不相交：`PLUGIN_CORE_INCOMPATIBLE`。

## SPI 与扩展

<StrategyLegend />

<SpiCard name="FeatureGate" strategy="S-Default" when="缺省社区门禁。企业版替换 Bean，edition() 返回 enterprise。" />
<SpiCard name="PackageSignatureVerifier" strategy="S-Default" when="缺省 Ed25519。验签失败 PLUGIN_SIGNATURE_REJECTED。" />

没有「插件市场 Store」。安装记录属于平台。

## 与其它模块的配合

- runtime 依赖本模块的描述、限额和公钥，见 [plugin-runtime](/modules/plugin-runtime)。
- 不依赖 web。门禁拦截器只在 web 类存在且模块打开时挂上，避免把协议 jar 变成强制 Servlet。
- 迁移执行不要塞进 L1。平台拿到 `PluginMigrationPlan` 后自己跑。

## 常见失败

- **协议 Bean 缺失**：`enabled=false` 时自动配置不进入。`PLUGIN_NOT_ENABLED` 留在原因枚举里，当前路径不会抛它。
- **描述重复键 / 未知字段**：严格读取，没有「忽略未知字段」开关。
- **id 带连字符却没有 basePackage**：校验失败。
- **`PLUGIN_PACKAGE_INVALID`**：超限、路径穿越、条目过多。
- **`PLUGIN_SIGNATURE_REJECTED`**：keyId 不在 `trusted-keys`，或签名与包字节不一致。
- **改 `scorpio.plugin-runtime.enabled` 无效**：键不存在。看 `runtime.host-enabled`。

配方见 [插件协议与宿主](/recipes/plugin-host)。
