---
title: 插件协议
description: 描述与签名，以及可选的进程内宿主
---

# 插件协议

涉及：[plugin](/modules/plugin)、[plugin-runtime](/modules/plugin-runtime)。

协议与宿主是两道开关，都缺省关闭：

- `scorpio.plugin.enabled=true` 才装配描述、ZIP、签名与 `FeatureGate`。
- `scorpio.plugin.runtime.host-enabled=true` 且协议已开，才装配进程内宿主。

没有 `scorpio.plugin-runtime.*` 前缀。安装、市场、Flyway 执行不在 L1。迁移只给出 `PluginMigrationPlan`，位置锚定 `db/plugin/{id}/`。

## 推荐坐标

| 形态 | 坐标 | 配置要点 |
|---|---|---|
| 只校验上传的包 | `plugin` | `enabled=true`，`runtime.host-enabled=false`，限额保持缺省 |
| 社区功能门禁 | `plugin` | 不替换 `FeatureGate`。`ee.` 前缀关闭，其余开放 |
| 本进程加载 | `plugin-runtime` | 两个开关都为 true。`trusted-keys` 用 keyId → 公钥 base64 |
| 企业版门禁 | 替换 `FeatureGate` | `check-mode=STRICT` 每次询问；`STARTUP` 只读启动快照 |

配方：[插件协议与宿主](/recipes/plugin-host)。

## 反模式

- 写 `scorpio.plugin-runtime.enabled=true`。键不存在，宿主不会起来。
- 用 URL 引用公钥。`trusted-keys` 只接受 base64 的 X.509 公钥。
- 描述 JSON 打开「忽略未知字段」。读取是严格的，重复键和未知字段都失败。
- `prepare` 之后认为插件已经在服务。`prepare` 不进入路由，健康通过后的 `activate` 才替换。
- 把宿主 `ApplicationContext` 整份交给插件子容器。父 Bean 只按白名单抄入。
- 在 runtime 里执行数据库迁移。L1 不跑 Flyway。
- 把 `PROCESS` 描述交给 `prepare`。进程外形态会直接失败。
