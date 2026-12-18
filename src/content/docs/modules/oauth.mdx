---
title: oauth
description: scorpio-framework-oauth 模块深潜
---

授权服务器：一套票，access token 就是 Sa-Token 会话值。密码、短信、二维码、社交、设备码、刷新、授权码（含 PKCE）和客户端凭证都走 `POST /oauth2/token`。本模块默认关闭。领域地图见 [身份与会话](/domains/identity)，登录配方见 [最小登录](/recipes/minimal-login)。

## 何时引入 / 何时不要

**引入：** 第三方或自有前端要按 OAuth2 换票，需要 refresh、OIDC、PKCE 或设备码。

**不要引入：** 只有浏览器会话、用 [auth](/modules/auth) 的 `AuthSession.login` 即可。引入并 `enabled=true` 之后，会强制 `sa-token.auto-renew=false`，滑动续期不再延长 access 的绝对寿命。

客户端登记、access/refresh 超时仍用官方 `sa-token.oauth2-server.*`。本配置面只放开箱开关和 OIDC / PKCE / Device。

## 场景

- 管理端密码登录：`grant_type=password`。`PasswordGrantHandler` 调 `OauthUserAuthenticator.authenticatePassword`，父类签发 access token，会话值与 token 相同，寿命取客户端的 access TTL。
- 短信、扫码：`sms_code`、`qr_code`，分别调用 `authenticateSms`、`authenticateQr`。
- 社交两段：业务先走 [social](/modules/social) 的 `authorize` / `complete`，再 `POST /oauth2/token`，`grant_type=social`，表单 `platform` 与 `social_user_id`。social 模块打开时 `SocialGrantHandler` 用 `requireBound`，再 `loadActiveUser`。social 没开则回落 `authenticateSocial`。
- 刷新：`grant_type=refresh_token`。签发新的 Sa/AT，旧票留到自然过期。同一 refresh token 表示一次登录。登出或踢人按 refresh token 整组清理。
- 授权码：官方流程加 PKCE。`pkce.enabled=true`（默认）时申请授权码必须带 `code_challenge`，换票必须带 `code_verifier`。
- 设备：`POST /oauth2/device_authorization`，用户在 `POST /oauth2/device/confirm` 确认，再换票。
- 客户端凭证：`POST /oauth2/client_token`。`private_key_jwt` 使用 `client_assertion` 和客户端上的公钥 PEM。
- OIDC：scope 含 `oidc` 时发 `id_token`（RS256）。`GET /oauth2/jwks` 与 `GET /.well-known/openid-configuration` 免登录。
- 记住我：只影响前端是否保存 refresh。服务端 TTL 不因此变长。业务若要拉长绝对寿命，在 auth 侧用 `renewTimeout`，不要打开 `autoRenew`。

## 与 auth 的 autoRenew

优先级（低到高）：官方构造默认，auth 填空的产品默认，`sa-token.yml`，auth 钉死项，**oauth 覆盖 `autoRenew`**，再然后是 DB SPI 热刷的 7 个字段。

| 进程 | `autoRenew` | 结果 |
|---|---|---|
| 只有 auth，没有本模块 | 官方默认 `true`，yml 可改 | 续的是 `activeTimeout`，不是绝对 `timeout` |
| auth 加 DB SPI | SPI 不改 `autoRenew` | 热刷 timeout、activeTimeout、并发、共享、最大登录数 |
| `scorpio.oauth.enabled=true` | 强制 `false`，高于 yml | access 绝对寿命。续命靠 refresh，或业务调用 `renewTimeout` |
| oauth 与 DB SPI 同时在 | SPI 仍可热刷 timeout 等 | `refresh()` 冲不掉 `autoRenew=false` |

实现是 `OauthAuthSettingsOverlay`，顺序晚于 auth 的产品默认。禁用本模块后 overlay 不装配，`sa-token.auto-renew` 回到 yml。

记住我表单字段是 `remember_me=true`，只给前端。服务端不把 access TTL 改成「直到登出」。

## 最小可运行

```xml
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-oauth</artifactId>
</dependency>
```

```yaml
scorpio:
  oauth:
    enabled: true
    oidc:
      enabled: true
      issuer: http://127.0.0.1:19102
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
sa-token:
  oauth2-server:
    # 客户端、access/refresh 超时走官方键
```

`issuer` 空则 discovery 和 id_token 按当前请求 URL 推导。`key-store-dir` 空则 RSA 只在内存；目录里有 `oidc-rsa.json` 则加载，没有则生成并写入。

## 配置面

前缀 `scorpio.oauth`。总开关默认 `false`。

| 键 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `enabled` | boolean | `false` | `true` 才装配协议入口、Strategy、各 Grant |
| `oidc.enabled` | boolean | `true` | 随 oauth 开启。`id_token`、discovery、JWKS |
| `oidc.issuer` | string | 空 | 空则按请求推导 |
| `oidc.id-token-timeout` | long | `600` | 秒。写入官方 `sa-token.oauth2-server.oidc.id-token-timeout` |
| `oidc.jwks-path` | string | `/oauth2/jwks` | 挂在 oauth2 下，免登录 |
| `oidc.discovery-path` | string | `/.well-known/openid-configuration` | Discovery |
| `oidc.key-store-dir` | string | 空 | 空=仅内存。非空则读写 `oidc-rsa.json` |
| `pkce.enabled` | boolean | `true` | 授权码必须 challenge，换票必须 verifier |
| `device.enabled` | boolean | `true` | 设备码授权 |
| `device.code-timeout` | long | `600` | `device_code` / `user_code` 秒 |
| `device.interval` | int | `5` | 建议轮询间隔，秒 |
| `device.verification-uri` | string | 空 | 空则 `issuer + /oauth2/device` |

官方前缀里的客户端 secret、授权类型、scope、access/refresh 超时不在上表。`pkce` 下没有单独的 `required` 键；开关就是 `enabled`。

令牌 `extraData`（`OauthTokenExtra`）：`username`、`clientId` 为字符串；`tenantId`、`userId` 为 Long；`rememberMe` 为 Boolean。

## 主路径用法

验身由业务实现。五个方法都要给出可登录用户；失败抛业务异常，不要返回 null。

```java
@Component
public class AppOauthAuthenticator implements OauthUserAuthenticator {
    @Override
    public OauthAuthenticatedUser authenticatePassword(String username, String password) {
        User user = users.verify(username, password);
        return new OauthAuthenticatedUser(user.getId(), user.getUsername());
    }

    @Override
    public OauthAuthenticatedUser authenticateSms(String phone, String code) {
        return users.bySms(phone, code);
    }

    @Override
    public OauthAuthenticatedUser authenticateQr(String qrCodeId) {
        return users.byQr(qrCodeId);
    }

    @Override
    public OauthAuthenticatedUser authenticateSocial(String platform, String socialUserId) {
        return users.bySocial(platform, socialUserId);
    }

    @Override
    public OauthAuthenticatedUser loadActiveUser(long userId) {
        return users.requireActive(userId);
    }
}
```

客户端实现 Sa-Token 的 `SaOAuth2DataLoader`：`allowGrantTypes`、`contractScopes`。scope 要含 `openid` / `oidc` 才会发 `id_token`。userinfo 和 id_token 的额外声明可选：

```java
@Component
public class AppUserInfoLoader implements OauthUserInfoLoader {
    @Override
    public Map<String, Object> load(long userId, List<String> scopes) {
        if (!scopes.contains("profile")) {
            return Map.of();
        }
        return Map.of("name", users.nameOf(userId));
    }
}
```

密码换票（示意）：

```http
POST /oauth2/token
Content-Type: application/x-www-form-urlencoded

grant_type=password&username=ada&password=secret&client_id=console
```

刷新后会话值改变。旧 access 在剩余寿命内仍可通过，直到过期；整组撤销发生在登出监听 `OauthLogoutRefreshRevokeListener`。

内省：`POST /oauth2/introspect`。设备确认页基址用 `device.verification-uri`。

## SPI 与扩展

<StrategyLegend />

<SpiCard name="OauthUserAuthenticator" strategy="S-Fail" when="password、sms、qr、social 以及 loadActiveUser 都要实现。没有这个 Bean 时对应 Grant 不装配。" />
<SpiCard name="OauthUserInfoLoader" strategy="S-Degrade" when="可选。缺席时 userinfo 与 id_token 只有官方默认声明。" />
<SpiCard name="SaOAuth2DataLoader" strategy="S-Fail" when="官方客户端装载口。未登记客户端时协议入口无法发票。配置在 sa-token.oauth2-server，不在 scorpio.oauth。" />

Grant 处理器已内置。要改密码验密规则，改 `OauthUserAuthenticator`，不要再包一层登录 Controller 去调 `StpUtil.login`。会话由本模块和 [auth](/modules/auth) 的 Strategy 对齐。

## 与其它模块的配合

- [auth](/modules/auth）：共用 Sa 会话。oauth 打开后 `autoRenew=false`。白名单要放行 `/oauth2/**` 与 discovery。auth 的 `exclude-urls` 或 `ExcludePathContributor` 负责这件事，本模块也注册了一份排除贡献。
- [social](/modules/social）：`grant_type=social` 优先 `requireBound`。未启用 social 时走 `authenticateSocial`。
- [sso](/modules/sso) 是跨应用票据，不是本模块的授权码。一个进程可以同时开，路径不要叠在 `/oauth2` 与 `/sso` 上。
- [tenant](/modules/tenant）：`extraData.tenantId` 由发票时的上下文写入。资源服务器读到 token 后仍要按 auth 的方式还原租户。
- 记住我若要改绝对 timeout，调用 auth 的续期 API。SPI 热刷可以改 `timeout`，但改不回 `autoRenew=true`。

## 常见失败

| 现象 | 处理 |
|---|---|
| 没有任何 `/oauth2` 路由 | `scorpio.oauth.enabled` 仍是 false |
| yml 写了 `auto-renew: true` 仍不滑动 | oauth 已启用。access 用绝对 TTL；要续命走 refresh |
| SPI `refresh()` 后 autoRenew 又变 true | 不会发生。overlay 不在热刷字段里 |
| 只有 auth 的进程也变成不续期 | 检查是否传递依赖并打开了 `scorpio.oauth.enabled` |
| 密码换票 失败 | `OauthUserAuthenticator` 未注册，或 `authenticatePassword` 抛错 |
| 没有 id_token | 客户端 scope 未含 `oidc`，或 `oidc.enabled=false` |
| JWKS 每次重启都变 | `key-store-dir` 为空，密钥只在内存。指定目录以保留 `oidc-rsa.json` |
| 授权码缺少 challenge 被拒 | `pkce.enabled=true`。公开客户端按 RFC 7636 带 S256 |
| 社交换票找不到用户 | 先 `bind`，再拿 `openId` 换票。social 未启用时实现 `authenticateSocial` |
| 刷新后旧请求仍成功 | 旧 access 保留到自然过期。要立刻失效走登出整组撤销 |
| 设备码马上无效 | `device.code-timeout`。轮询间隔用响应里的 `interval`，不要快于 `device.interval` |
| `private_key_jwt` 失败 | 客户端模型要有 `clientPublicKeyPem` |

## 对照示例

`scorpio-identity-example` 同时打开 auth 与 oauth：验密在 `OauthUserAuthenticator`，发会话在本模块，`autoRenew` 保持 false。只做后台登录、不发第三方票的进程不要把 `enabled` 设为 true。
