---
title: SPI 索引
description: 扩展点、缺席策略与触发条件
---

# SPI 索引

<StrategyLegend />

缺席策略只在对应能力被打开时生效。模块总开关是 false、自动配置不进入时，不因为没写 SPI 而启动失败。

| 模块 | SPI | 策略 | 何时必须有 |
|---|---|---|---|
| auth | `AuthProvider` | S-Fail | 引入 auth 就要角色/权限来源 |
| auth | `ApiKeyProvider` | S-Degrade | 不用 ApiKey 可不注册 |
| auth | `IpAccessRuleSource` | S-Degrade | 不做 IP 规则可不注册 |
| auth | `ExcludePathContributor` | S-Degrade | 额外白名单；还要合并 `scorpio.auth.exclude-urls` |
| auth | `AuthConfigProvider` | S-Degrade | 动态改 Sa 配置时 |
| policy | `PolicyStore` | S-Degrade | 无 Store 时只用 `defaults.*` |
| protection | `SignAppProvider` | S-Fail | `sign.paths` 非空且 yml `apps` 为空 |
| tenant | `TenantProvider` | S-Fail | `multi-tenant=true` |
| log | `LogStore` | S-Degrade | 缺席走 SLF4J。可靠投递不等于已经落库 |
| mq | `OutboxStore` | S-Fail | 仅 `profile=reliable`。框架不提供生产实现 |
| mq | `OutboxAdminStore` | S-Degrade | 只影响管理查询 |
| mq | `EventTransport` | S-Degrade | Rabbit/Kafka 等非内置中间件 |
| cache | `CacheIdentityProvider` | S-Default | 缺省实现带应用与身份段 |
| crypto | `CryptoKeyProvider` | S-Degrade | 返回 null 则用 `global-key` |
| crypto | `TextEncryptor` | S-Default | 缺省 `Fpc1TextEncryptor`。有 `@EncryptedField` 却没有它则 mybatis 拒绝启动 |
| crypto | `SymmetricEncryptor` / `AsymmetricEncryptor` / `Digester` | S-Default | 同算法码重复则启动失败 |
| datapermission | `DataScopeConfigProvider` | S-Fail | `enabled=true`。null=该表 DENY |
| datapermission | `DataScopeUserProvider` | S-Fail | `enabled=true`。空列表=本人 |
| datapermission | `OrgClosureProvider` | S-Fail | `enabled=true` 即要求 Bean，不论当前是否有部门范围 |
| datapermission | `RegionProvider` | S-Fail | 同上 |
| datapermission | `DataScopePredicateProvider` | S-Degrade | 仅自定义码 ≥100 |
| trans | `DictLabelProvider` | S-Degrade | 多个按 `@Order` 拼接 |
| trans | `DisplayNameProvider` | S-Degrade | 同一 `type()` 只能有一个 |
| trans | `TransMasker` | S-Degrade | 字段写了 `maskType` 才需要。失败不回落明文 |
| expression | `FormulaFunctionProvider` | S-Degrade | 纯函数，只在启动期注册 |
| expression | `LookupDataProvider` | S-Fail | 公式用到 LOOKUP 时 |
| expression | `AggregateDataProvider` | S-Fail | 公式用到聚合时 |
| file | 七个治理 Store | S-Default | `profile=library` 且一个都没有时注册进程内台账并告警。`durable` 仍是内存时只 WARN |
| file | 七个治理 Store | S-Fail | `ops` 缺任一即 `FILE_STORE_REQUIRED`。path 档不能出现 Store，且 `governance` 必须为 false |
| excel | `ExcelTaskStore` | S-Default | `profile=task` 且未注册时，内存实现 + WARN。重启丢失 |
| excel | `ExcelFileChannel` | S-Fail | task 档必须 `supportsTaskArtifacts()` |
| excel | `ExcelImportHandler` | S-Fail | 提交导入时按 `code()` 查找 |
| excel | `ExcelDataSource` | S-Fail | 提交导出时按 `code()` 查找 |
| excel | `ExcelDictProvider` / `ExcelMasker` | S-Degrade | 可桥接 trans / crypto |
| job | `JobConfigStore` / `JobLogStore` | S-Default | 未注册时用进程内实现并告警，重启即丢。`profile=jdbc` 另需 DataSource |
| oauth | `OauthUserAuthenticator` | S-Fail | 打开的 password / sms / qr / social 都要能验身 |
| oauth | `OauthUserInfoLoader` | S-Degrade | `/oauth2/userinfo` 的业务声明 |
| sso | `SsoClientProvider` | S-Fail | `server.enabled=true` 且官方 `sa-token.sso-server.clients` 也为空。只写 yml 客户端则可省略 SPI |
| social | `SocialAccountStore` | S-Fail | 启用 social 后要绑定关系 |
| social | `SocialPlatformConfigSource` | S-Degrade | 与 yml 同时存在时整份优先 |
| open | `OpenApiPolicyStore` | S-Degrade | 无则只有注解和 `paths` |
| open | `OpenWhitelistPublisher` | S-Degrade | 推给外部网关时 |
| outbound | `OutboundWhitelistStore` | S-Fail | strict/platform 且 `rules` 为空 |
| outbound | `OutboundSceneDefinition` | S-Degrade | 内置六场景够用则可省略 |
| outbound | `OutboundSecretProvider` | S-Default | 缺省读 `signer.secrets` |
| websocket | `RealtimeAuthenticator` | S-Fail | 没有则 Netty 不监听，推送调用失败 |
| websocket | `RealtimeMessageType` | S-Degrade | 内置三类不用注册 |
| websocket | `ChannelAuthorizer` | S-Default | 缺省拒绝 ROOM/DEVICE |
| plugin | `FeatureGate` | S-Default | 缺省社区版，`ee.` 关闭 |
| plugin | `PackageSignatureVerifier` | S-Default | 缺省 Ed25519 |
| plugin-runtime | `PluginHealthIndicator` | S-Degrade | 没有则非空扫描即健康 |

dynamic 无 SPI。

## 读法

- **S-Fail**：该档位下没有 Bean 就启动失败或该次调用失败，禁止静默降成更弱的语义（reliable 不得变成 local publish，未配置表不得变成全表可见）。
- **S-Default**：模块自带实现，替换 Bean 即可。
- **S-Degrade**：缺席仍能跑，能力变窄。日志会说明缺了什么。

详情在对应深潜页，从 [模块地图](/guide/map) 进入。场景如何把 SPI 接上，见配方：[最小登录](/recipes/minimal-login)、[开放 API](/recipes/open-api)、[可靠事件](/recipes/reliable-events)、[文件治理档](/recipes/file-governance)、[字段加密](/recipes/field-crypto)、[异步导入导出](/recipes/excel-task)、[出站回调](/recipes/outbound-webhook)、[实时推送](/recipes/websocket-push)、[OAuth/OIDC](/recipes/oauth-oidc)、[插件宿主](/recipes/plugin-host)。
