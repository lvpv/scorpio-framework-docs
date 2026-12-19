---
title: 身份与会话
description: 登录会话、OAuth 授权服务器、SSO 与外部 IdP
---

# 身份与会话

涉及：[auth](/modules/auth)、[oauth](/modules/oauth)、[sso](/modules/sso)、[social](/modules/social)。

密码校验由你的项目完成。普通登录在核对账号后调用 `AuthSession.login`。如果要把本服务做成授权服务器，再打开 `oauth`，用户校验通过 `OauthUserAuthenticator` 提供。

## 推荐坐标

| 形态 | 坐标 | 配置要点 |
|---|---|---|
| 自有登录 | `web` + `auth` | `global-check=true`，登录路径放进 `exclude-urls`。必须有 `AuthProvider` |
| 授权服务器 | 再加 `oauth` | `scorpio.oauth.enabled=true`。客户端登记走 `sa-token.oauth2-server`，不进 `scorpio.oauth` |
| 跨应用 SSO | 再加 `sso` | `scorpio.sso.enabled=true`，并显式 `server.enabled` 或 `client.enabled` |
| 钉钉 / 码云 | 再加 `social` | `scorpio.social.enabled=true`。平台键只有 `DINGTALK`、`GITEE` |

示例：[最小登录会话](/recipes/minimal-login)、[OAuth/OIDC](/recipes/oauth-oidc)。联调对照 [identity-example](/reference/identity-example)。

## 反模式

- 业务代码直接 `StpUtil.login`。会话入口只有 `AuthSession`。
- 同一方法叠加 `@SaCheckApiKey` 与 `@SaCheckPermission`。ApiKey 不建立 Stp 会话。
- 未设 `scorpio.oauth.enabled=true` 就请求 `/oauth2/token`。端点不会装配。
- 在 `scorpio.oauth` 下抄一份客户端表或 ticket 超时。那些键属于 `sa-token.oauth2-server.*`。
- oauth 已打开仍把 `autoRenew` 改回 true。双票要求绝对寿命，模块会覆盖该值。
- 把 SSO 当成 OAuth。SSO 传播的是已有会话，不发行 OIDC `id_token`。
- 公网开启密码模式（`sa-token.oauth2-server` 的 password 开关）却没有额外客户端认证。
