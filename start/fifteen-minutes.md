---
title: 15 分钟第一条链路
description: web 统一响应最小链路
---

# 15 分钟：web + 统一响应

目标：空 Boot 应用引入 `scorpio-framework-web`，成功请求原样返回 JSON 并带上 `X-Trace-Id`；可预期失败与系统失败分别被翻译成 `ActionResult`。完整说明在 [web](/modules/web)。工程骨架与本仓 `examples/hello-web` 相同，下面把异常路径也补上，方便你对照状态码。

## 1. 工程

父 POM、BOM 见 [环境与 BOM](/start/install)。依赖：

```xml
<dependencies>
  <dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-web</artifactId>
  </dependency>
  <dependency>
    <groupId>io.github.lvpv</groupId>
    <artifactId>scorpio-framework-web</artifactId>
  </dependency>
  <dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-webmvc-test</artifactId>
    <scope>test</scope>
  </dependency>
</dependencies>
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
```

`scorpio.web` 整段可删，默认就是开启、请求体 20MB、安全头打开、CORS 关闭。

```java
@SpringBootApplication
public class HelloWebApplication {
    public static void main(String[] args) {
        SpringApplication.run(HelloWebApplication.class, args);
    }
}
```

## 2. 成功路径：不包信封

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

```bash
curl -i http://127.0.0.1:18080/api/ping
```

期望：HTTP 200，正文是只含 `pong` 字段、值为 `ok` 的 JSON，没有 `code` 字段。响应头有 `X-Trace-Id`（没有上游 `X-Request-Id` 时是去掉横线的 UUID），以及 `X-Content-Type-Options: nosniff`、`X-Frame-Options: SAMEORIGIN`。

带上游链路号时会被透传：

```bash
curl -i -H 'X-Request-Id: demo-trace-001' http://127.0.0.1:18080/api/ping
```

响应头 `X-Trace-Id: demo-trace-001`。日志 pattern 输出 MDC 键 `traceId` 后，同一条会进日志。

若你希望成功也走统一信封，显式返回：

```java
@GetMapping("/envelope")
public ActionResult<Map<String, String>> envelope() {
    return ActionResult.success(Map.of("pong", "ok"));
}
```

这时正文才有 `code=200`、`message=success`、`data`、`traceId`。框架不会替所有控制器自动包一层。

## 3. 失败路径：抛异常，不要自己拼 JSON

```java
@RestController
@RequestMapping("/api/demo")
public class DemoController {

    @GetMapping("/biz")
    public ActionResult<Void> biz() {
        throw new BusinessException("名称已存在");
    }

    @GetMapping("/missing")
    public ActionResult<Void> missing() {
        throw new BusinessException(CoreExceptionCode.DATA_NOT_FOUND);
    }

    @GetMapping("/boom")
    public ActionResult<Void> boom() {
        throw new ServerException("sql failed: table secret_orders");
    }
}
```

| 请求 | HTTP | 正文要点 |
|---|---|---|
| `GET /api/demo/biz` | 200 | `code` 为 `10000001005`（`BUSINESS_ERROR`），`message` 为「名称已存在」，`traceId` 有值 |
| `GET /api/demo/missing` | 200 | `code` 为 `10000003001`，文案「数据不存在」。可预期的「没有这条数据」默认不占用 HTTP 404 |
| `GET /api/demo/boom` | 500 | `code` 为 `10000004001`，`message` 固定「系统内部错误」。响应里看不到表名；表名只在服务端日志 |

校验失败（需要 `spring-boot-starter-validation`，web 已传递）返回 HTTP 400，`code` 为 `10000001007`，`data` 是字段到消息的映射。不存在的路径返回 HTTP 404，`API_NOT_FOUND`，不会掉进 500。

未登录要等下一篇加上 [auth](/modules/auth) 才看得到 401。web 单独运行时没有登录过滤器。

## 4. 测试

与教学切片相同的断言，确认成功体没有被包装：

```java
@SpringBootTest
@AutoConfigureMockMvc
class PingControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void ping_returnsOk() throws Exception {
        mockMvc.perform(get("/api/ping"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.pong").value("ok"))
                .andExpect(header().exists("X-Trace-Id"));
    }
}
```

业务异常再补一条：`status().isOk()` 且 `jsonPath("$.code").value(10000001005)`。若你写成 `isBadRequest()`，测试会失败，这是协议而不是翻译器漏了。

## 5. 这一步不要做的事

- 不要加 mybatis。没有数据源时它会拒绝启动。下一篇才加。
- 不要把 `scorpio.web.enabled` 设成 `false` 再怀疑没有安全头。
- 不要在控制器里 `catch (Exception)` 后返回 500 字符串。翻译器看不到原始异常，脱敏和链路字段都会丢。
- 不要用 `JsonUtils` 去模拟 HTTP 的大数规则。雪花 ID 超出 JS 安全整数时，只有 web 的 Jackson 会写成字符串。

日志出现 `[scorpio] web 已装配` 且 curl 带 `X-Trace-Id`，这一步就完成了。

下一步：[再加 mybatis](/start/mybatis-layer)，或直接 [第一条鉴权链路](/start/first-auth)。模块细节在 [web](/modules/web)。
