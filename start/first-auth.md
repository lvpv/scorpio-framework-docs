---
title: 接入登录
description: 引入 auth，完成登录、带令牌访问和未登录拦截
---

# 接入登录

目标：在已有接口的工程上加上登录。账号是否正确由你判断；判断通过后，框架负责创建会话。之后访问受保护接口时，请求头要带上令牌。

开始前请先完成 [第一个接口](/start/fifteen-minutes)。更细的配置见 [auth](/modules/auth)。

## 1. 加依赖

```xml
<dependency>
  <groupId>io.github.lvpv</groupId>
  <artifactId>scorpio-framework-auth</artifactId>
</dependency>
```

工程里继续保留 `web`。这样未登录时返回的是 JSON，不是容器默认的错误页。

引入 `auth` 后，启动时必须有且只有一个 `AuthProvider`。它负责按用户编号查出角色和权限。没有这个实现，启动会失败，原因是 `AUTH_PROVIDER_REQUIRED`。

## 2. 放开登录地址

默认情况下，除了健康检查等内置地址，其他接口都要登录。登录接口本身要放进白名单：

```yaml
scorpio:
  auth:
    exclude-urls:
      - /auth/login

sa-token:
  timeout: 86400
```

`timeout` 是登录后的有效秒数，这里是 1 天。请求头名称固定为 `Authorization`，前缀固定为 `Bearer`。

没有 Redis 也能启动。这时会话只保存在当前进程里，重启后需要重新登录。要在重启后保留登录状态，引入带 Redis 客户端的 [cache](/modules/cache)。

## 3. 提供权限来源

下面用固定数据把流程跑通。真实项目应从你自己的用户表读取角色和权限。密码不要放进这个实现的返回对象里。

```java
package com.example.helloweb.auth;

import com.lvpb.scorpio.framework.auth.spi.user.AuthProvider;
import java.util.Set;
import org.springframework.stereotype.Component;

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

角色和权限都要返回，不能省略。

## 4. 写登录接口

```java
package com.example.helloweb.auth;

import cn.dev33.satoken.annotation.SaIgnore;
import com.lvpb.scorpio.framework.auth.session.AuthSession;
import com.lvpb.scorpio.framework.auth.session.SessionLoginRequest;
import com.lvpb.scorpio.framework.auth.session.SessionToken;
import com.lvpb.scorpio.framework.core.exception.BusinessException;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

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
            throw new BusinessException("用户名或密码错误");
        }
        return authSession.login(SessionLoginRequest.of(1L, 1L, cmd.username()));
    }

    public record LoginCommand(String username, String password) {
    }
}
```

上面的用户名和密码只用于演示。登录请走 `AuthSession.login`，这样会话、权限和登录记录会按框架约定写好。

```bash
curl -s -H 'Content-Type: application/json' \
  -d '{"username":"admin","password":"secret"}' \
  http://127.0.0.1:18080/auth/login
```

成功时会返回 `tokenValue`。后面的请求把它放进请求头：

```http
Authorization: Bearer 这里换成 tokenValue
```

## 5. 保护一个接口

```java
@SaCheckPermission("order:read")
@GetMapping("/api/orders")
public ActionResult<String> list() {
    return ActionResult.success("user=" + UserContext.getUserId());
}
```

`UserContext` 的包名是 `com.lvpb.scorpio.framework.core.context.UserContext`。`ActionResult` 的包名是 `com.lvpb.scorpio.framework.core.action.ActionResult`。

不带请求头访问，期望 HTTP 401。带上正确的 `Authorization` 后，期望返回当前用户编号。

## 6. 这一步先记住

- 登录路径要同时写进 `exclude-urls`，并在方法上加 `@SaIgnore`。
- 框架不校验密码。密码错误由你的登录接口判断。
- 全局登录检查默认开启。只有白名单和 `@SaIgnore` 的接口可以匿名访问。

可以照着做的完整例子见 [最小登录会话](/recipes/minimal-login)。
