---
title: social
description: scorpio-framework-social 模块深潜
---

外部身份源登录：当前内置钉钉和码云。本模块发起到第三方的授权并换档案，绑定关系存在业务实现的 `SocialAccountStore`。它不是本系统的 OAuth2 授权服务器，那是 [oauth](/modules/oauth)。默认关闭。领域地图见 [身份与会话](/domains/identity)。

HTTP 使用 JDK `HttpClient`，JSON 使用 core 的 `JsonUtils`。没有 JustAuth。

## 何时引入 / 何时不要

**引入：** 用户用钉钉或码云登录，或要把 openId 绑到已有账号。

**不要引入：** 只做账号密码。验密放在 oauth 的 `OauthUserAuthenticator` 或业务登录服务。未开本模块时，oauth 的 `grant_type=social` 会回落 `authenticateSocial`，由那一个方法自己解释 `platform` 和 `social_user_id`。

`enabled=false` 时不装配客户端和 `SocialLoginService`。

## 场景

- 纯会话：Controller 调 `authorize`，浏览器去第三方，回调里 `loginByCode`。内部走 [auth](/modules/auth) 的 `AuthSession`，不改 auth 的配置，也不发 refresh token。
- 已有 openId：`loginByOpenId`，要求 Store 里已经有绑定。
- 先绑定再发 OAuth 票：`/social/*` 上 `authorize` 与 `complete`，得到平台和 openId；再 `POST /oauth2/token`，`grant_type=social`，表单 `platform`、`social_user_id`。`SocialGrantHandler` 调 `requireBound`，然后 `loadActiveUser`。
- 账号设置页：已登录用户 `bind(userId, profile)`，解绑 `unbind(userId, platform, openId)`。解绑校验归属，不能凭 openId 解掉别人的绑定。
- 配置在 yml：`platforms.DINGTALK` / `platforms.GITEE`。键必须是枚举名，非法键绑定失败。
- 配置在库：实现 `SocialPlatformConfigSource`。与 yml 同时存在时，业务 SPI 优先，不把两边的字段拼成一份。
- 只开一个平台：yml 里只写 `DINGTALK`。`platforms()` 只列出能读到完整配置的平台。

## 最小可运行

```xml
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-social</artifactId>
</dependency>
```

```yaml
scorpio:
  social:
    enabled: true
    http-timeout-ms: 15000
    platforms:
      DINGTALK:
        client-id: ${DINGTALK_CLIENT_ID}
        client-secret: ${DINGTALK_CLIENT_SECRET}
        redirect-uri: https://app.example.com/social/dingtalk/callback
      GITEE:
        client-id: ${GITEE_CLIENT_ID}
        client-secret: ${GITEE_CLIENT_SECRET}
        redirect-uri: https://app.example.com/social/gitee/callback
        http-timeout-ms: 20000
```

还要一个 `SocialAccountStore` Bean。没有它，启用后启动失败：`SOCIAL_ACCOUNT_STORE_REQUIRED`。平台配置两边都没有：`SOCIAL_PLATFORM_CONFIG_REQUIRED`。

## 配置面

前缀 `scorpio.social`。

| 键 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `enabled` | boolean | `false` | `true` 才装配 |
| `http-timeout-ms` | int | `15000` | 调用 IdP 的超时，毫秒 |
| `platforms.DINGTALK.client-id` | string | 空 | 应用 ID。`GITEE` 同结构 |
| `platforms.*.client-secret` | string | 空 | 应用密钥 |
| `platforms.*.redirect-uri` | string | 空 | 回调地址，需与开放平台登记一致 |
| `platforms.*.authorize-url` | string | 空 | 覆盖内置授权地址 |
| `platforms.*.token-url` | string | 空 | 覆盖换票地址 |
| `platforms.*.user-info-url` | string | 空 | 覆盖用户信息地址 |
| `platforms.*.http-timeout-ms` | int | 空 | 该平台覆盖全局超时 |

内置连接器只有 `SocialPlatform.DINGTALK` 与 `GITEE`。新增平台要新的 `SocialClient` Bean，一个 platform 只能有一个，重复则 `SOCIAL_CLIENT_DUPLICATE`，找不到则 `SOCIAL_CLIENT_NOT_FOUND`。

## 主路径用法

绑定表：

```java
@Component
public class JdbcSocialAccountStore implements SocialAccountStore {
    @Override
    public SocialBoundUser findBound(SocialPlatform platform, String openId) {
        return rows.find(platform.code(), openId);
    }

    @Override
    public SocialBoundUser bind(Long userId, SocialProfile profile) {
        return rows.upsert(userId, profile);
    }

    @Override
    public void unbind(Long userId, SocialPlatform platform, String openId) {
        rows.deleteOwned(userId, platform.code(), openId);
    }
}
```

跳转与纯会话登录：

```java
SocialAuthorizeTicket ticket = socialLoginService.authorize("DINGTALK");
// 浏览器打开 ticket.authorizeUrl()（已带 state）

SessionToken session = socialLoginService.loginByCode("DINGTALK", code, state, null);
```

只换档案、不登录：

```java
SocialCallbackResult done = socialLoginService.complete("GITEE", code, state);
SocialProfile profile = socialLoginService.exchange("GITEE", code);
SocialBoundUser bound = socialLoginService.requireBound("GITEE", profile.openId());
```

`requireBound` 在未绑定时失败，oauth 的 social grant 依赖这个失败来拒绝发票。

库表配置源（order 默认 0，优先于 yml）：

```java
@Component
public class DbSocialConfigSource implements SocialPlatformConfigSource {
    @Override
    public SocialPlatformConfig getConfig(SocialPlatform platform) {
        return repository.findComplete(platform).orElse(null);
    }
}
```

返回 null 表示本源没有这份平台，链上继续。先命中的完整配置直接使用，缺了 `client-id` 的半份不会和 yml 补齐。

oauth 换票表单：

```http
POST /oauth2/token
Content-Type: application/x-www-form-urlencoded

grant_type=social&platform=DINGTALK&social_user_id=OPEN_ID&client_id=console
```

## SPI 与扩展

<StrategyLegend />

<SpiCard name="SocialAccountStore" strategy="S-Fail" when="enabled=true 时必须有绑定存储。本模块不建表。未注册 SOCIAL_ACCOUNT_STORE_REQUIRED。" />
<SpiCard name="SocialPlatformConfigSource" strategy="S-Default" when="yml 源优先级最低。业务源 order 默认 0，先命中完整配置先用，不合并字段。两边都没有则 SOCIAL_PLATFORM_CONFIG_REQUIRED。" />
<SpiCard name="SocialClient" strategy="S-Default" when="钉钉与码云已内置。自定义平台另注册一个实现。同一 platform 第二个 Bean 启动失败。" />

`authorize` 的 state 由服务生成。回调必须带回配对的 state，避免把授权码套到另一次跳转上。

## 与其它模块的配合

- [auth](/modules/auth）：`loginByCode` / `loginByOpenId` 得到 `SessionToken`。全局登录、权限注解、设备超时仍看 auth。本模块不调用 `StpUtil.login`。
- [oauth](/modules/oauth）：社交 grant 在 social 启用时不走 `authenticateSocial`。`OauthUserAuthenticator.loadActiveUser` 仍要实现，用来确认本系统用户可登录。oauth 的 `autoRenew=false` 与社交跳转无关，只要 oauth 开着就生效。
- [sso](/modules/sso）：第三方登录放在认证中心，客户端只收 SSO ticket。不要让每个业务系统各配一套钉钉密钥，除非它们本来就是不同应用。
- [tenant](/modules/tenant）：绑定表若按租户隔离，`findBound` 要带当前租户。框架的 Store 接口本身只有 platform 和 openId，租户条件写在实现里。
- 超时用本模块的 `http-timeout-ms`，不走 [outbound](/modules/outbound) 的策略表。协议上是固定的 IdP HTTP，没有复用出站策略源。

## 常见失败

| 现象 | 原因码 | 处理 |
|---|---|---|
| 启动失败 | `SOCIAL_ACCOUNT_STORE_REQUIRED` | 注册 `SocialAccountStore` |
| 启动失败 | `SOCIAL_PLATFORM_CONFIG_REQUIRED` | yml `platforms` 写全 client-id、secret、redirect-uri，或 SPI 返回完整配置 |
| 启动失败 | `SOCIAL_CLIENT_DUPLICATE` | 同一平台只留一个 `SocialClient` |
| 运行期找不到平台 | `SOCIAL_CLIENT_NOT_FOUND` | `platform` 用 `DINGTALK` 或 `GITEE`。自定义平台要有连接器 |
| yml 写了仍用旧密钥 | 业务 SPI 已命中 | SPI 优先且不合并。改库，或去掉业务源让 yml 生效 |
| 只改了 yml 的 secret、client-id 仍是库里的 | 同上 | 完整配置以先命中的源为准 |
| 回调 400 / state 失败 | state 与本次 `authorize` 不一致 | 回调原样带回 state，不要自己生成 |
| `requireBound` 失败 | 从未 `bind` | 先绑定再 `loginByOpenId` 或 social grant |
| `unbind` 无效果 | userId 与行不一致 | 解绑必须是绑定所有者 |
| oauth 社交票失败 | social 未启用 | 打开本模块，或在 authenticator 里实现 `authenticateSocial` |
| 第三方超时 | 默认 15 秒不够 | 调 `http-timeout-ms`，或该平台单独覆盖 |
| 重定向 URI 不匹配 | 与开放平台登记不一致 | `redirect-uri` 含协议、主机、路径，和后台逐字相同 |
| 非法枚举键被忽略 | yml key 不是 `DINGTALK`/`GITEE` | 用枚举名，不要用中文或小写别名 |

## 对照示例

身份示例的社交回调在业务 Controller：`authorize` 到 `loginByCode`（纯后台），或 `complete` 之后再向本系统 `/oauth2/token` 要 access/refresh（前后端分离）。绑定表是业务表，不在框架迁移脚本里。
