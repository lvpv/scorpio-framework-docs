---
title: auth
description: scorpio-framework-auth 模块深潜
---

## 何时引入 / 何时不要

`scorpio-framework-auth` 是 Sa-Token 的会话薄壳：建会话、登录检查、注解鉴权、ApiKey、IP 规则、可选的动态配置。它依赖 [web](/modules/web) 所在的 Servlet 栈（自身直接依赖 core，并引入 `sa-token-spring-boot4-starter`、`sa-token-apikey`、`sa-token-redisson`）。

**要引入：**

- 管理端、App、小程序要登录会话。验密在你的业务里做完，再调用 `AuthSession.login`。
- 接口默认都要登录，只有少数路径匿名。这是 `scorpio.auth.global-check=true`（默认）。
- 机器调用走 ApiKey（请求头里的值以 `AK-` 开头），而不是给人发会话 token。
- 要按端配置绝对寿命和空闲冻结（管理端短、App 长）。
- 进程里已经有 `RedissonClient`（通常来自 [cache](/modules/cache)），希望重启不丢登录态。

**不要引入：**

- 完全无登录态的内部批处理。鉴权 SPI `AuthProvider` 缺席会在启动时失败，不是静默放行。
- 用本模块做密码校验、短信、OAuth 授权码编排。那些在业务或 [oauth](/modules/oauth)。auth 只认「这个用户已经验过」。
- 用本模块做 API 签名、防重放。签名归 [protection](/modules/protection)。
- 把 `@SaCheckPermission` 套在 ApiKey 接口上。ApiKey 不建立 Stp 会话，权限注解对不上。

Sign 不在这里。Policy 的路径开关在 [policy](/modules/policy)，auth 只消费 `PolicyAuthDecider`。

## 最小可运行

```xml
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-auth</artifactId>
</dependency>
```

必须再注册**恰好一个** `AuthProvider` Bean，否则启动抛 `FrameworkException`：`AUTH_PROVIDER_REQUIRED`。两个一起扫描则 `AUTH_PROVIDER_DUPLICATE`。

```yaml
scorpio:
  auth:
    global-check: true
    permission-source: session
    exclude-urls:
      - /auth/login
      - /auth/captcha

sa-token:
  timeout: 86400
  active-timeout: -1
  # 下面四项由产品默认钉死或填空，写了也可能被盖掉，见「配置优先级」
  token-name: Authorization
  token-prefix: Bearer
  is-read-header: true
  is-read-body: false
```

`timeout: 86400` 是绝对寿命 1 天。`active-timeout: -1` 表示不因空闲冻结。官方构造里的 `auto-renew` 默认为 true，本示例不写它，因此保持官方默认：续的是空闲窗口，不是绝对 `timeout`。

最小权限来源与登录（验密用你自己的用户表；这里用固定用户演示成功路径）：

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

@RestController
@RequestMapping("/auth")
public class LoginController {

    private final AuthSession authSession;

    public LoginController(AuthSession authSession) {
        this.authSession = authSession;
    }

    @PostMapping("/login")
    public SessionToken login(@RequestBody LoginCommand cmd) {
        // 此处自行核对密码。失败不要 login。
        if (!"admin".equals(cmd.username()) || !"secret".equals(cmd.password())) {
            authSession.publishLoginFailure(
                    null, null, cmd.username(), "password", "BAD_CREDENTIALS", "用户名或密码错误");
            throw new BusinessException("用户名或密码错误");
        }
        return authSession.login(SessionLoginRequest.of(1L, 1L, ClientType.ADMIN_WEB, cmd.username()));
    }
}
```

成功时响应类似（字段来自 `SessionToken`，控制器若直接返回该记录则不会再包 `ActionResult`）：

```json
{
  "tokenValue": "xxxx",
  "tokenName": "Authorization",
  "tokenPrefix": "Bearer",
  "expiresInSeconds": 86400,
  "userId": 1,
  "tenantId": 1,
  "payload": null
}
```

后续请求：

```http
GET /api/orders HTTP/1.1
Authorization: Bearer xxxx
```

`tokenPrefix` 为空字符串表示无前缀。产品默认是 `Bearer`，中间有一个空格，由 Sa-Token 按前缀规则拼接。漏前缀会得到未登录场景 `-7`。

## 配置面

### scorpio.auth

类型 `ScorpioAuthProperties`。没有总开关 `enabled`。不引入模块就不会装配。

| 键 | 默认 | 含义 |
|---|---|---|
| `scorpio.auth.global-check` | `true` | `true`：`SaInterceptor` 对非白名单、非 `@SaIgnore` 路径 `checkLogin`。`false`：不挂全局登录，只认 `@SaCheckLogin` / `@SaCheckPermission` 等注解。启动会打 WARN |
| `scorpio.auth.exclude-urls` | 空列表 | 额外登录白名单，Ant 风格。与内置路径、文档路径、`ExcludePathContributor` 合并 |
| `scorpio.auth.permission-source` | `session` | `session`：权限和角色先读 Account-Session（键 `scorpio:permissions` / `scorpio:roles`），未命中再查 `AuthProvider` 并回写。`provider`：每次鉴权都查 SPI，不读不写该缓存 |
| `scorpio.auth.timeout.ADMIN_WEB.session`（键为端枚举名） | 不配置 | 该端 token 绝对寿命秒。键必须是 `ClientType.name()`：`ADMIN_WEB`、`APP`、`MINI_PROGRAM`、`H5`、`OPEN_API`。大于 0 才钉到本次登录；`-1` 或未配置表示跟全局 `sa-token.timeout` |
| `scorpio.auth.timeout.ADMIN_WEB.active`（键为端枚举名） | 不配置 | 该端无操作冻结秒。大于 0 才钉死；`-1` 表示跟全局 `sa-token.active-timeout` |

Map 的键要和枚举名逐字相同。YAML 里用方括号保住大小写：

```yaml
scorpio:
  auth:
    timeout:
      "[ADMIN_WEB]":
        session: 7200
        active: 1800
      "[APP]":
        session: 2592000
        active: -1
```

单次登录若 `SessionLoginRequest.timeoutSeconds` 非 0，优先于设备矩阵（[oauth](/modules/oauth) 第一方用它传 access 寿命）。有 `clientId` 时，Sa-Token 的 deviceType 用 clientId 做隔离，超时矩阵仍按 `ClientType` 查，不会拿 clientId 去对表。

### sa-token 与配置优先级

运行时只有官方那一个 `SaTokenConfig`（`sa-token.*` 绑定进来）。auth 用官方方式二就地改这份对象，禁止再声明一个 `@Primary` 换掉它。

从低到高：

1. 官方构造默认。
2. auth 产品默认：钉死四项；另外三项只在 yml **没写**时填空。
3. `sa-token.*` yml（填空项以此为准；钉死项盖不掉）。
4. auth 再次钉死（与第 2 步同一组字段，保证 yml 不能改回头）。
5. oauth 覆盖：引入并启用 oauth 时强制 `autoRenew=false`，顺序晚于产品默认。
6. DB SPI（`AuthConfigProvider`）只碰下面 7 个字段。

| 分层 | 字段 | 行为 |
|---|---|---|
| 钉死，yml 盖不掉 | `token-name` | 固定 `Authorization`。要改只能走 SPI 的 `tokenName`，且只在启动 bootstrap 写入，之后要重启 |
| 钉死 | `token-prefix` | 固定 `Bearer`。同样只有 SPI bootstrap 能改 |
| 钉死 | `is-read-header` | 固定 `true` |
| 钉死 | `is-read-body` | 固定 `false`。token 不从 body 读 |
| 填空 | `is-read-cookie` | yml 未绑定则 `false`。浏览器要 Cookie 会话时必须在 yml 显式写 `true` |
| 填空 | `is-concurrent` | yml 未绑定则 `false`（同端默认不并发）。yml 写了以 yml 为准 |
| 填空 | `is-share` | yml 未绑定则 `true` |
| 不碰 | `timeout`、`active-timeout`、`auto-renew`、`max-login-count` | 官方默认 + yml。SPI 可热刷 timeout / activeTimeout / maxLoginCount，不热刷 `auto-renew` |

SPI 的 `AuthConfig` 里 null 表示这一项不覆盖。

| SPI 字段 | 生效 | 含义 |
|---|---|---|
| `tokenName` | 仅启动 | 请求头名 |
| `tokenPrefix` | 仅启动 | 前缀；空串表示无前缀 |
| `timeoutSeconds` | 热刷，并在登录参数打入新会话 | 绝对寿命秒；`-1` 永久 |
| `activeTimeoutSeconds` | 热刷 | 无操作失效秒；`-1` 不限 |
| `concurrent` | 热刷，全局 | `false` 同端互斥 |
| `share` | 热刷，全局 | 是否共用 token |
| `maxLoginCount` | 热刷，全局 | 同账号最大登录数；`-1` 不限 |

`SaTokenSettingsManager.refresh()` 只重放这 5 个动态项。它不重放 Customizer，因此 **冲不掉** oauth 写下的 `autoRenew=false`。`tokenName` / `tokenPrefix` 若与库中期望不一致，`refresh` 的结果里 `restartRequired=true`。

### autoRenew 矩阵

`autoRenew=true` 时，请求会把 **activeTimeout（空闲冻结）** 往后推。它不延长绝对 `timeout`。绝对寿命到了仍然失效。

| 场景 | autoRenew | 你应该怎么理解 |
|---|---|---|
| 只有 auth，没有 DB SPI | 官方默认 `true`，yml 的 `sa-token.auto-renew` 可以改成 `false` | 滑动的是空闲窗口 |
| auth + `AuthConfigProvider` | SPI 不写 `autoRenew`，仍是官方默认或 yml | 热刷只管 timeout / activeTimeout / concurrent / share / maxLoginCount |
| auth + oauth | oauth 强制 `false`，高于 yml | access 绝对寿命；续命靠 refresh token 或业务调用 `StpUtil.renewTimeout` |
| auth + oauth + DB SPI | 热刷 timeout 等仍生效 | `refresh()` 不会把 `autoRenew` 改回 `true` |

「记住我」由业务在登录时调用 `StpUtil.renewTimeout`，不要打开 `autoRenew` 来冒充绝对寿命延长。oauth 的双票模型依赖 `autoRenew=false`；在 oauth 进程里把 yml 写成 `true` 不会赢。

### 白名单怎么合并

`global-check=true` 时，`SaServletFilter` 与 `SaInterceptor` 使用同一份排除列表，顺序叠加：

1. 内置（与对应模块在不在 classpath 无关，避免登录入口要求登录）：`/oauth2/**`、`/sso/**`、`/file/public/**`、`/file/content`、`/error`、`/favicon.ico`、`/actuator/health`。稳定的「/file/文件ID/content」仍要登录。
2. 文档路径，仅当环境值 `scorpio.web.doc.enabled=true`：`/doc.html`、`/swagger-ui/**`、`/swagger-ui.html`、`/v3/api-docs/**`、`/webjars/**`。默认不放行。这个键不是 `ScorpioWebProperties` 的字段。
3. `scorpio.auth.exclude-urls`。
4. 全部 `ExcludePathContributor` Bean。进了名单只免登录检查，不免签名和其它防线。贡献方（例如 [open](/modules/open)）必须自带完整防线。
5. 启动后仍可 `LiveExcludePaths.add(method, pattern)`。`/**` 这种过宽模式会被丢掉。方法空或 `*` 表示所有方法。路径变量按 Spring PathPattern 匹配。

`@SaIgnore` 标在方法或类上，由拦截器识别，不必再写入 yml。`SaServletFilter` 本身不做 `checkLogin`，所以只写 Filter 排除、却让拦截器仍匹配的路径，仍会被拦截器拦住。两边列表是同一份，保持一致。

## 主路径用法

### 会话 API

注入 `AuthSession`（`AuthCoreConfiguration` 里的 Bean）。禁止业务直接 `StpUtil.login`：那样不会写租户、端类型、预载权限，登录事件字段也会缺。

| 方法 | 作用 |
|---|---|
| `login(userId)` / `login(userId, tenantId, username)` / `login(request)` | 打开会话，返回 `SessionToken` |
| `logout()` | 注销当前会话 |
| `kickout(userId, device)` / `kickoutByClientId` | 踢下线 |
| `replaced` / `replacedByClientId` | 顶人 |
| `switchTenant(newTenantId)` | 当前会话切租户并返回新的 `SessionToken` |
| `isLogin()` / `isLogin(userId)` | 是否在线 |
| `currentTokenInfo()` | 官方 `SaTokenInfo` |
| `listTokenValues` / `listTokenValuesByClientId` | 在线 token |
| `disable` / `untieDisable` / `isDisable` / `getDisableTime` | 封禁与解封。登录前会 `checkDisable` |
| `openSafe` / `checkSafe` / `isSafe` / `closeSafe` | 二级认证 |
| `refreshPermissions` / `invalidatePermissionCache` | `permission-source=session` 时，角色变更后让缓存失效并重载 |
| `publishLoginFailure(...)` | 验密失败时发 `AuthLoginFailureEvent`。auth 自己看不到密码错 |

`SessionLoginRequest` 是 record，用静态 `of(...)`，没有 builder。常用：

```java
authSession.login(SessionLoginRequest.of(userId));

authSession.login(SessionLoginRequest.of(userId, tenantId, username));

authSession.login(SessionLoginRequest.of(
        userId, tenantId, ClientType.APP, username));

authSession.login(SessionLoginRequest.of(
        userId, tenantId, clientId, ClientType.OPEN_API, username));
```

未传 `tenantId` 时，用当前 `TenantContext`，仍没有则用平台租户 `1` 写入 TokenSession。`ip` / `userAgent` 为空时回落 `RequestContext`（因此登录接口要在 [web](/modules/web) Trace 过滤器之内，正常 MVC 请求满足）。未传 `device` 时按 `ADMIN_WEB`。`grantType` 只进审计。`grantType=refresh_token` 的登录不发成功事件，也不调 `onLoginSuccess`（oauth 换票会再次 `login`）。

`SessionToken`：`tokenValue`、`tokenName`、`tokenPrefix`、`expiresInSeconds`（`-1` 永不过期）、`userId`、`tenantId`（租户语义关闭时可为 null）、`payload`（请求里原样带回）。

```java
@SaCheckPermission("order:read")
@GetMapping("/api/orders")
public ActionResult<List<OrderView>> list() {
    Long userId = UserContext.getUserId();
    return ActionResult.success(repo.listBy(userId));
}

@PostMapping("/auth/logout")
public ActionResult<Void> logout() {
    authSession.logout();
    return ActionResult.success();
}
```

`UserContext` 在 `ExecuteIdentityFilter` 里写入，登录方法执行时往往还没有。登录成功事件上的主体看 `sessionUserId`，不要看当时的 `UserContext`。

### 全局登录与注解

| 开关 | 行为 |
|---|---|
| `global-check=true`（默认） | 拦截器对非白名单 `checkLogin`，同时 `isAnnotation(true)`，`@SaIgnore` 生效 |
| `global-check=false` | 拦截器仍在，但不主动 `checkLogin`。只有标了 `@SaCheckLogin`、`@SaCheckPermission`、`@SaCheckRole` 的方法才鉴权 |

`SaServletFilter`（顺序 `-99`）只做两件事：`PolicyAuthDecider.skipAuth()` 为真则跳过；token 形态像 ApiKey 时 `SaApiKeyUtil.checkApiKey`。会话登录不在这层。

未登录场景（`NotLoginException.getType()`，auth Advice 与 web Filter 都委托 `NotLoginTypeCodes`）：

| 场景值 | 文案 | 协议码 |
|---|---|---|
| `-1` | 未能读取到有效 token | `UNAUTHORIZED` `10000002001` |
| `-2` | token 无效 | `TOKEN_INVALID` `10000002002` |
| `-3` | token 已过期 | `TOKEN_EXPIRED` `10000002007` |
| `-4` | token 已被顶下线 | `UNAUTHORIZED` |
| `-5` | token 已被踢下线 | `UNAUTHORIZED` |
| `-6` | token 已被冻结 | `UNAUTHORIZED` |
| `-7` | 未按照指定前缀提交 token | `TOKEN_INVALID` |
| 其它 | 当前会话未登录 | `UNAUTHORIZED` |

HTTP 一律 401。无权限、无角色 HTTP 403，码 `FORBIDDEN`。`ApiKeyException` HTTP 401，码 `TOKEN_INVALID`，文案用异常消息。这些由 `SaTokenExceptionAdvice`（`HIGHEST_PRECEDENCE`）写成 `ActionResult`。

### ApiKey

- 前缀：`sa-token.api-key.prefix`，官方默认 `AK-`。前缀为空时 `ApiKeyTokens.looksLikeApiKey` 恒为 false，避免把所有 token 当 ApiKey 校验。
- 校验回源：实现 `ApiKeyProvider.findByApiKey`。容器里有这个 Bean 时，启动把官方 `SaApiKeyDataLoader` 接到它。
- 管理面用 `AuthApiKey`，写入 Sa-Token Dao：`createAndSave`、`save`、`delete`、`deleteByLoginId`、`get`、`listByLoginId`。业务库要留底就在这些调用之后自己双写。Dao 不是 Redisson 时，重启后框架侧的 key 一起丢。
- 接口使用 `@SaCheckApiKey`。有效 ApiKey 会让拦截器跳过 `checkLogin`。不要再加 `@SaCheckPermission`：没有 Stp 会话，权限列表是空的，稳定 403。
- `ExecuteIdentityFilter` 在没有会话登录时，会尝试把有效 ApiKey 写成 `ExecutionIdentity`（机器身份）。

```java
ApiKeyData created = AuthApiKey.createAndSave(
        userId, "报表拉取", List.of("order:read"), "SERVICE", null);

@SaCheckApiKey
@GetMapping("/open/orders")
public ActionResult<List<OrderView>> pull() {
    return ActionResult.success(repo.list());
}
```

`createAndSave` 的 `expiresTimeEpoch` 为空或负数表示永不过期。返回的 `apiKey` 自带 `AK-` 前缀。形态判断用的是未裁剪的头值（`StpUtil.getTokenValueNotCut`，也就是 `Authorization` 头原文）是否以该前缀开头。

会话请求的头是 `Authorization`，值是 `Bearer` 加一个空格再加 `tokenValue`。ApiKey 请求让这颗头的原文以 `AK-` 开头，例如值就是 `AK-` 加上 key。若值是 `Bearer` 加空格再加 `AK-...`，未裁剪字符串以 `Bearer` 开头，启发式不会把它当成 ApiKey，随后会按会话 token 去 `checkLogin`，得到 401。

### 事件

投递优先 [mq](/modules/mq) 的 `EventBus`，否则 `ApplicationEventPublisher`。两者都没有则 debug 日志后跳过。无 mq 时用 `@EventListener` 仍能收到。

| 类型 | `DomainEventType` | 何时 |
|---|---|---|
| `AuthLoginSuccessEvent` | `auth.session.login` | 会话已打开。含 `sessionUserId`、`sessionTenantId`、`grantType`、`clientId`、`clientType`、`ip`、`userAgent`、`tokenValue`、`username` |
| `AuthLoginFailureEvent` | `auth.session.login_failure` | 仅当业务调用 `publishLoginFailure` |
| `AuthUserLogoutEvent` | `auth.session.logout` | 注销 |
| `AuthUserKickoutEvent` | `auth.session.kickout` | 踢人 |
| `AuthUserReplacedEvent` | `auth.session.replaced` | 顶人 |

`AuthProvider.onLoginSuccess` 与成功事件同一时刻，且同样跳过 `refresh_token`。

## SPI 与扩展

<StrategyLegend />

<SpiCard name="AuthProvider" strategy="S-Fail" when="必须恰好一个 Bean。提供 findPermissions 与 findRoles。findByUserId、onLoginSuccess、findDisableRemainSeconds 有默认实现。多注册或零注册，启动失败。" />
<SpiCard name="ApiKeyProvider" strategy="S-Degrade" when="不注册则不接官方 DataLoader，ApiKey 校验桥不启用。注册后按 key 回源，找不到返回 null。" />
<SpiCard name="AuthConfigProvider" strategy="S-Degrade" when="不注册则只有 yml 与产品默认。注册后从库加载 AuthConfig。热刷不管 autoRenew。tokenName 与 tokenPrefix 改完要重启。" />
<SpiCard name="IpAccessRuleSource" strategy="S-Degrade" when="不注册则 IP 过滤器零开销放行。规则按顺序命中，命中 DENY 即拒绝；没有任何规则命中则放行。通配只支持前缀星号，例如 10.0.8.*。" />
<SpiCard name="ExcludePathContributor" strategy="S-Degrade" when="可以有多个。只把路径免登录，不免除其它防线。过宽的双星通配会被 LiveExcludePaths 丢掉。" />
<SpiCard name="PolicyAuthDecider" strategy="S-Degrade" when="policy 不在 classpath 时没有这个 Bean，登录检查保持原样。skipAuth 为 true（例如策略 AUTH=DISABLE）时，Filter 与拦截器都跳过登录检查。" />

`AuthUser` 只含 `userId`、`username`、`status`。密码哈希不要塞进这个类型。`status` 为空视为启用；禁用时默认封禁剩余秒返回 `-1`（永久），供 `StpInterface.isDisabled` 兜底。

## 与其它模块的配合

- [web](/modules/web) 提供 Trace 与异常翻译。auth 的 Advice 更靠前，控制器里的 Sa-Token 异常由 Advice 写 JSON。Filter 里的同类异常由 web 的 `ExceptionTranslationFilter` 按类名写 JSON。保持 `scorpio.web.enabled=true`。
- [cache](/modules/cache) 带来的 `RedissonClient` 会触发 `AuthRedissonDaoConfiguration`，会话 Dao 换成 Redisson。没有该 Bean 时用内存 Dao，启动 WARN：重启丢登录态。`sa-token-redisson` 传递依赖不会自己切换 Dao。
- [oauth](/modules/oauth) 强制 `autoRenew=false`。与「滑动过期」的预期冲突时，改续期模型，不要在 yml 里跟覆盖对着写。
- [policy](/modules/policy) 提供 `PolicyAuthDecider`。策略把认证关掉时，全局登录让路。这是故意的，排障时先看策略快照。
- [websocket](/modules/websocket) 在 classpath 时，auth 注册 `SaTokenRealtimeAuthenticator`，握手用同一套登录态。websocket 模块本身不依赖 sa-token。
- [mybatis](/modules/mybatis) 审计人读 `ExecutionIdentity`。该身份由 `ExecuteIdentityFilter`（顺序 `-98`，在 Sa-Token 上下文过滤器 `-104` 之后）写入，请求结束清理。匿名白名单上的请求没有身份，`createBy` 保持 null。
- [protection](/modules/protection) 的签名不要和会话检查绑在同一个误开开关上。`global-check=false` 只关登录检查，不关签名。
- [tenant](/modules/tenant) 的行过滤读 `TenantContext`。登录会把租户写入会话；过滤器再写回上下文。登录前的插入不要假设租户已在槽里。
- 关 `global-check` 会让未标注解的接口匿名到达业务。这是唯一会「默认打开的门」被你自己关掉的开关，日志里有 WARN。

过滤器必须排在官方 `SaTokenContextFilter`（`-104`）之后，否则 `SaHolder` 报上下文尚未初始化。不要把 IP 过滤器改到 `-104` 之前。

## 进阶与边界

**禁止 `StpUtil.login`。** 封禁检查、设备矩阵、TokenSession 预载、领域事件都在 `AuthSession.doLogin`。直连官方 API 会得到一个 auth 不承认的会话。

**禁止 ApiKey 与权限注解混用。** 机器接口只标 `@SaCheckApiKey`。人的接口用会话 token 加 `@SaCheckPermission`。

**权限缓存。** `permission-source=session` 时，改完角色要 `refreshPermissions(userId)` 或 `invalidatePermissionCache(userId)`，否则 Account-Session 里仍是旧集合。`provider` 每次回源，没有这步，但热路径会打库。

**同端互斥。** 填空默认 `is-concurrent=false`。同一 `ADMIN_WEB` 再次登录会顶掉上一次（配合 replaced 事件）。需要多标签并存时在 yml 写 `sa-token.is-concurrent: true`，或在单次 `SessionLoginRequest` 上传 `concurrent`。

**Cookie。** 填空默认不读 Cookie。前后端分离只靠 `Authorization` 头。若网关把 token 放进 Cookie，必须显式 `sa-token.is-read-cookie: true`。

**二级认证** 不替代登录。`checkSafe` 失败仍是 Sa-Token 异常，按未登录族处理前要先保证主会话有效。

**IP 规则** 未命中即放行。要默认拒绝，最后加一条匹配全部的 DENY（前缀星号写在规则里，例如 `*` 的匹配是 `startsWith` 空前缀，等于全匹配）。规则顺序就是优先级。

**白名单不是匿名业务。** `/actuator/health` 可以匿名。你的 `/auth/login` 若忘了放进 `exclude-urls` 也没标 `@SaIgnore`，会被 401，登录协议死锁。内置名单故意不含 `/auth/login`，因为路径由业务决定。

## 常见失败

| 现象 | 原因 | 处理 |
|---|---|---|
| 启动 `AUTH_PROVIDER_REQUIRED` | 没有 `AuthProvider` | 注册一个 `@Component` |
| 启动 `AUTH_PROVIDER_DUPLICATE` | 示例与业务各扫到一个 | 只留一个 Bean，收紧 `@ComponentScan` |
| 所有接口 401，场景 `-1` | 没带头，或头名不是 `Authorization` | 使用 `SessionToken.tokenName` 与前缀。钉死头名就是 `Authorization` |
| 401 场景 `-7` | 只传了裸 token，没有 `Bearer ` | 按 `tokenPrefix` 拼接 |
| 401 场景 `-3` | 绝对 timeout 到了。`autoRenew` 不延长它 | 重新登录，或业务 `renewTimeout`。oauth 下走 refresh token |
| 登录接口自己 401 | `/auth/login` 不在内置白名单 | `exclude-urls` 或 `@SaIgnore` |
| 改了 `sa-token.token-name` 仍是 Authorization | 钉死字段 | 用 `AuthConfigProvider` 并重启 |
| yml `auto-renew: true` 在 oauth 工程不生效 | oauth 覆盖更高，热刷不恢复 | 接受绝对寿命 |
| 重启全员掉线 | 日志里的 Dao 不是 Redisson | 提供 `RedissonClient`（[cache](/modules/cache)） |
| 改角色仍是旧权限 | `permission-source=session` | 调 `refreshPermissions` |
| ApiKey 接口 403 | 同时标了 `@SaCheckPermission` | 只留 `@SaCheckApiKey` |
| ApiKey 完全不校验 | 没注册 `ApiKeyProvider`，或前缀被改空 | 注册 SPI；保持 `sa-token.api-key.prefix` |
| 内存里的 key 重启丢失 | `AuthApiKey` 写的是 Sa-Token Dao | 业务库双写，并用 `ApiKeyProvider` 回源 |
| IP 误杀 | `X-Forwarded-For` 第一段不可信，或规则前缀过宽 | 网关清洗转发头；收紧 `IpAccessRuleSource` |
| `SaHolder` 上下文未初始化 | 自定义 Filter 排到了 `-104` 之前 | 保持 `AuthFilterOrders` |
| 登录成功但 `createBy` 为空 | 匿名链或身份过滤器未跑到写库线程 | 确认请求经过 `ExecuteIdentityFilter`；异步用 [core](/modules/core) 的 `ContextSnapshot` |
| 没有登录失败事件 | 密码错误只抛了异常，没调 `publishLoginFailure` | 在验密失败分支调用它 |
| `global-check=false` 后数据裸奔 | 只剩注解 | 仅在全接口都有 `@SaCheck*` 时关闭 |

## 对照示例

- 配方：[最小登录会话](/recipes/minimal-login)。
- 对照工程：`scorpio-identity-example` 的 `scorpio-identity-auth-base`（`AuthProvider` 与登录编排）、`scorpio-identity-auth-oauth`（双票与 `autoRenew=false`）、`scorpio-identity-auth-sso-*`。索引见 [identity-example](/reference/identity-example)。
- 从零把登录接上：[第一条鉴权链路](/start/first-auth)。
- 模块 README 与本文同一套优先级；源码入口是 `ScorpioAuthProperties`、`SaTokenProductDefaults`、`SaTokenSettingsManager`、`AuthSession`。
