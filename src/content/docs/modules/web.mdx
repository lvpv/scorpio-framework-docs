---
title: web
description: scorpio-framework-web 模块深潜
---

## 何时引入 / 何时不要

`scorpio-framework-web` 是 HTTP 边界：链路号、安全响应头、请求体上限、Jackson 出站规则、全局异常翻译。它依赖 [core](/modules/core)，并传递 `spring-boot-starter-web` 与 validation。

**要引入：**

- 对外提供 JSON API 的进程。引入后默认装配 Trace、异常处理器、安全头、20MB 请求体上限。
- 希望校验失败、404、413、未登录、机制失败都变成 `ActionResult`，而不是 Spring 默认的 whitelabel。
- 浏览器或网关要拿 `X-Trace-Id` 对日志。
- 雪花 ID、`Long` 主键要在 JSON 里对 JS 安全：安全整数内仍是数字，超出则变为字符串。

**不要引入：**

- 纯定时任务、无端口的消费者。只要上下文和异常模型时依赖 [core](/modules/core) 即可。
- 已经有一套全局 `@RestControllerAdvice` 且不能接受本模块的状态码约定。可以声明自己的 `GlobalExceptionHandler` Bean 替换（`@ConditionalOnMissingBean`），但过滤器仍会按同一套 `WebExceptionRendering` 翻译 Filter 异常。两边文案会分叉，除非你也改过滤器。
- 把 CORS 当成默认开启。`scorpio.web.cors.enabled` 默认 `false`。前后端不同源时要显式打开。

## 最小可运行

父 POM 使用 Spring Boot `4.2.1`，Java 21。版本对齐见 [环境与 BOM](/start/install)。

```xml
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-web</artifactId>
</dependency>
```

```yaml
server:
  port: 18080

spring:
  application:
    name: hello-web

scorpio:
  web:
    enabled: true
    max-body-size: 20MB
    security-headers:
      enabled: true
    cors:
      enabled: false
```

上面每一项都是默认值，整段可以省略。省略之后启动日志仍会有：`[scorpio] web 已装配（Trace → 安全头 → 请求体上限 20MB | 异常处理器 | Jackson）`。

最小控制器（与 `examples/hello-web` 一致）。返回值**不会**被包进 `ActionResult`：

```java
@RestController
@RequestMapping("/api/ping")
public class PingController {

    @GetMapping
    public Map<String, String> ping() {
        return Map.of("pong", "ok");
    }
}
```

`GET /api/ping` 得到 HTTP 200，正文是只含 pong 字段的 JSON 对象，响应头带 `X-Trace-Id`。教学切片的测试断言的就是 `$.pong`。

## 配置面

前缀 `scorpio.web`，类型 `ScorpioWebProperties`。`enabled=false` 时整个自动配置不加载（Trace、异常处理器、安全头、限体、CORS、HTTP Jackson 模块一起消失）。

| 键 | 默认 | 含义 |
|---|---|---|
| `scorpio.web.enabled` | `true` | 是否装配过滤器、异常处理器与 HTTP Jackson。`matchIfMissing=true`，不写也装配 |
| `scorpio.web.max-body-size` | `20MB` | 非 multipart 请求体上限。`Content-Length` 超限直接 413；分块传输在读流时封顶 |
| `scorpio.web.security-headers.enabled` | `true` | 是否注册 `SecurityHeaderFilter`。`false` 时六项头都不写 |
| `scorpio.web.security-headers.content-type-options` | `nosniff` | `X-Content-Type-Options`。置空字符串则不写该头 |
| `scorpio.web.security-headers.frame-options` | `SAMEORIGIN` | `X-Frame-Options`。默认同源可嵌，需要禁止 iframe 时改为 `DENY` |
| `scorpio.web.security-headers.referrer-policy` | `strict-origin-when-cross-origin` | `Referrer-Policy`。置空则不写 |
| `scorpio.web.security-headers.permissions-policy` | `camera=(), microphone=(), geolocation=()` | `Permissions-Policy`。置空则不写 |
| `scorpio.web.security-headers.content-security-policy` | `frame-ancestors 'self'` | `Content-Security-Policy`。默认只限制谁能嵌本站，不是整页 CSP |
| `scorpio.web.security-headers.strict-transport-security` | `max-age=31536000` | `Strict-Transport-Security`。只在 `request.isSecure()` 为真时下发 |
| `scorpio.web.cors.enabled` | `false` | `true` 才注册 `CorsFilter` |
| `scorpio.web.cors.mapping` | `/**` | 注册到的路径模式 |
| `scorpio.web.cors.allowed-origin-patterns` | 空 | 空则不调用 `setAllowedOriginPatterns`。浏览器跨域要写成具体来源 |
| `scorpio.web.cors.allowed-methods` | `*` | 允许的方法 |
| `scorpio.web.cors.allowed-headers` | `*` | 允许的请求头 |
| `scorpio.web.cors.allow-credentials` | `false` | 允许携带凭证。打开后把来源写成明确模式，不要指望 `*` 与凭证同时生效 |
| `scorpio.web.cors.max-age` | `1800` | 预检缓存秒数 |

安全头已有同名值时不覆盖。`/auth` 与 `/auth/**`（去掉 context path 之后）额外补 `Cache-Control: no-store`，且只在响应里还没有该头时写入。

文档站放行键 `scorpio.web.doc.enabled` **不是**本类字段。它由 [auth](/modules/auth) 读取，默认当 `false`。web 本身不因它放行 Swagger。

上传体积另走 Spring：

```yaml
spring:
  servlet:
    multipart:
      max-file-size: 20MB
      max-request-size: 20MB
```

`multipart/*` 不经过 `RequestBodyLimitFilter`。超限被翻译成 HTTP 413，正文码 `REQUEST_BODY_TOO_LARGE`（`10000001008`），文案会提到约 20MB。`application/x-www-form-urlencoded` 由容器 `maxPostSize` 限制；本过滤器只包装 `getInputStream`，不包装 `getReader`。

## 主路径用法

### 统一响应：什么会被包进信封

直觉记三句：

1. **成功路径不改写返回值。** 控制器返回 DTO、`Map`、`String`，HTTP 200 的正文就是 Jackson 序列化结果，没有外层 `code/message/data`。需要信封时自己返回 `ActionResult`。
2. **失败路径一律进 `ActionResult`。** 抛 [core](/modules/core) 的三层异常，或命中下表里的 Spring 异常。前端用 body 的 `code` 判断业务成败；HTTP 状态只表达协议类失败（401、403、400、404、413、429、500、503）。
3. **链路号有两条出口。** 响应头 `X-Trace-Id` 每个请求都有。body 里的 `traceId` 只有走过 `ActionResult.build` 才出现，裸 DTO 没有这个字段。

```java
@RestController
@RequestMapping("/api/orders")
public class OrderController {

    @GetMapping("/{id}")
    public ActionResult<OrderView> get(@PathVariable Long id) {
        return ActionResult.success(new OrderView(id, "demo"));
    }

    @PostMapping
    public ActionResult<Void> create(@Valid @RequestBody CreateOrder cmd) {
        if (cmd.name().isBlank()) {
            throw new BusinessException("名称不能为空");
        }
        return ActionResult.success();
    }
}
```

成功示例（显式信封）：

```json
{
  "code": 200,
  "message": "success",
  "data": { "id": 1, "name": "demo" },
  "traceId": "0e8c2a1b4f6d4c0a9b7e3d1f5a6c8e90"
}
```

`BusinessException("名称不能为空")` 使用 `BUSINESS_ERROR`（`10000001005`）。HTTP **200**，正文：

```json
{
  "code": 10000001005,
  "message": "名称不能为空",
  "data": null,
  "traceId": "0e8c2a1b4f6d4c0a9b7e3d1f5a6c8e90"
}
```

可预期失败默认 HTTP 200，是为了让业务码稳定落在 JSON 里，网关不把 4xx 吃掉。未登录、无权限、限流、码上自带的非 200 状态除外，见下一节。

### 异常如何映射

控制器异常由 `GlobalExceptionHandler` 处理。Filter 链异常由 `ExceptionTranslationFilter` 处理。两边共用 `WebExceptionRendering`。`Sa-Token` 的类名在 web 里按字符串识别，本模块不依赖 sa-token 坐标。引入 [auth](/modules/auth) 后，控制器层还有优先级更高的 `SaTokenExceptionAdvice`，码与文案和这里相同。

| 抛出 / 捕获 | HTTP | body |
|---|---|---|
| `MethodArgumentNotValidException`（`@Valid`） | 400 | `DATA_VALIDATION_FAILED`，`data` 为字段到消息的映射 |
| `MethodArgumentTypeMismatchException` | 400 | `PARAM_TYPE_MISMATCH` |
| `HttpMessageNotReadableException` | 400 | `BODY_NOT_READABLE` |
| 同上，cause 链含请求体封顶 | 413 | `REQUEST_BODY_TOO_LARGE` |
| `MaxUploadSizeExceededException` / multipart 体积类名 | 413 | `REQUEST_BODY_TOO_LARGE`，文案提示约 20MB |
| 其它 `MultipartException` | 400 | `INVALID_PARAM`，文案「上传请求解析失败」 |
| `NoResourceFoundException` | 404 | `API_NOT_FOUND`。未匹配路由不进 500 |
| `BusinessException` | 见下 | `code` + `message` + `data` |
| `FrameworkException` | 见下 | **始终**是 `INVALID_PARAM` 的码，文案用 reason，不会换成「系统内部错误」 |
| `ServerException` | 500 | 固定 `INTERNAL_ERROR` / 「系统内部错误」 |
| 其它 `Exception` | 先沿 cause 解包上两类；再认 Sa-Token；再认上传超限；否则 500 脱敏 | 同上 |
| Sa-Token `NotLoginException` | 401 | 按场景值，见 [auth](/modules/auth) 的场景表 |
| `DisableServiceException` | 401 | `UNAUTHORIZED` |
| `NotPermissionException` / `NotRoleException` | 403 | `FORBIDDEN` |
| 类名以 `cn.dev33.satoken.oauth2.exception.` 开头 | 401 | `UNAUTHORIZED`，文案用异常消息 |

`BusinessException` 的 HTTP：

- 码的 `httpStatus()` 不是 200 时，用该值（413、401、503 这几条）。
- 否则码等于 `UNAUTHORIZED` → 401，`FORBIDDEN` → 403，`TOO_MANY_REQUESTS` → 429。
- 其余业务码 → **HTTP 200**，错误在正文。

`FrameworkException` 的 HTTP：

- `file` + `FILE_ACCESS_DENIED` → 403；`FILE_NOT_FOUND` → 404；`FILE_TOO_LARGE` 或 `FILE_QUOTA_EXCEEDED` → 413；file 的其它原因 → 400。
- `plugin` + `PLUGIN_FEATURE_DISABLED` → 403。
- `open` + `OPEN_IDEMPOTENCY_CONFLICT` 或 `OPEN_IDEMPOTENCY_PAYLOAD_MISMATCH` → 409；open 的其它原因 → 400。
- 其余模块（含 mybatis 的 `DATASOURCE_MISSING`、`ENCRYPTOR_REQUIRED`）→ 400。

5xx 正文不回显异常原文、表名、SQL。cause 链类名或消息像数据库错误时，日志多一个 `[DB]`，响应体不变。cause 解包深度上限 16，避免环。

### Trace

`TraceContextFilter` 顺序是 `Ordered.HIGHEST_PRECEDENCE + 10`，是 web 自己的过滤器里最靠外的一个（CORS 若打开会更靠外）。

- 请求头有 `X-Request-Id` 就原样当作 traceId，否则生成去掉横线的 UUID。
- 写入 `TraceContext`、MDC 键 `traceId`（日志 pattern 使用占位符 traceId）、`RequestContext`。
- 响应头 `X-Trace-Id` 回写同一个值。
- 同时采集 `X-Client-Code`、`User-Agent`、`X-Timezone`、`Accept-Language`。客户端 IP 取 `X-Forwarded-For` 第一段，没有则 `RemoteAddr`。**不校验代理是否可信**，公网入口要在网关清掉客户端伪造的转发头。
- 请求结束清理 MDC、`TraceContext`、`RequestContext`。异步 dispatch 不重复处理。

```java
String traceId = TraceContext.getTraceId();
String ip = RequestContext.getClientIp();
```

业务不要调用 `TraceContext.setTraceId`。

## SPI 与扩展

<StrategyLegend />

没有必须实现的业务 SPI。扩展方式是替换已有 Bean，或把安全头单项置空。

<SpiCard name="GlobalExceptionHandler" strategy="S-Default" when="框架注册同名能力。自己声明一个 GlobalExceptionHandler Bean 会因其 @ConditionalOnMissingBean 让位。替换后请继续调用 WebExceptionRendering，避免 Filter 与 Advice 两套文案。" />
<SpiCard name="TraceContextFilter" strategy="S-Default" when="同样可按类型替换。替换实现必须在请求结束清理 TraceContext 与 RequestContext，否则线程池会串链路号。" />
<SpiCard name="SecurityHeaderFilter" strategy="S-Default" when="用 scorpio.web.security-headers.enabled=false 关掉整组，或把单项设成空字符串关掉一头。不必为了改一个头去替换类。" />

## 与其它模块的配合

过滤器从外到内（数字越小越先进入）：

| 顺序 | 组件 | 条件 |
|---|---|---|
| `HIGHEST_PRECEDENCE` | `CorsFilter` | 仅 `cors.enabled=true` |
| `+ 10` | `TraceContextFilter` | `web.enabled` |
| `+ 11` | `ExceptionTranslationFilter` | 包住内层 Filter 异常，此时 traceId 还在 |
| `+ 20` | `SecurityHeaderFilter` | `security-headers.enabled` |
| `+ 30` | `RequestBodyLimitFilter` | `web.enabled` |
| `-104` | Sa-Token 上下文过滤器 | 引入 auth 之后，官方常量 |
| `-100` | auth `IpAccessFilter` | 引入 auth |
| `-99` | auth `SaServletFilter` | `global-check=true`（默认） |
| `-98` | auth `ExecuteIdentityFilter` | 引入 auth |
| DispatcherServlet 之后 | `SaInterceptor` | 登录检查与注解在这里，才能识别 `@SaIgnore` |

所以：未登录发生在拦截器或 Filter 里，都会变成 JSON，而不是容器 HTML。响应已经 `committed` 时，Filter 翻译只打日志，不再写 body。

误伤开关：

- `scorpio.web.enabled=false` 会拆掉 Trace、安全头、限体、异常处理器和 HTTP 大数序列化。auth 仍有自己的 `SaTokenExceptionAdvice`，但 Filter 层异常不再走 `ExceptionTranslationFilter`，链路头也没了。
- 安全头过严会挡同源 iframe（`frame-ancestors 'self'` 与 `X-Frame-Options: SAMEORIGIN` 是配套的）。设计器需要被别的源嵌入时，把这两项改成你的来源或置空，不要关整个 web。
- `max-body-size` 只限制非 multipart。大文件上传只改这一项不会放行，要同时改 `spring.servlet.multipart.*`。文件模块的分片上传是另一条路径，见 [file](/modules/file)。
- Jackson 模块随 `web.enabled` 启停。关掉之后 `Long` 不再按 JS 安全整数转字符串，前端雪花 ID 会丢精度。

[protection](/modules/protection) 的限流若抛 `BusinessException(TOO_MANY_REQUESTS)`，这里映射 429。[open](/modules/open) 的幂等冲突走 `FrameworkException`，映射 409。

## 进阶与边界

**禁止用机制异常冒充 500。** `FrameworkException` 在请求期对客输出 reason 文案。缺配置、缺 SPI、参数不合法都应让调用方看见原因。真正的缺陷才抛 `ServerException` 或未捕获异常。

**禁止在 5xx 正文塞 SQL。** 处理器会脱敏，但你若在 `BusinessException` 消息里拼接 SQL，它会按业务异常原样返回。业务文案只写人话。

**校验错误在 data 里。** `@Valid` 失败不会把每个字段抛成多条异常。`data` 是「字段名 → 默认消息」，同一字段只保留第一条。

**HSTS 只在 HTTPS 下发。** 明文环境看不到 `Strict-Transport-Security` 是对的。在 HTTP 上强制下发会给中间人留下标记。

**CSP 默认很窄。** 它不管脚本和图片，只写了 `frame-ancestors 'self'`。要加脚本策略时整段替换 `content-security-policy`，并自己回归登录页和文档页。

**大数只存在于 HTTP `JsonMapper`。** 超过 `9007199254740991` 的 `Long` / `long` / `BigInteger` 写成 JSON 字符串；区间内仍是数字。`BigDecimal` 用 `toPlainString`。`LocalDateTime` 与 core 相同，格式 `yyyy-MM-dd HH:mm:ss`。进程内 `JsonUtils` 不做大数改写。

**`X-Forwarded-For` 信任边界在网关。** 应用取第一段。入口没有剥离伪造头时，审计 IP 可以被客户端指定。

## 常见失败

| 现象 | 原因 | 处理 |
|---|---|---|
| `/api/ping` 没有 `code` 字段 | 成功返回值不包装 | 要信封就 `return ActionResult.success(...)`。头里的 `X-Trace-Id` 已经在 |
| 业务失败 HTTP 200，前端当成功 | 可预期失败的协议就是这样 | 判断 `body.code == 200` |
| 所有异常都变成「系统内部错误」 | 抛了 `RuntimeException` / `ServerException`，或把业务异常包进未声明的类型且超过解包深度 | 可预期失败抛 `BusinessException`。持久层包装会沿 cause 解包，深度上限 16 |
| 机制失败被收成 500 | 旧代码自己 catch 后抛了 `ServerException` | 让 `FrameworkException` 原样抛出。web 会给 400 和 reason 文案 |
| 未登录变成 500 | 异常类不是 Sa-Token 那几个全名，或在响应已提交之后才抛 | 看日志 `[scorpio] 认证/鉴权协议异常`。已提交则只能修下游提前写 body 的地方 |
| 上传 413，JSON 调大 `max-body-size` 无效 | multipart 不走该过滤器 | 改 `spring.servlet.multipart.max-file-size` 与 `max-request-size` |
| JSON 体 413，但 `Content-Length` 不大 | 分块传输被流式封顶 | 这是第二道防线，码仍是 `REQUEST_BODY_TOO_LARGE` |
| 跨域预检失败 | `cors.enabled` 默认 false，或来源列表为空 | 设 `enabled: true` 并填写 `allowed-origin-patterns` |
| 带 Cookie 的跨域仍失败 | `allow-credentials: true` 与来源 `*` 被浏览器拒绝 | 写明来源模式 |
| iframe 嵌不进 | 默认 `SAMEORIGIN` + `frame-ancestors 'self'` | 按需改这两项，不要关 `security-headers.enabled` 除非你自管全部头 |
| HTTPS 没有 HSTS | 请求在应用侧不是 secure（TLS 在网关终结且未转发） | 网关自己下发 HSTS，或让应用看到 secure 请求 |
| 日志没有 traceId | pattern 未输出 MDC 键 traceId，或日志在过滤器之外 | MDC 键名就是 `traceId` |
| 雪花 ID 在 JS 里变成别的数 | 值在安全整数内但被前端当浮点，或 web 被关掉 | 超界会变成字符串；未超界仍是数字。超大 ID 请让前端按字符串读 |
| 关 `web.enabled` 后 auth 401 变成 HTML | `ExceptionTranslationFilter` 没了 | 保持 web 开启。auth 的 Advice 只覆盖进了 DispatcherServlet 的异常 |

## 对照示例

- 本仓 `examples/hello-web`：`PingController` 返回 `Map`，测试断言 `$.pong`。端口 `18080`。走读 [15 分钟](/start/fifteen-minutes)。
- 异常码对照：[原因码](/reference/reasons)。
- 登录之后的 401 场景值、`@SaIgnore`、白名单：[auth](/modules/auth) 与 [第一条鉴权链路](/start/first-auth)。
