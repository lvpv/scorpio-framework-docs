---
title: 插件协议与宿主
description: 描述、Ed25519、ZIP 限额，以及 IN_PROCESS 宿主
---

# 配方：插件协议与宿主

两层坐标，不要合成一个开关。

- `scorpio-framework-plugin`：描述、签名、ZIP、FeatureGate、迁移**计划**。不装插件、不上架。
- `scorpio-framework-plugin-runtime`：进程内宿主。只在 `scorpio.plugin.enabled=true` 且 `scorpio.plugin.runtime.host-enabled=true` 时装配。

安装、市场、真正执行 Flyway 都在平台层。L1 只给出 `PluginMigrationPlan`（位置锚定 `db/plugin/{id}/`）。

## 目标架构

```text
plugin-descriptor（严格 JSON，重复键 / 未知字段失败）
  → 签名 ed25519:<keyId>:<signatureBase64>
  → ZIP 限额（包 8MiB / 解压 32MiB / 单文件 4MiB / 2000 条）
  → FeatureGate（缺省社区版：非 ee. 开放，ee. 关闭）
宿主 host-enabled
  → PluginRuntimeManager.prepare（签名失败不建 ClassLoader）
  → 子容器只看见白名单父 Bean
  → PluginHealthIndicator 通过后 activate
  → 旧实例在 swap-grace 后关闭
```

`runtime=PROCESS` 的描述不会创建进程内实例。

## 完整依赖清单

只校验包、不加载类：

```xml
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-plugin</artifactId>
</dependency>
```

要在本进程跑插件：

```xml
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-plugin-runtime</artifactId>
</dependency>
```

runtime 传递 plugin。没有单独的 `scorpio.plugin-runtime.*` 前缀。

## 关键配置

```yaml
scorpio:
  plugin:
    enabled: true
    descriptor-dir: ./plugins
    feature-gate:
      check-mode: STRICT
    package-limits:
      max-package-size: 8388608
      max-total-unpacked: 33554432
      max-file-size: 4194304
      max-entries: 2000
    runtime:
      host-enabled: true
      trusted-keys:
        platform-2026: ${PLUGIN_PUBKEY_BASE64}
      health-timeout: 30s
      swap-grace: 5s
```

`feature-gate.check-mode`：`STRICT` 每次询问当前门禁；`STARTUP` 启动后只读已声明功能码快照。`trusted-keys` 的值是 X.509 公钥的 base64，不接受公钥 URL。`descriptor-dir` 只供 runtime 扫描 `*.jar`。

宿主两个条件都要真：`scorpio.plugin.enabled=true` 与 `scorpio.plugin.runtime.host-enabled=true`。只打开协议、不打开宿主时，嵌套 Web 配置不会泄漏进主容器。

## 关键 Java

描述记录 `PluginDescriptor`：`id` 为 `[a-z0-9-]{3,64}`，`edition` 为 `community` 或 `enterprise`，`runtime` 为 `IN_PROCESS` 或 `PROCESS`。`server.basePackage` 是组件扫描包；id 含连字符时必须声明，否则只接受无连字符 id 并映射为 `plugin.<id>`。

```java
PluginInstance prepared = runtimeManager.prepare(descriptor, jarPath);
runtimeManager.activate(prepared);
```

`prepare` 不进入当前映射。签名失败抛 `PLUGIN_SIGNATURE_REJECTED`，且不创建 ClassLoader。扫描到 0 个组件抛 `PLUGIN_RUNTIME_ERROR`（空扫描不进入运行）。健康检查超时缺省 30 秒；没有 `PluginHealthIndicator` 时，扫描到组件即视为健康。

功能门禁：

```java
if (!featureGate.isEnabled("ee.billing")) {
    throw new FrameworkException(PluginReason.PLUGIN_FEATURE_DISABLED, "功能未开放");
}
```

替换 `FeatureGate` Bean 可切换企业版。缺省 `CommunityFeatureGate`。

迁移只产生计划，不执行：

```java
new PluginMigrationPlan(pluginId, "db/plugin/" + pluginId, historyTable);
```

## 验收步骤

1. `plugin.enabled=false`：协议自动配置不进入，没有描述校验与宿主 Bean。枚举中的 `PLUGIN_NOT_ENABLED` 当前装配路径不会抛出。
2. 打开协议、`host-enabled=false`：可以校验描述与 ZIP；进程内没有插件子容器。
3. 描述含重复键或未知字段：`PLUGIN_DESCRIPTOR_INVALID` / `PLUGIN_DESCRIPTOR_VALIDATION_FAILED`。
4. `requires-core` 与当前版本不相交：`PLUGIN_CORE_INCOMPATIBLE`。
5. 公钥不匹配：`prepare` 失败且没有留下 ClassLoader。
6. `host-enabled=true` 且公钥匹配：`activate` 之后路由能进插件 Controller；替换版本时旧实例在 `swap-grace`（缺省 5s）后关闭。
7. 功能码 `ee.*` 在社区门禁下为关闭。

## 失败排查

| 现象 | 先看 |
|---|---|
| 改了 `scorpio.plugin-runtime.enabled` 没反应 | 键不存在。宿主开关是 `scorpio.plugin.runtime.host-enabled` |
| 目录里的 jar 没被加载 | `descriptor-dir` 不对，或宿主未开 |
| `PLUGIN_PACKAGE_INVALID` | ZIP 路径穿越、超限、条目过多 |
| `PLUGIN_DEPENDENCY_INVALID` | `requires-plugins` 缺失或成环 |
| `PLUGIN_CONFLICT` | `conflicts` 与已激活插件相交 |
| 子容器里能注入任意宿主 Bean | 不应发生。父 Bean 只按目录白名单抄入 |
| `PROCESS` 插件被装进进程 | `prepare` 会拒绝。进程外运行不在 L1 |

## 模块深潜

- [plugin](/modules/plugin)
- [plugin-runtime](/modules/plugin-runtime)
- 能力域 [插件协议](/domains/plugin)
