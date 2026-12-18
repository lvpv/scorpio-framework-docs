---
title: 防护与策略
description: 幂等、签名、路径策略、开放面与字段密文
---

# 防护与策略

涉及：[protection](/modules/protection)、[policy](/modules/policy)、[open](/modules/open)、[crypto](/modules/crypto)。

四件事不要叠成一个开关：

- 锁 / 幂等 / 限流 / 入站签名 → `protection`（策略在注解，签名路径 opt-in）
- 路径级五维默认值 → `policy`（auth、tenant、rateLimit、encrypt、log）
- 机器调用的开放面 → `open`（缺省关，打开后 fail-closed）
- 落库密文 → `crypto` + mybatis `@EncryptedField`

`policy.defaults.encrypt` 与 `defaults.log` 只建位，当前不接线。字段加密不要等这两个布尔值。

## 推荐坐标

| 形态 | 坐标 | 配置要点 |
|---|---|---|
| 登录用户防重 | `protection` + `cache` | `@Idempotent`，`sign.paths=[]` |
| 开放给合作方 | `web` + `protection` + `open` + `cache` | `open.enabled=true`，`paths` 收窄，`sign.apps` 或 `SignAppProvider` |
| 字符串列加密 | `mybatis` + `crypto` | 显式 `global-key`。租户密钥再配 `master-key` 与 `CryptoKeyProvider` |
| 按路径关鉴权 | `policy` + `auth` | 改 `defaults.auth` 或 `PolicyStore` 行，而不是拆掉 `global-check` |

配方：[幂等写接口](/recipes/idempotent-api)、[开放 API](/recipes/open-api)、[字段加密落地](/recipes/field-crypto)。

## 反模式

- 开放接口只用 `@Idempotent`，不验签。机器调用的回放键是 `Idempotency-Key` + appId，在 open 里。
- `@OpenApi(sign=false, idempotent=true)`。免签不能开幂等。
- `open.paths: /**`。
- 没配 `global-key` 仍期望加密列「先明文、以后再补密钥」。解析链 fail-closed。
- 用加密列做 `eq` 查询。条件值不会被加密。
- 签名窗口、应用密钥在 `scorpio.open` 下再写一份。open 只持幂等 TTL 和策略校准。
- Redis 挂了仍希望限流放行。protection 的限流是 fail-closed。
