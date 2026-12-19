---
title: core
description: scorpio-framework-core 使用说明
---

## 什么时候用

一般不用单独引入 `core`。写接口时加 [web](/modules/web)，读数据库时加 [mybatis](/modules/mybatis)，这些模块会自动带上它。业务代码里的统一返回体、异常、当前用户和 JSON 工具都在这里。它不启动 Web 服务，也没有 `scorpio.core` 配置。

**要引入（或接受传递依赖）的场景：**

- 任何 HTTP 服务已经引入 [web](/modules/web)。web 的 pom 直接依赖 core。
- 持久化服务引入 [mybatis](/modules/mybatis)、发号引入 [id](/modules/id)、缓存引入 [cache](/modules/cache)。这些模块都把 core 带进来。
- 业务代码要抛可预期失败（`BusinessException`）、读当前用户（`UserContext`）、把异步任务带回请求上下文（`ContextSnapshot`）。
- 自写工具要序列化 JSON。用 `JsonUtils`，不要在每个模块再 new 一个 `ObjectMapper`。
- 登录验密要散列密码。依赖 core 的 `PasswordEncoder` 契约，实现放在 [crypto](/modules/crypto) 或你自己的 Bean。

**不要单独把它当 Boot starter 的场景：**

- 指望加一个依赖就出现 Filter、全局异常处理、数据源。这些在 web / mybatis，不在 core。
- 在一个没有 Spring 的批处理里寻找 `ApplicationContext`。core 的上下文槽是 `ThreadLocal`，可以脱离容器用；事件总线的实现 Bean 在 [mq](/modules/mq)，core 只有接口。
- 把业务表、登录编排、权限判定写进 core。用户快照只存数据，鉴权判定在 [auth](/modules/auth)。

## 最小可运行

core 不启动 Web 服务器。最小用法是：BOM 对齐版本，依赖本构件，在代码里直接调用。

```xml
<dependencyManagement>
  <dependencies>
    <dependency>
      <groupId>io.github.lvpv</groupId>
      <artifactId>scorpio-framework-dependencies</artifactId>
      <version>1.0.0</version>
      <type>pom</type>
      <scope>import</scope>
    </dependency>
  </dependencies>
</dependencyManagement>

<dependencies>
  <dependency>
    <groupId>io.github.lvpv</groupId>
    <artifactId>scorpio-framework-core</artifactId>
  </dependency>
</dependencies>
```

```yaml
# 没有 scorpio.core 前缀，也没有 AutoConfiguration.imports。
# 下面这些键写了不会被 core 读取：
#   scorpio.core.enabled
# 时间格式、分页上限、成功码都是代码常量，见下一节。
spring:
  application:
    name: any-service
```

引入后即可编译调用：

```java
import com.lvpb.scorpio.framework.core.action.ActionResult;
import com.lvpb.scorpio.framework.core.exception.BusinessException;

public final class Ping {
    public ActionResult<String> ok() {
        return ActionResult.success("pong");
    }

    public ActionResult<Void> reject() {
        throw new BusinessException("名称已存在");
    }
}
```

`ActionResult.success("pong")` 的 `code` 为 `200`，`message` 为 `success`，`data` 为 `pong`。没有 [web](/modules/web) 的 Trace 过滤器时，`traceId` 为 null。这是预期行为：core 不编造链路号。

## 配置面

core 没有 `@ConfigurationProperties`。下表是调用方会碰到的**代码常量**（`CommonConstants`），改行为要改调用参数或换实现，不能靠 yml。

| 常量 | 值 | 含义 |
|---|---|---|
| `SUCCESS_CODE` | `200` | `ActionResult` 成功码。`isSuccess()` 只认这个值 |
| `SUCCESS_MESSAGE` | `success` | 成功默认文案 |
| `MIN_PAGE_NUM` | `1` | 页码从 1 起。小于 1 的请求被钳到 1 |
| `DEFAULT_PAGE_SIZE` | `10` | 未传或小于 1 时的每页条数 |
| `MAX_PAGE_SIZE` | `500` | 每页条数上限。更大的请求被钳到 500 |
| `PLATFORM_TENANT_ID` | `1` | 单租户 / 平台租户。`TenantContext.PLATFORM_TENANT_ID` 与它相同 |
| `DATE_TIME_PATTERN` | `yyyy-MM-dd HH:mm:ss` | `JsonUtils` 与 web HTTP Jackson 的 `LocalDateTime` 格式，精度到秒 |
| `DATE_PATTERN` | `yyyy-MM-dd` | 日期格式常量，供业务格式化，JSON 模块未自动套到 `LocalDate` |
| `ROLE_SUPER_ADMIN` | `super_admin` | 超管角色标识。判定由调用方做，`UserInfo` 不提供 `isAdmin()` |
| `ROLE_TENANT_ADMIN` | `tenant_admin` | 租户管理员角色标识 |
| `PERMISSION_ALL` | `*:*:*` | 全权限通配符，与 Sa-Token 注解配合时由业务放进权限集合 |

异常码是 11 位长整型，定义在 `CoreExceptionCode`（模块段 `000`）。各能力模块对外协议复用这张表，不再各写一套「未登录 / 参数错误」。完整枚举见源码与 [原因码](/reference/reasons)。常用：

| 枚举 | 码 | 默认文案 | HTTP（由 web 解释） |
|---|---|---|---|
| `INVALID_PARAM` | `10000001001` | 参数无效 | 业务异常默认 200，正文带码 |
| `DATA_VALIDATION_FAILED` | `10000001007` | 数据校验未通过 | web 对校验异常固定 400 |
| `REQUEST_BODY_TOO_LARGE` | `10000001008` | 请求体过大 | 码自带 `httpStatus=413` |
| `UNAUTHORIZED` | `10000002001` | 未登录或登录已过期 | 401 |
| `TOKEN_INVALID` | `10000002002` | Token 无效 | 走业务码规则；未登录场景 `-2`/`-7` 会用它 |
| `TOKEN_EXPIRED` | `10000002007` | 访问令牌已过期 | 未登录场景 `-3` |
| `FORBIDDEN` | `10000002003` | 无操作权限 | 403 |
| `TOO_MANY_REQUESTS` | `10000002004` | 请求过于频繁 | 429 |
| `INTERNAL_ERROR` | `10000004001` | 系统内部错误 | web 对 `ServerException` 与未识别异常固定 500，正文只用这一条 |
| `EVENT_RELIABLE_NOT_SUPPORTED` | `10000005001` | 可靠投递未启用或未提供 OutboxStore | 业务码；观测类调用应降级 |
| `TENANT_REQUIRED` | `10000005002` | 租户上下文缺失 | 业务码 |
| `MIDDLEWARE_UNAVAILABLE` | `10000005003` | 中间件服务不可用 | 码自带 503 |

`ExceptionCode.httpStatus()` 默认 200。只有码上覆盖了非 200（如 413、401、503）时，[web](/modules/web) 才优先用该状态。

## 主路径用法

### 成功体与三层异常

统一信封是 `ActionResult`：`code`、`message`、`data`、`traceId`。`traceId` 在 `build` 时从 `TraceContext.getTraceId()` 读取，未签发就是 null。

```java
ActionResult<OrderView> ok = ActionResult.success(view);
ActionResult<OrderView> named = ActionResult.success("已创建", view);

// 可预期失败：调用方看得见文案。无参构造用 BUSINESS_ERROR。
throw new BusinessException("库存不足");

// 指定协议码，可选把字段错误放进 data。
throw new BusinessException(CoreExceptionCode.DATA_NOT_FOUND);

// 系统侧失败：消息给日志。web 对客仍是「系统内部错误」。
throw new ServerException(CoreExceptionCode.DATABASE_ERROR, "order insert failed", ex);

// 机制失败：没有 11 位码，携带 FrameworkReason。
throw new FrameworkException(CoreReason.IP_REGION_LIBRARY_MISSING);
```

分层约定：

- `BusinessException`：业务 / 协议失败。带 `ExceptionCode`，可选 `data`。
- `ServerException`：非预期系统错误。同样带码，但 web 不把 `getMessage()` 回给客户端。
- `FrameworkException`：框架机制失败。实现 `FrameworkReason` 的枚举（`module()` + `reason()` + `message()`），不进 11 位码表。core 自己的原因只有 IP 库三类：`IP_REGION_LIBRARY_MISSING`、`IP_REGION_LOAD_FAILED`、`IP_REGION_QUERY_FAILED`。

不要把 `SQLException` 包成 `BusinessException("系统内部错误")`。那样前端拿到的是业务码，日志分类也丢了。数据库失败用 `ServerException`，或让它冒泡，由 web 记 `[DB]` 并脱敏。

### 读上下文，不要写上下文

五个槽都是 `ThreadLocal`，热路径用 `== null` 判空：

| 类型 | 业务可读 | 写入方 |
|---|---|---|
| `UserContext` | `getUserId` / `getUsername` / `getTenantId` / `getRoleIds` / `getRoleKeys` / `getPermissions` / `getOrgIds` / `getMainOrgId` / `getActiveOrgId` | auth、job、mq、`ContextSnapshot`。`set` / `clear` 标了 `@FrameworkInternal` |
| `TenantContext` | `getTenantId`、`isIgnore()` | auth / tenant / job / mq。忽略标记只给租户作用域 |
| `TraceContext` | `getTraceId()`，未签发返回 null，本类不自动生成 | web 的 Trace 过滤器、job、mq |
| `RequestContext` | `getClientIp` / `getUserAgent` / `getClientCode` / `getLocale` / `getTimezone` | web Trace 过滤器。非 Web 为 null |
| `ExecutionIdentityContext` | 当前 `ExecutionIdentity` | auth 在请求后段写入。审计填充读的是它，不读 `UserContext` |

`UserInfo` 是不可变快照。是否超管，调用方自己看 `roleKeys` 是否包含 `super_admin`。`ExecutionIdentity` 区分 `ActorType`：`USER`、`SERVICE`、`JOB`、`MCP`、`OPENAPI`。人的 ID 在 `actorUserId`，服务账号在 `serviceUserId`。

异步把上下文带走。`close` 恢复的是 open 之前的旧值，线程池复用时不会串号，嵌套也安全：

```java
ContextSnapshot snapshot = ContextSnapshot.capture();
executor.submit(() -> {
    try (ContextScope scope = snapshot.open()) {
        Long userId = UserContext.getUserId();
        String traceId = TraceContext.getTraceId();
        // 与提交线程捕获到的值相同；未捕获到的字段仍是 null
    }
});
```

`ContextScope` 标了 `@FrameworkInternal`，业务只通过 `snapshot.open()` 拿到它。

### JSON、分页、密码与事件

```java
String json = JsonUtils.toJson(view);
OrderView back = JsonUtils.fromJson(json, OrderView.class);
Map<String, Object> map = JsonUtils.toMap(json);

PageRequest query = PageRequest.of(1, 20);
long pageNum = query.getSafePageNum();   // 至少 1
long pageSize = query.getSafePageSize(); // 1..500，小于 1 则回到 10

String hash = passwordEncoder.encode(rawPassword);
boolean pass = passwordEncoder.matches(rawPassword, hash);
```

`JsonUtils` 使用 Jackson 3，失败抛 `ServerException`（`INTERNAL_ERROR`），不进业务码。空白或 JSON `null` 反序列化得到 null；`toMap` 在同样输入下得到空 `LinkedHashMap`。它**不**把超出 JS 安全整数的 `Long` 改成字符串。HTTP 通道的大数策略在 [web](/modules/web) 的 `BigNumberSerializer`。过滤器里若手写响应体又想要同样的大数规则，用 web 那条 `ObjectMapper`，不要用 `JsonUtils`。

`LocalDateTime` 格式固定到秒。事件发生时间若必须保留纳秒，不要先 `JsonUtils.toJson` 再解析回来。

`PasswordEncoder` 是单向散列（保存和校验密码）。`TextEncryptor` 是可逆加解密（字段落库）。两个接口都放在 core，实现默认来自 [crypto](/modules/crypto)。

`EventBus` 同样只是接口。`publish` / `publishBroadcast` 的实现在事务提交后发送；`publishReliable` 还要 [mq](/modules/mq) 的可靠档和 `OutboxStore`，否则得到 `EVENT_RELIABLE_NOT_SUPPORTED`。日志、审计遇到这个码应降级，不要打断主业务。

IP 归属地用 `IpRegionParser`（ip2region，仅 IPv4）。不调用就不加载库。库文件探测顺序：显式 `init`、classpath `ip2region/ip2region.xdb`、工作目录同名文件。都没有且被调用时抛 `FrameworkException(CoreReason.IP_REGION_LIBRARY_MISSING)`。

## 扩展点

<StrategyLegend />

core 自己不在启动时强制任何一个实现。契约给别的模块用；缺席策略写在消费方。

<SpiCard name="TextEncryptor" strategy="S-Degrade" when="core 不注册实现也能运行。mybatis 扫描到 @EncryptedField 且容器没有这个 Bean 时，启动失败（见 mybatis）。默认实现在 crypto。" />
<SpiCard name="PasswordEncoder" strategy="S-Degrade" when="不验密的进程不用它。crypto 提供 BCrypt 形态实现；自己声明一个 Bean 即可替换。单向散列，不能当字段加密用。" />
<SpiCard name="EventBus" strategy="S-Degrade" when="未引入 mq 时容器里没有这个 Bean。auth 会退回 Spring ApplicationEventPublisher，登录审计仍能在进程内收到。" />
<SpiCard name="FrameworkReason" strategy="S-Default" when="各模块用枚举实现该接口表达机制失败。core 已提供 CoreReason。业务可预期错误仍用 ExceptionCode，不要把普通校验做成 FrameworkException。" />

`@FrameworkInternal` 标出的方法（上下文 `set` / `clear`、`ContextScope`）留给框架入口。业务依赖它们会在请求出口被清掉，或在线程池里写脏别的请求。

## 与其它模块的配合

- [web](/modules/web) 读 `TraceContext` 填 `ActionResult.traceId`，并把三层异常翻译成 HTTP。core 不关心状态码。
- [auth](/modules/auth) 在 `ExecuteIdentityFilter` 写入 `UserContext`、`TenantContext`、`ExecutionIdentityContext`。登录接口里这些槽往往还是空的，审计主体以 `AuthSession` 返回值和登录事件字段为准。
- [mybatis](/modules/mybatis) 的审计人只读 `ExecutionIdentity`：先 `actorUserId`，再 `serviceUserId`，都没有就留 null，不写 0。只往 `UserContext` 塞用户不会让 `createBy` 出现。
- [tenant](/modules/tenant) 使用 `TenantContext` 的 ID 与 ignore 标记。core 不强制租户。
- [mq](/modules/mq) 实现 `EventBus`，并在投递前用 `ContextSnapshot` 穿过线程边界。
- [crypto](/modules/crypto) 实现 `TextEncryptor` 与 `PasswordEncoder`。字段密文格式 FPC1 的拒读规则在 crypto，不在 core。
- 关停某个能力模块时，core 没有开关可关。不要设一个不存在的 `scorpio.core.enabled=false` 期待上下文消失。要停 HTTP 翻译，关 `scorpio.web.enabled`；要停审计填充，关 `scorpio.mybatis.enabled`。

## 进阶与边界

**异常不要跨层冒充。** 可预期的「名称重复」是 `BusinessException`。连接池耗尽是 `ServerException`。缺扩展点、缺数据源、密文格式非法是 `FrameworkException`。web 对三者的 HTTP 与文案完全不同，见 [web 的映射表](/modules/web)。

**写入方法是内部 API。** `TraceContext.setTraceId`、`UserContext.set`、`TenantContext.setTenantId` 都标了 `@FrameworkInternal`。业务只读。测试要构造身份时，优先让 auth 的过滤器跑起来，或在测试线程使用 `ContextSnapshot`（它走包内写入，测完 `close` 会还原）。

**成功码只有 200。** 不要用 HTTP 语义把 `code` 设成 404。资源不存在抛 `CoreExceptionCode.DATA_NOT_FOUND`，由 web 决定状态码（这条默认仍是 HTTP 200 + 正文码）。未登录必须用 `UNAUTHORIZED` 或交给 Sa-Token 异常，否则前端会把 200 当成登录成功。

**分页钳制在协议对象上。** `PageRequest.getSafePageSize()` 大于 500 会变成 500。控制器若把原始 `pageSize` 直接交给 SQL，等于绕开钳制。走 [mybatis](/modules/mybatis) 的 `PageConvert` / `ScorpioBaseMapper.selectPage`。

**排序字段是注入面。** `PageRequest.getSafeSorts(allowed)` 在白名单为空时返回空列表。不要自己把前端字符串拼进 `ORDER BY`。

**IP 库不是启动项。** 未放置 xdb 时进程仍能起来。第一次 `search` 才失败。登录地展示要提前放好 `src/main/resources/ip2region/ip2region.xdb`，或启动时 `IpRegionParser.init(path)`。

**禁止：** 在业务里 `new ObjectMapper()` 处理领域对象；把 `FrameworkException` 吞掉改成 `BusinessException("系统繁忙")`；用 `TextEncryptor` 存密码；用 `PasswordEncoder` 解字段。

## 常见失败

| 现象 | 原因 | 处理 |
|---|---|---|
| `traceId` 一直是 null | 没有 web Trace 过滤器，或在过滤器之外调用了 `ActionResult.build` | 引入 web，或在 job/mq 入口签发后再构建响应 |
| 异步任务里 `UserContext.getUserId()` 为 null | 提交时没 `capture`，或任务没 `open` | 按上一节 try-with-resources 包住任务体 |
| 线程池偶发串用户 | 任务结束时 `clear()` 把外层请求也清了，或根本没还原 | 用 `ContextSnapshot`。`close` 恢复旧值，不是清空 |
| `createBy` 仍是 null | 只写了 `UserContext`，审计读的是 `ExecutionIdentity` | 让 auth 过滤器写入执行身份，或在 job 入口设置 `ExecutionIdentity` |
| JSON 时间丢了毫秒 | `JsonUtils` 模式到秒 | 纳秒字段不要走这个工具 |
| 雪花 ID 在 HTTP 里变字符串、在 `JsonUtils` 里仍是数字 | 两条通道故意不同 | HTTP 信任 web；进程内信任 `JsonUtils` |
| `JsonUtils.toJson` 抛系统内部错误 | Jackson 失败被包成 `ServerException` | 看 cause。循环引用、不可序列化类型都走这条 |
| 启动没报错，一查 IP 就机制异常 | xdb 未放置 | classpath `ip2region/ip2region.xdb` |
| `publishReliable` 得到 `10000005001` | mq 未开可靠档或没有 `OutboxStore` | 观测逻辑降级；业务主路径改 `publish`，或补齐 [mq](/modules/mq) |
| 前端把业务失败当成功 | HTTP 200 且只判断了状态码 | 看 body `code == 200`。这是协议，不是 core 漏包 |

## 对照示例

- 示例工程（只有 web，传递 core）：本仓 `examples/hello-web`。成功体是控制器原样 JSON，异常体才是 `ActionResult`。见 [第一个接口](/start/fifteen-minutes)。
- 会话、`AuthProvider`、执行身份从哪写入：`scorpio-identity-example` 的 `scorpio-identity-auth-base`。索引见 [identity-example](/reference/identity-example)。
- 分页协议的消费方：`ScorpioBaseMapper.selectPage`，见 [mybatis](/modules/mybatis) 与 [接入数据库](/start/mybatis-layer)。
