---
title: plugin-runtime
description: 进程内宿主。配置在 scorpio.plugin.runtime，缺省不装配。
---

## 何时引入 / 何时不要

**引入：** 校验通过的 `IN_PROCESS` 插件要在本 JVM 里跑，使用隔离 ClassLoader 和子 Spring 容器。

**不要引入：** 只校验 ZIP 与描述。那是 [plugin](/modules/plugin)，保持 `runtime.host-enabled=false`。`PROCESS` 插件不会在这里创建实例。

## 最小可运行

```xml
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-plugin-runtime</artifactId>
</dependency>
```

runtime 传递 plugin。装配条件是两个属性同时为真：

```yaml
scorpio:
  plugin:
    enabled: true
    descriptor-dir: ./plugins
    runtime:
      host-enabled: true
      trusted-keys:
        platform-2026: ${PLUGIN_PUBKEY_BASE64}
      health-timeout: 30s
      swap-grace: 5s
```

没有 `scorpio.plugin-runtime.enabled`。写了也不会被 `ScorpioPluginProperties` 绑定。

## 配置面

键全部属于 `scorpio.plugin`，宿主只消费其中 `runtime` 段以及 `descriptor-dir`、`package-limits`。

| 键 | 缺省 | 宿主行为 |
|---|---|---|
| `plugin.enabled` | `false` | false 时 runtime 自动配置不进入 |
| `plugin.runtime.host-enabled` | `false` | false 时不创建 `PluginRuntimeManager` |
| `plugin.descriptor-dir` | `./plugins` | 扫描该目录下的 `*.jar` |
| `plugin.runtime.trusted-keys` | 空 | 验签公钥。空则任何已签名包都无法通过 |
| `plugin.runtime.health-timeout` | `30s` | `prepare` 之后等待健康 |
| `plugin.runtime.swap-grace` | `5s` | `activate` 替换后，旧实例延迟关闭 |
| `plugin.package-limits.*` | 8MiB / 32MiB / 4MiB / 2000 | `prepare` 读 ZIP 时强制 |

限额与公钥的完整表见 [plugin](/modules/plugin)。

## 主路径用法

```java
PluginInstance prepared = runtimeManager.prepare(descriptor, jarPath);
runtimeManager.activate(prepared);
```

`prepare`：

1. 校验描述。`runtime=PROCESS` 直接 `PLUGIN_RUNTIME_ERROR`。
2. 读 ZIP 并验签。失败抛 `PLUGIN_SIGNATURE_REJECTED`，不创建 ClassLoader。
3. 子 `AnnotationConfigApplicationContext` 的父 Bean 工厂只抄白名单（`PluginApiCatalog`）。
4. 在 `server.basePackage` 下注册组件。数量为 0 则失败，不进入运行。
5. refresh 子容器。返回的实例**不**在当前路由表里。

`activate` 在健康检查通过后原子替换映射。没有 `PluginHealthIndicator` 时，扫描到组件即视为健康。超时用 `health-timeout`。旧实例等到 `swap-grace` 再关，避免在途请求打在已关闭的容器上。

HTTP 由 `PluginHandlerMapping` 按插件前缀分到 `PluginRequestRouter`。嵌套的 Web 自动配置受宿主条件门控：宿主没开时，这些配置不会进主应用。

## SPI 与扩展

<StrategyLegend />

<SpiCard name="PluginHealthIndicator" strategy="S-Degrade" when="插件内可选。没有 Bean 时，非空扫描即健康。" />
<SpiCard name="PackageSignatureVerifier" strategy="S-Default" when="来自 plugin。runtime 复用，不另写一套验签。" />
<SpiCard name="FeatureGate" strategy="S-Default" when="来自 plugin。子容器不能绕开宿主门禁去打开 ee. 功能。" />

可注入父 Bean 的类型由目录决定，不存在「把整个 ApplicationContext 交给插件」的开关。

## 与其它模块的配合

- 必须先满足 [plugin](/modules/plugin) 的 `enabled=true`。只引 runtime、协议开关关闭，宿主不装配。
- 不把 [file](/modules/file)、[datasource](/modules/datasource) 自动塞进子容器。插件需要的能力放进目录白名单后再暴露窄接口。
- 迁移仍只生产计划。runtime 不调用 Flyway。

## 常见失败

- **宿主 Bean 不存在**：`host-enabled` 不是 true，或 `plugin.enabled` 不是 true。
- **`PLUGIN_SIGNATURE_REJECTED`**：公钥 keyId 不匹配。检查 `trusted-keys` 的键是否等于签名里的 keyId。
- **`PLUGIN_RUNTIME_ERROR` 空扫描**：`basePackage` 与类上的 `@Component` 包不一致。
- **`PROCESS` 描述被 prepare**：预期失败。进程外形态不在本模块。
- **替换后旧请求 500**：`swap-grace` 太短。缺省 5 秒，长请求应加大。
- **插件里注入了宿主的 DataSource**：说明白名单过宽。收窄目录，而不是给插件共享主容器。
- **主应用出现插件 Controller 映射但宿主未开**：不应发生。若看到，确认运行的是带条件装配的当前版本，而不是手写的 `@Import`。

配方见 [插件协议与宿主](/recipes/plugin-host)。
