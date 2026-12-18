---
title: 第一条鉴权链路
description: auth 最小会话
---

# 第一条鉴权链路

在 [15 分钟](/start/fifteen-minutes) 的 web 工程上加上会话。验密由你完成；框架只在验过之后打开 Sa-Token 会话。配置优先级、`autoRenew`、ApiKey、事件和白名单的完整表在 [auth](/modules/auth)。

## 依赖

`scorpio-framework-auth` 已传递 core 与 Sa-Token。应用仍保留 web，这样 401 会写成 `ActionResult`，而不是容器 HTML。

```xml
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-auth</artifactId>
</dependency>
```

启动时必须有**恰好一个** `AuthProvider`。没有它会失败，原因 `AUTH_PROVIDER_REQUIRED`。这是 S-Fail，不能空转放行。

## 配置

内置白名单不含登录路径。下面把 `POST` 用的登录地址写进 `exclude-urls`，同时在方法上标 `@SaIgnore`（两处写同一条，避免只改了一边）。

```yaml
scorpio:
  auth:
    global-check: true
    permission-source: session
    exclude-urls:
      - /auth/login

sa-token:
  timeout: 86400
  active-timeout: -1
```

`timeout` 是绝对寿命 1 天。不写 `auto-renew` 时保持官方默认 true：滑动的是空闲窗口 `active-timeout`，不是这 86400 秒。产品会把请求头钉成 `Authorization`，前缀钉成 `Bearer`，yml 里再写 `token-name` 也盖不掉。

没有 Redis 也能启动。日志若提示 Dao 不是 Redisson，重启后登录态会丢。要保住会话，引入带 `RedissonClient` 的 [cache](/modules/cache)。

## 权限来源

`findPermissions` 与 `findRoles` 没有默认实现，必须给出。下面的固定集合只为把链路跑通；真实工程从你的用户表加载，密码哈希不要放进 `AuthUser`。

```java
@Component
public class DemoAuthProvider implements AuthProvider {

    @Override
    public Set<String> findPermissions(Long userId) {
        return Set.of("order:read");
    }

    @Override
    public Set<String> findRoles(Long userId) {
        return Set.of("operator");
    }
}
```

`permission-source=session` 时，第一次鉴权把结果写入 Account-Session。之后改角色要调用 `authSession.refreshPermissions(userId)`，否则仍是旧集合。

## 登录

`SessionLoginRequest` 用静态 `of`，没有 builder。未传设备时按 `ADMIN_WEB`。未传租户时用当前租户上下文，仍没有则写入平台租户 `1`。

```java
@RestController
@RequestMapping("/auth")
public class LoginController {

    private final AuthSession authSession;

    public LoginController(AuthSession authSession) {
        this.authSession = authSession;
    }

    @SaIgnore
    @PostMapping("/login")
    public SessionToken login(@RequestBody LoginCommand cmd) {
        boolean pass = "admin".equals(cmd.username()) && "secret".equals(cmd.password());
        if (!pass) {
            authSession.publishLoginFailure(
                    null, null, cmd.username(), "password",
                    "BAD_CREDENTIALS", "用户名或密码错误");
            throw new BusinessException("用户名或密码错误");
        }
        return authSession.login(
                SessionLoginRequest.of(1L, 1L, ClientType.ADMIN_WEB, cmd.username()));
    }
}
```

`LoginCommand` 是你自己的请求体，至少含 `username` 与 `password`。不要调用 `StpUtil.login`：设备矩阵、封禁检查、权限预载和登录事件都在 `AuthSession` 里。

成功时控制器直接返回 `SessionToken`（与 ping 一样，不会再包一层，除非你自己包 `ActionResult`）：

- `tokenName` 为 `Authorization`
- `tokenPrefix` 为 `Bearer`
- `expiresInSeconds` 为 `86400`
- `userId` 为 `1`
- `tenantId` 为 `1`

密码错误是 `BusinessException`，HTTP 200，正文码 `10000001005`，并多一条登录失败事件。auth 不会自己发现密码错。

```bash
curl -s -D - -H 'Content-Type: application/json' \
  -d '{"username":"admin","password":"secret"}' \
  http://127.0.0.1:18080/auth/login
```

这条响应在 `/auth` 下，还会带 `Cache-Control: no-store`。

## 访问受保护接口

```java
@RestController
@RequestMapping("/api/orders")
public class OrderController {

    @SaCheckPermission("order:read")
    @GetMapping
    public ActionResult<String> list() {
        return ActionResult.success("user=" + UserContext.getUserId());
    }
}
```

```bash
curl -s -D - -H "Authorization: Bearer 上一步的tokenValue" \
  http://127.0.0.1:18080/api/orders
```

成功：HTTP 200，`code` 为 200，`data` 为 `user=1`。`ExecuteIdentityFilter` 已经把会话写进 `UserContext`。

不带头：HTTP 401，场景值 `-1`，码 `10000002001`，文案「未能读取到有效 token」。只传裸 token、没有 `Bearer ` 前缀：场景 `-7`，码 `10000002002`。

## 这一步的边界

- 全局检查默认开着。除白名单和 `@SaIgnore` 外，每个接口都要登录。把 `global-check` 设成 `false` 会让没写注解的接口匿名到达业务，启动日志有 WARN。
- `/oauth2/**`、`/sso/**`、`/actuator/health` 等是内置放行。你的 `/auth/login` 不在其中。
- ApiKey 用 `@SaCheckApiKey`，不要和 `@SaCheckPermission` 标在同一个方法上。机器调用的做法见 [auth](/modules/auth)。
- 引入 [oauth](/modules/oauth) 后 `autoRenew` 会被强制写成 false，本页的滑动空闲窗口不再适用。

对照实现看 `scorpio-identity-example` 的 `scorpio-identity-auth-base`，索引在 [identity-example](/reference/identity-example)。更短的配方在 [最小登录会话](/recipes/minimal-login)。
