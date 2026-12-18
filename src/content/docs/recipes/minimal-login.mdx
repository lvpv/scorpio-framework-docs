---
title: 最小登录会话
description: web + auth：验密在业务，会话只经 AuthSession
---

# 配方：最小登录会话

自有账号密码登录。框架不验密、不建用户表。业务核对口令成功后，只通过 `AuthSession.login` 建立 Sa-Token 会话。

## 目标架构

```text
登录接口（业务验密）
  → AuthSession.login(userId, tenantId, username)
  → 返回 SessionToken
浏览器 / 调用方
  → Authorization: Bearer <token>
  → auth 全局 checkLogin（非白名单、非 @SaIgnore）
  → AuthProvider 提供角色与权限（session 预载或每次回源）
```

OAuth / OIDC 授权服务器不是这条链路，见 [OAuth/OIDC](/recipes/oauth-oidc)。

## 完整依赖清单

```xml
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-web</artifactId>
</dependency>
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-auth</artifactId>
</dependency>
```

`auth` 传递 `web`。会话存储走 Sa-Token 官方配置；用 Redis 时再配 `sa-token` 的 dao 与 `spring.data.redis`，不要在 `scorpio.auth` 里镜像官方键。

## 关键配置

```yaml
scorpio:
  auth:
    global-check: true
    permission-source: session
    exclude-urls:
      - /auth/login
      - /auth/captcha
sa-token:
  token-name: Authorization
  token-prefix: Bearer
  timeout: 86400
  active-timeout: -1
  is-concurrent: true
  is-share: false
```

`permission-source=session`：登录时把 `AuthProvider` 的角色/权限预载进 Account-Session。改成 `provider` 则每次鉴权回查 SPI。设备差异用 `scorpio.auth.timeout.<ClientType>` 的 `session` / `active`（秒，`-1` 跟全局）。

## 关键 Java

`AuthProvider` 是 **S-Fail**：没有这个 Bean，auth 不能完成权限回源。

```java
@Bean
AuthProvider authProvider(UserDirectory users) {
    return new AuthProvider() {
        @Override
        public Set<String> findPermissions(Long userId) {
            return users.permissionsOf(userId);
        }

        @Override
        public Set<String> findRoles(Long userId) {
            return users.rolesOf(userId);
        }
    };
}
```

验密成功后：

```java
SessionToken token = authSession.login(user.getId(), user.getTenantId(), user.getUsername());
```

三个重载：`login(userId)`、`login(userId, tenantId, username)`、`login(SessionLoginRequest)`。禁止业务代码直接 `StpUtil.login`。

接口上用 `@SaCheckPermission("order:create")` 或 `@SaCheckRole("admin")`。ApiKey 用 `@SaCheckApiKey`，不要和权限注解叠在同一方法上：ApiKey 不建立 Stp 会话。

## 验收步骤

1. 未带 Token 访问非白名单接口，得到未登录。
2. 错误口令不调用 `login`，不产生 Token。
3. 正确口令返回 Token；随后 `Authorization: Bearer <token>` 能通过 `checkLogin`。
4. 无权限账号调用 `@SaCheckPermission` 接口被拒绝；有权限账号通过。
5. `/auth/login` 在 `exclude-urls` 中，登录接口本身不要求已登录。

## 失败排查

| 现象 | 先看 |
|---|---|
| 启动即缺权限来源 | 未注册 `AuthProvider` |
| 登录接口也 401 | `exclude-urls` 未包含登录路径，且方法上没有 `@SaIgnore` |
| 改了角色仍是旧权限 | `permission-source=session` 时权限在登录时预载，需要重新登录或改成 `provider` |
| ApiKey 接口报无权限 | `@SaCheckApiKey` 与 `@SaCheckPermission` 混用 |
| 与 oauth 同进程时会话被滑动续期 | oauth 打开后会强制 `autoRenew=false`，这是双票语义，不要在 yml 里改回去 |

可选 SPI：`ApiKeyProvider`、`IpAccessRuleSource`、`ExcludePathContributor`、`AuthConfigProvider` 都是 **S-Degrade**，不用可以不注册。

## 模块深潜

- [auth](/modules/auth)
- [web](/modules/web)
- [policy](/modules/policy)：路径级默认鉴权开关，和全局 `checkLogin` 不是同一层
- 对照 [identity-example](/reference/identity-example)

多租户会话见 [多租户 SaaS](/recipes/multi-tenant)。
