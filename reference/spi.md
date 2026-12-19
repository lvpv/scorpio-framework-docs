---
title: 扩展点
description: 扩展点、缺席策略与触发条件
---

# 扩展点

<StrategyLegend />

下面这些接口由你的项目实现。只有对应能力已经打开时，才会检查这些实现。模块开关是关闭的，就不会因为没写实现而启动失败。

| 模块 | 扩展点 | 策略 | 何时必须有 |
|---|---|---|---|
| auth | `AuthProvider` | 必须实现 | 引入 auth 就要角色/权限来源 |
| auth | `ApiKeyProvider` | 可不实现 | 不用 ApiKey 可不注册 |
| auth | `IpAccessRuleSource` | 可不实现 | 不做 IP 规则可不注册 |
| auth | `ExcludePathContributor` | 可不实现 | 额外白名单；还要合并 `scorpio.auth.exclude-urls` |
| auth | `AuthConfigProvider` | 可不实现 | 动态改 Sa 配置时 |
| policy | `PolicyStore` | 可不实现 | 无 Store 时只用 `defaults.*` |
| protection | `SignAppProvider` | 必须实现 | `sign.paths` 非空且 yml `apps` 为空 |
| tenant | `TenantProvider` | 必须实现 | `multi-tenant=true` |
| log | `LogStore` | 可不实现 | 缺席走 SLF4J。可靠投递不等于已经落库 |
| mq | `OutboxStore` | 必须实现 | 仅 `profile=reliable`。框架不提供生产实现 |
| mq | `OutboxAdminStore` | 可不实现 | 只影响管理查询 |
| mq | `EventTransport` | 可不实现 | Rabbit/Kafka 等非内置中间件 |
| cache | `CacheIdentityProvider` | 有默认实现 | 缺省实现带应用与身份段 |
| crypto | `CryptoKeyProvider` | 可不实现 | 返回 null 则用 `global-key` |
| crypto | `TextEncryptor` | 有默认实现 | 缺省 `Fpc1TextEncryptor`。有 `@EncryptedField` 却没有它则 mybatis 拒绝启动 |
| crypto | `SymmetricEncryptor` / `AsymmetricEncryptor` / `Digester` | 有默认实现 | 同算法码重复则启动失败 |
| datapermission | `DataScopeConfigProvider` | 必须实现 | `enabled=true`。null=该表 DENY |
| datapermission | `DataScopeUserProvider` | 必须实现 | `enabled=true`。空列表=本人 |
| datapermission | `OrgClosureProvider` | 必须实现 | `enabled=true` 即要求 Bean，不论当前是否有部门范围 |
| datapermission | `RegionProvider` | 必须实现 | 同上 |
| datapermission | `DataScopePredicateProvider` | 可不实现 | 仅自定义码 ≥100 |
| trans | `DictLabelProvider` | 可不实现 | 多个按 `@Order` 拼接 |
| trans | `DisplayNameProvider` | 可不实现 | 同一 `type()` 只能有一个 |
| trans | `TransMasker` | 可不实现 | 字段写了 `maskType` 才需要。失败不回落明文 |
| expression | `FormulaFunctionProvider` | 可不实现 | 纯函数，只在启动期注册 |
| expression | `LookupDataProvider` | 必须实现 | 公式用到 LOOKUP 时 |
| expression | `AggregateDataProvider` | 必须实现 | 公式用到聚合时 |
| file | 七个治理 Store | 有默认实现 | `profile=library` 且一个都没有时注册进程内台账并告警。`durable` 仍是内存时只 WARN |
| file | 七个治理 Store | 必须实现 | `ops` 缺任一即 `FILE_STORE_REQUIRED`。path 档不能出现 Store，且 `governance` 必须为 false |
| excel | `ExcelTaskStore` | 有默认实现 | `profile=task` 且未注册时，内存实现 + WARN。重启丢失 |
| excel | `ExcelFileChannel` | 必须实现 | task 档必须 `supportsTaskArtifacts()` |
| excel | `ExcelImportHandler` | 必须实现 | 提交导入时按 `code()` 查找 |
| excel | `ExcelDataSource` | 必须实现 | 提交导出时按 `code()` 查找 |
| excel | `ExcelDictProvider` / `ExcelMasker` | 可不实现 | 可桥接 trans / crypto |
| job | `JobConfigStore` / `JobLogStore` | 有默认实现 | 未注册时用进程内实现并告警，重启即丢。`profile=jdbc` 另需 DataSource |
| oauth | `OauthUserAuthenticator` | 必须实现 | 打开的 password / sms / qr / social 都要能验身 |
| oauth | `OauthUserInfoLoader` | 可不实现 | `/oauth2/userinfo` 的业务声明 |
| sso | `SsoClientProvider` | 必须实现 | `server.enabled=true` 且官方 `sa-token.sso-server.clients` 也为空。只写 yml 客户端则可省略扩展点 |
| social | `SocialAccountStore` | 必须实现 | 启用 social 后要绑定关系 |
| social | `SocialPlatformConfigSource` | 可不实现 | 与 yml 同时存在时整份优先 |
| open | `OpenApiPolicyStore` | 可不实现 | 无则只有注解和 `paths` |
| open | `OpenWhitelistPublisher` | 可不实现 | 推给外部网关时 |
| outbound | `OutboundWhitelistStore` | 必须实现 | strict/platform 且 `rules` 为空 |
| outbound | `OutboundSceneDefinition` | 可不实现 | 内置六场景够用则可省略 |
| outbound | `OutboundSecretProvider` | 有默认实现 | 缺省读 `signer.secrets` |
| websocket | `RealtimeAuthenticator` | 必须实现 | 没有则 Netty 不监听，推送调用失败 |
| websocket | `RealtimeMessageType` | 可不实现 | 内置三类不用注册 |
| websocket | `ChannelAuthorizer` | 有默认实现 | 缺省拒绝 ROOM/DEVICE |
| plugin | `FeatureGate` | 有默认实现 | 缺省社区版，`ee.` 关闭 |
| plugin | `PackageSignatureVerifier` | 有默认实现 | 缺省 Ed25519 |
| plugin-runtime | `PluginHealthIndicator` | 可不实现 | 没有则非空扫描即健康 |

dynamic 没有扩展点。

## 读法

- **必须实现**：该档位下没有 Bean 就启动失败或该次调用失败，禁止静默降成更弱的语义（reliable 不得变成 local publish，未配置表不得变成全表可见）。
- **有默认实现**：模块自带实现，替换 Bean 即可。
- **可不实现**：缺席仍能跑，能力变窄。日志会说明缺了什么。

每个扩展点的用法在对应模块页，从 [模块一览](/guide/map) 进入。完整接入例子见：[最小登录](/recipes/minimal-login)、[开放 API](/recipes/open-api)、[可靠事件](/recipes/reliable-events)、[文件治理档](/recipes/file-governance)、[字段加密](/recipes/field-crypto)、[异步导入导出](/recipes/excel-task)、[出站回调](/recipes/outbound-webhook)、[实时推送](/recipes/websocket-push)、[OAuth/OIDC](/recipes/oauth-oidc)、[插件宿主](/recipes/plugin-host)。
