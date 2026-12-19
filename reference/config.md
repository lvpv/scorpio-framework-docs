---
title: 配置键总表
description: "scorpio.* 按模块列出的完整键（1.0.0）"
---

# 配置键总表

键来自各模块 `Scorpio*Properties`（框架 **1.0.0**）。官方库自己的前缀不在本表镜像：`sa-token.*`、`sa-token.oauth2-server.*`、`sa-token.sso-server.*`、`sa-token.sso-client.*`、`cosid.*`、`spring.quartz.*`、`spring.data.redis.*`、`spring.datasource.dynamic.*`。

Duration 用 Boot 的 Duration 风格（`3s`、`5m`、`24h`、`7d`）。字节数写整数。

`dynamic` 没有配置类。

## core

无 `scorpio.core.*`。core 零 Boot。

## web · `scorpio.web`

| 键 | 缺省 |
|---|---|
| `enabled` | `true` |
| `max-body-size` | `20MB` |
| `security-headers.enabled` | `true` |
| `security-headers.content-type-options` | `nosniff` |
| `security-headers.frame-options` | `SAMEORIGIN` |
| `security-headers.referrer-policy` | `strict-origin-when-cross-origin` |
| `security-headers.permissions-policy` | `camera=(), microphone=(), geolocation=()` |
| `security-headers.content-security-policy` | `frame-ancestors 'self'` |
| `security-headers.strict-transport-security` | `max-age=31536000`（仅 HTTPS 下发） |
| `cors.enabled` | `false` |
| `cors.mapping` | `/**` |
| `cors.allowed-origin-patterns` | `[]` |
| `cors.allowed-methods` | `[*]` |
| `cors.allowed-headers` | `[*]` |
| `cors.allow-credentials` | `false` |
| `cors.max-age` | `1800` |

安全头某一项置空则不写该头。

## mybatis · `scorpio.mybatis`

| 键 | 缺省 |
|---|---|
| `enabled` | `true` |

映射、连表判空、连接池仍用 MyBatis-Plus 与数据源自己的配置。

## id · `scorpio.id`

| 键 | 缺省 |
|---|---|
| `enabled` | `true` |
| `mybatis-bridge-enabled` | `true` |
| `dynamic-registry-max-size` | `1000` |
| `default-sequence-length` | `6` |

引擎、机器号、codec 用 `cosid.*`。

## log · `scorpio.log`

| 键 | 缺省 |
|---|---|
| `enabled` | `true` |
| `operation.enabled` | `true` |
| `operation.default-delivery` | `ASYNC` |
| `operation.exclude-paths` | `/auth/captcha`、`/actuator` |
| `login.enabled` | `true` |
| `login.record-logout` | `false` |
| `login.delivery` | `RELIABLE` |
| `security.enabled` | `true` |
| `security.delivery` | `RELIABLE` |
| `async.queue-capacity` | `10000` |
| `async.batch-size` | `200` |
| `async.flush-interval` | `1s` |
| `mask.enabled` | `true` |
| `mask.max-text-length` | `2000` |

`mask.enabled=false` 只关 `@LogMask`。字段名黑名单仍生效。

## datasource · `scorpio.datasource`

| 键 | 缺省 |
|---|---|
| `enabled` | `true` |
| `driver-whitelist` | `[]` |
| `flyway.enabled` | `false` |
| `flyway.migrate-ds` | `[]` |
| `flyway.locations` | `classpath:db/migration` |
| `defaults.initial-size` | `1` |
| `defaults.min-idle` | `1` |
| `defaults.max-active` | `20` |
| `defaults.max-wait` | `60000` |
| `defaults.test-while-idle` | `true` |
| `defaults.validation-query` | `SELECT 1 FROM DUAL` |
| `executor.core-pool-size` | `2` |
| `executor.max-pool-size` | `8` |
| `executor.queue-capacity` | `200` |
| `executor.thread-name-prefix` | `ds-aware-` |

## tenant · `scorpio.tenant`

| 键 | 缺省 |
|---|---|
| `enabled` | `true` |
| `multi-tenant` | `true` |
| `isolation-mode` | `FIELD` |
| `dev-header-resolver-enabled` | `false` |

`isolation-mode` 还有 `DATABASE`。生产不要开开发头。

## cache · `scorpio.cache`

| 键 | 缺省 |
|---|---|
| `enabled` | `true` |
| `application-code` | 空则回填 `spring.application.name`，再缺省 `scorpio` |

Redis 拓扑用 `spring.data.redis.*`。

## crypto · `scorpio.crypto`

| 键 | 缺省 |
|---|---|
| `enabled` | `true` |
| `symmetric-algorithm` | `SM4` |
| `asymmetric-algorithm` | `SM2` |
| `hash-algorithm` | `SM3` |
| `master-key` | 空 |
| `global-key` | 空 |
| `global-key-id` | `global` |

不自动生成密钥。国际栈可改为 `AES_GCM` / `RSA` / `SHA256`。

## protection · `scorpio.protection`

| 键 | 缺省 |
|---|---|
| `enabled` | `true` |
| `idempotent.lock-wait-time` | `3s` |
| `idempotent.token.expire` | `300s` |
| `idempotent.token.consumed-retention` | `60s` |
| `sign.paths` | `[]` |
| `sign.exclude-paths` | `[]` |
| `sign.window` | `300s` |
| `sign.apps.<appId>.secret-key` |  |
| `sign.apps.<appId>.previous-key` | 空 |
| `sign.apps.<appId>.tenant-id` | 空 |
| `sign.apps.<appId>.service-user-id` | 空 |
| `sign.apps.<appId>.rate-limit-qps` | 空=不限，`0`=显式熔断 |
| `circuit-breaker.failure-threshold` | `5` |
| `circuit-breaker.open-duration` | `30s` |

锁、限流、幂等策略在注解上，不在 yml。

## policy · `scorpio.policy`

| 键 | 缺省 |
|---|---|
| `enabled` | `true` |
| `refresh-interval` | `30s` |
| `defaults.auth` | `true` |
| `defaults.tenant` | `true` |
| `defaults.rate-limit` | `false` |
| `defaults.encrypt` | `false` |
| `defaults.log` | `false` |

`refresh-interval` 非正数关闭定时校准。`encrypt` / `log` 两维建位，当前不接线。

## auth · `scorpio.auth`

| 键 | 缺省 |
|---|---|
| `global-check` | `true` |
| `exclude-urls` | `[]` |
| `permission-source` | `session`（或 `provider`） |
| `timeout.<ClientType>.session` | `-1` |
| `timeout.<ClientType>.active` | `-1` |

会话超时、并发、token 名用 `sa-token.*`。

## datapermission · `scorpio.datapermission`

| 键 | 缺省 |
|---|---|
| `enabled` | `false` |

表与范围不在 yml，在四个扩展点。见 [datapermission](/modules/datapermission)。

## trans · `scorpio.trans`

| 键 | 缺省 |
|---|---|
| `enabled` | `true` |
| `cache-ttl` | `5m` |
| `unknown-value-policy` | `KEEP_VALUE` |
| `placeholder-text` | `未知` |
| `strict-provider-errors` | `false` |
| `max-batch-size` | `1000` |
| `max-depth` | `3` |
| `tenant-isolation` | `false` |

`unknown-value-policy`：`KEEP_VALUE`、`NULL`、`EMPTY`、`PLACEHOLDER`。

## mq · `scorpio.mq`

| 键 | 缺省 |
|---|---|
| `enabled` | `true` |
| `profile` | `local`（或 `reliable`） |
| `transport` | `local`（或 `redis`、`queue`） |
| `queue.type` | `rocketmq` |
| `queue.name-server` | `127.0.0.1:9876` |
| `queue.topic` | `scorpio-event` |
| `queue.producer-group` | `scorpio-mq-producer` |
| `queue.consumer-group` | `scorpio-mq-consumer` |
| `queue.stream-max-len` | `10000` |
| `event-packages` | `[]` |
| `outbox.dispatch-interval` | `5s` |
| `outbox.batch-size` | `100` |
| `outbox.lease-duration` | `30s` |
| `outbox.max-retries` | `8` |
| `outbox.backoff` | `5s,15s,30s,1m,2m,5m,10m,30m` |
| `outbox.retention` | `7d` |
| `outbox.cleanup-batch` | `500` |
| `outbox.payload-max-bytes` | `262144` |
| `broadcast.enabled` | `false` |

`outbox.*` 只在 `profile=reliable` 时生效。

## expression · `scorpio.expression`

| 键 | 缺省 |
|---|---|
| `enabled` | `true` |
| `max-length` | `2048` |
| `timeout` | `3s` |
| `max-loop-count` | `10000` |
| `max-stack-depth` | `64` |
| `max-dependency-depth` | `3` |
| `cache-max-size` | `2000` |
| `trace.enabled` | `false` |
| `trace.include-input` | `false` |
| `trace.include-output` | `false` |

超时、循环、栈深是单表达式预算。

## file · `scorpio.file`

| 键 | 缺省 |
|---|---|
| `enabled` | `true` |
| `profile` | 空。无 Store→`path`；有 Store→必须显式 `library` 或 `ops` |
| `persistence` | `ephemeral`（或 `durable`） |
| `governance` | `true` |
| `require-tenant` | `true` |
| `allow-all-types` | `false` |
| `domain` | 空。path 档必填 |
| `public-path-prefix` | `/files` |
| `public-content-path-prefix` | `/file/public` |
| `exposure` | `embedded`（或 `external`） |
| `access` | `none`（或 `login`） |
| `max-file-size` | `100MB` |
| `max-tenant-bytes` | `10GB` |
| `allowed-types` | jpg、jpeg、png、gif、webp、pdf、doc、docx、xls、xlsx、ppt、pptx、txt、csv、zip、dmg |
| `dangerous-types` | jsp、jspx、php、asp、aspx、exe、bat、cmd、sh、html、htm、js、vue、svg、jar、war、dll、so |
| `presigned-url-ttl` | `5m` |
| `presign-hmac-secret` | 空=进程随机 |
| `presign-hmac-secret-previous` | 空 |
| `delete-grace-period` | `7d` |
| `local-storage-path` | `./data/file` |
| `base-path` | 空则回落 `local-storage-path` |
| `multipart.active-timeout` | `30m` |
| `multipart.paused-retention` | `7d` |
| `multipart.max-parts` | `10000` |
| `audit.enabled` | `true` |
| `audit.audit-exempt-types` | `[]` |
| `audit.preview-audit-enabled` | `false` |
| `audit.retention` | `180d` |

`profile` 合法值：`path`、`object`、`transfer`、`library`、`ops`。path 三档必须 `governance=false`，且不能同时存在台账 Store。空 profile 且已有 Store 时启动失败。

## excel · `scorpio.excel`

| 键 | 缺省 |
|---|---|
| `enabled` | `true` |
| `profile` | `sync`（或 `task`） |
| `max-import-rows` | `50000` |
| `batch-import-size` | `200` |
| `sync-export-row-threshold` | `10000` |
| `max-export-rows` | `1000000` |
| `task-retention` | `24h` |
| `unknown-column-strategy` | `ignore`（或 `error`） |

出现即失败的旧键：`mask-enabled`、`permission-enabled`、`batch-import-enabled`、`simple-mode`、`endpoint-enabled`。

## job · `scorpio.job`

| 键 | 缺省 |
|---|---|
| `enabled` | `true` |
| `profile` | `memory`（或 `jdbc`） |
| `recovery-timeout` | `15m` |
| `log-retention-days` | `90` |
| `cleanup-batch` | `500` |
| `cleanup-interval` | `5m` |
| `retry-backoff` | `1s,5s,15s,30s,60s` |
| `max-retry-count` | `5` |

`profile` 须与 `spring.quartz.job-store-type` 对齐。

## dynamic

无配置键。语句由 `QuerySpec` / `UpdateSpec` / `InsertSpec` / `DeleteSpec` / `DialectDdlBuilder` 在代码里生成。

## sso · `scorpio.sso`

| 键 | 缺省 |
|---|---|
| `enabled` | `false` |
| `protocol-endpoint-enabled` | `true` |
| `h5-endpoint-enabled` | `true` |
| `sample-handlers-enabled` | `true` |
| `server.enabled` | `false` |
| `client.enabled` | `false` |

ticket、secret、server-url 用 `sa-token.sso-server.*` 与 `sa-token.sso-client.*`。

## social · `scorpio.social`

| 键 | 缺省 |
|---|---|
| `enabled` | `false` |
| `http-timeout-ms` | `15000` |
| `platforms.<DINGTALK\|GITEE>.client-id` |  |
| `platforms.<...>.client-secret` |  |
| `platforms.<...>.redirect-uri` |  |
| `platforms.<...>.authorize-url` | 空 |
| `platforms.<...>.token-url` | 空 |
| `platforms.<...>.user-info-url` | 空 |
| `platforms.<...>.http-timeout-ms` | 空则用全局 |

平台键只认枚举名 `DINGTALK`、`GITEE`。业务 `SocialPlatformConfigSource` 与 yml 同时存在时，扩展点整份优先，不按字段合并。

## oauth · `scorpio.oauth`

| 键 | 缺省 |
|---|---|
| `enabled` | `false` |
| `oidc.enabled` | `true` |
| `oidc.issuer` | 空=按当前请求推导 |
| `oidc.id-token-timeout` | `600` |
| `oidc.jwks-path` | `/oauth2/jwks` |
| `oidc.discovery-path` | `/.well-known/openid-configuration` |
| `oidc.key-store-dir` | 空=仅内存 |
| `pkce.enabled` | `true` |
| `device.enabled` | `true` |
| `device.code-timeout` | `600` |
| `device.interval` | `5` |
| `device.verification-uri` | 空=issuer + `/oauth2/device` |

客户端与授权类型开关用 `sa-token.oauth2-server.*`。

## open · `scorpio.open`

| 键 | 缺省 |
|---|---|
| `enabled` | `false` |
| `paths` | `[]` |
| `idempotency.snapshot-ttl` | `24h` |
| `idempotency.lock-wait` | `3s` |
| `policy.refresh-interval` | `30s` |

签名窗口与应用密钥在 `scorpio.protection.sign`。禁止 `paths: /**`。

## outbound · `scorpio.outbound`

| 键 | 缺省 |
|---|---|
| `enabled` | `false` |
| `profile` | `strict`（或 `public`、`platform`） |
| `rules` | `[]` |
| `connect-timeout` | `3s` |
| `read-timeout` | `5s` |
| `write-timeout` | `5s` |
| `call-timeout` | `10s` |
| `max-request-bytes` | `1048576` |
| `max-response-bytes` | `2097152` |
| `redirects-enabled` | `false` |
| `max-redirects` | `3` |
| `bulkhead.max-concurrent` | `32` |
| `snapshot.refresh-interval` | `60s` |
| `audit.slow-threshold` | `3s` |
| `audit.record-all-success` | `false` |
| `signed-scenes` | `[]` |
| `signer.secrets` | `{}` |
| `signer.app-id` | 空 |

`rules[]`：`scene`、`protocol`（缺省 `https`）、`host`、`port`、`port-start`、`port-end`、`allow-private`（`false`）、`allow-http`（`false`）、`enabled`（`true`）、`scope-type`（`PLATFORM`）、`tenant-id`。

## websocket · `scorpio.websocket`

| 键 | 缺省 |
|---|---|
| `enabled` | `false` |
| `router` | `auto` |
| `host` | `0.0.0.0` |
| `port` | `18081` |
| `path` | `/ws` |
| `allowed-origins` | `[]` |
| `auth-timeout` | `5s` |
| `heartbeat-interval` | `10s` |
| `idle-timeout` | `60s` |
| `max-frame-size` | `65536` |
| `max-connections-per-user` | `5` |
| `max-connections-per-tenant` | `0` |
| `max-unauthenticated-connections` | `1024` |
| `max-channels-per-session` | `100` |
| `low-water-mark` | `32768` |
| `high-water-mark` | `65536` |
| `rate-limit.messages-per-second` | `20` |
| `rate-limit.bytes-per-second` | `1048576` |

水位单位是字节。`router` 只接受 `auto`、`local`、`redis`。

## plugin 与 plugin-runtime · `scorpio.plugin`

runtime 没有独立前缀。

| 键 | 缺省 |
|---|---|
| `enabled` | `false` |
| `descriptor-dir` | `./plugins` |
| `feature-gate.check-mode` | `STRICT`（或 `STARTUP`） |
| `package-limits.max-package-size` | `8388608` |
| `package-limits.max-total-unpacked` | `33554432` |
| `package-limits.max-file-size` | `4194304` |
| `package-limits.max-entries` | `2000` |
| `runtime.host-enabled` | `false` |
| `runtime.trusted-keys` | `{}` |
| `runtime.health-timeout` | `30s` |
| `runtime.swap-grace` | `5s` |

不要写 `scorpio.plugin-runtime.enabled`。

## 模块说明

每个模块页的「配置面」与本表对齐：[模块一览](/guide/map)。场景接线从 [仅 API 服务](/recipes/api-only) 进入示例目录。
