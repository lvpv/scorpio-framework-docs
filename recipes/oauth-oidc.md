---
title: OAuth/OIDC 授权服务器
description: 显式打开 oauth，与 auth 共用会话，PKCE 与发现文档
---

# 配方：OAuth/OIDC 授权服务器

本进程是授权服务器，不是「用某个 IdP 登录」。用户验身仍在业务 SPI。令牌与 Sa 会话共用约定：access 是绝对寿命，oauth 打开后强制 `autoRenew=false`，高于 yml。

`scorpio.oauth.enabled` 缺省 **false**。未打开时不装配 `/oauth2/*` 与发现文档。

## 目标架构

```text
客户端
  → /oauth2/authorize
  → 用户已登录（auth 会话）或交互补登录
  → /oauth2/token（授权码 / 刷新 / 密码 / 客户端凭证 / 短信 / 扫码 / 社交 / 设备码）
  → OauthUserAuthenticator（password、sms_code、qr_code、social）
  → access_token 与 auth 会话
OIDC（缺省随 oauth 打开）
  → /.well-known/openid-configuration
  → /oauth2/jwks
  → id_token
```

客户端登记走 Sa-Token 官方数据加载（`SaClientModel`），不在 `scorpio.oauth` 里镜像一份客户端表。协议超时同样用 `sa-token.oauth2-server.*`。

## 完整依赖清单

```xml
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-auth</artifactId>
</dependency>
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-oauth</artifactId>
</dependency>
```

`oauth` 依赖 `auth`。社交登录再引 `scorpio-framework-social`，并实现 `authenticateSocial`。短信、扫码没有独立模块，验身方法在同一个 `OauthUserAuthenticator` 里。

## 关键配置

```yaml
scorpio:
  oauth:
    enabled: true
    oidc:
      enabled: true
      issuer: https://login.example.com
      id-token-timeout: 600
      jwks-path: /oauth2/jwks
      discovery-path: /.well-known/openid-configuration
      key-store-dir: ${user.home}/.scorpio/oauth-oidc
    pkce:
      enabled: true
    device:
      enabled: true
      code-timeout: 600
      interval: 5
      verification-uri: ""
  auth:
    global-check: true
    exclude-urls:
      - /oauth2/**
      - /.well-known/openid-configuration
sa-token:
  oauth2-server:
    enable-authorization-code: true
    enable-client-credentials: true
    enable-password: false
```

`issuer` 为空时，发现文档与 `id_token` 按当前请求 URL 推导。生产应写绝对 Issuer。`key-store-dir` 为空则 RSA 只在内存，重启后密钥变化，已发出的 `id_token` 无法再验。目录里有 `oidc-rsa.json` 则加载，否则生成并写入。

PKCE 缺省开启：授权码请求必须带 `code_challenge`，换票必须带 `code_verifier`（S256）。设备码缺省开启，轮询间隔 5 秒，`verification-uri` 为空时用 issuer + `/oauth2/device`。

密码模式缺省不要对公网打开。官方开关在 `sa-token.oauth2-server`，本模块只提供 `password` 授权处理器。

## 关键 Java

`OauthUserAuthenticator` 是验身 **S-Fail**（启用 password / sms / qr / social 时必须能调用；未使用的方法也应有明确失败，不要返回万能用户）。

```java
@Bean
OauthUserAuthenticator oauthUsers(LoginService login) {
    return new OauthUserAuthenticator() {
        @Override
        public OauthAuthenticatedUser authenticatePassword(String username, String password) {
            return login.byPassword(username, password);
        }

        @Override
        public OauthAuthenticatedUser loadActiveUser(long userId) {
            return login.requireActive(userId);
        }
        // authenticateSms / authenticateQr / authenticateSocial 按已开放的 grant 实现
    };
}
```

`/oauth2/userinfo` 的声明由 `OauthUserInfoLoader` 提供（**S-Degrade**，没有则端点缺少业务声明）。按 scope 返回 map，不要把密码或刷新令牌放进去。

客户端模型使用官方 `SaClientModel`（或子类 `ScorpioClientModel` 携带会话并发策略）。注册方式保持 Sa-Token 的 DataLoader，框架不另做一张客户端表。

端点（启用后）：

| 路径 | 作用 |
|---|---|
| `/oauth2/authorize` | 授权 |
| `/oauth2/token` | 换票，含自定义 grant |
| `/oauth2/client_token` | 客户端凭证 |
| `/oauth2/userinfo` | OIDC userinfo |
| `/oauth2/jwks` | 公钥，免登录 |
| `/.well-known/openid-configuration` | 发现文档 |
| `/oauth2/device_authorization` | RFC 8628 |
| `/oauth2/device` 与 `/oauth2/device/confirm` | 用户确认 |

自定义 grant：`sms_code`、`qr_code`、`social`，以及设备码 URN `urn:ietf:params:oauth:grant-type:device_code`。

## 验收步骤

1. `enabled=false` 时上述路径不存在。
2. 打开后发现文档的 `issuer` 与配置一致，JWKS 可被依赖方拉取。
3. 授权码不带 PKCE 被拒绝；带 S256 challenge 与 verifier 能换到 access token。
4. 用该 access token 调用受 `auth` 保护的接口可通过 `checkLogin`。
5. 重启后（配置了 `key-store-dir`）同一把公钥仍能验过重启前的 `id_token`。
6. 登出后关联的刷新令牌按监听器作废，旧 refresh 不能再换票。
7. 密码模式在公网配置中保持关闭，除非你明确接受该 grant。

## 失败排查

| 现象 | 先看 |
|---|---|
| 端点 404 | `scorpio.oauth.enabled` 仍是 false |
| 授权前被要求登录 | 正常。`AUTHORIZE_NEED_LOGIN`（业务码 10010020001）表示还没有 auth 会话 |
| 换票报 PKCE | `pkce.enabled=true` 但客户端没带 challenge / verifier |
| 发现文档 issuer 飘 | `oidc.issuer` 为空，随请求 Host 变化 |
| 重启后 id_token 验签失败 | `key-store-dir` 为空或目录不可写 |
| 会话被滑动续期 | 不应发生。oauth 覆盖 `autoRenew=false`；若仍续期，检查是否有另一处改写 Sa 配置且顺序更后 |
| 社交换票失败 | 未引 social，或 `authenticateSocial` 未按绑定用户 `loadActiveUser` |
| 客户端不存在 | DataLoader 未登记该 `client_id`。不要到 `scorpio.oauth` 下找客户端列表 |

## 模块深潜

- [oauth](/modules/oauth)
- [auth](/modules/auth)
- [sso](/modules/sso)：跨应用会话传播，不是 OAuth 服务器
- [social](/modules/social)
- 对照 [identity-example](/reference/identity-example)
