---
title: 第一个接口
description: 引入 web，跑通第一个 HTTP 接口
---

# 第一个接口

目标：启动一个只依赖 `web` 的服务，访问接口后得到 JSON，并在响应头里看到追踪号 `X-Trace-Id`。

开始前请先完成 [环境准备](/start/install)。现成工程见文档仓 `examples/hello-web`。

## 1. 加入依赖和启动类

`pom.xml` 保持环境准备里的 parent 和 BOM，依赖写成：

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
</dependencies>
```

`src/main/resources/application.yml`：

```yaml
server:
  port: 18080

spring:
  application:
    name: hello-web
```

`scorpio.web` 可以不写。默认就是开启、请求体上限 20MB、安全响应头打开、跨域关闭。

```java
package com.example.helloweb;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class HelloWebApplication {
    public static void main(String[] args) {
        SpringApplication.run(HelloWebApplication.class, args);
    }
}
```

## 2. 写第一个接口

```java
package com.example.helloweb;

import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/ping")
public class PingController {

    @GetMapping
    public Map<String, String> ping() {
        return Map.of("pong", "ok");
    }
}
```

启动：

```bash
mvn spring-boot:run
```

日志里应出现：

```text
[scorpio] web 已装配
```

访问：

```bash
curl -i http://127.0.0.1:18080/api/ping
```

期望结果：

- HTTP 状态是 200
- 正文是 `{"pong":"ok"}`，没有 `code` 字段
- 响应头有 `X-Trace-Id`

框架不会把所有成功响应自动包成统一结构。需要统一结构时，显式返回：

```java
@GetMapping("/envelope")
public ActionResult<Map<String, String>> envelope() {
    return ActionResult.success(Map.of("pong", "ok"));
}
```

这时正文才有 `code`、`message`、`data`、`traceId`。`ActionResult` 的包名是 `com.lvpb.scorpio.framework.core.action.ActionResult`。

## 3. 看一次失败响应

业务失败直接抛异常，不要自己拼 JSON：

```java
@RestController
public class DemoController {

    @GetMapping("/api/biz")
    public void biz() {
        throw new BusinessException("名称已存在");
    }
}
```

`BusinessException` 的包名是 `com.lvpb.scorpio.framework.core.exception.BusinessException`。

```bash
curl -i http://127.0.0.1:18080/api/biz
```

期望 HTTP 仍是 200，正文里的 `code` 不是 200，`message` 是「名称已存在」，并带有 `traceId`。可预期的业务失败默认不用 HTTP 4xx。

未登录时的 401，要等 [接入登录](/start/first-auth) 之后才会出现。只引入 `web` 时，接口还没有登录检查。

## 4. 这一步先不要做

- 不要加 `mybatis`。没有数据源时它会拒绝启动。
- 不要在控制器里把异常吃掉再返回一段字符串。这样追踪号和错误文案都会丢。
- 不要把成功响应当成已经包好了 `code`。默认成功体就是控制器的返回值。

日志出现装配信息，并且 `curl` 能看到 `X-Trace-Id`，这一步就完成了。

下一步可以 [接入数据库](/start/mybatis-layer)，也可以直接 [接入登录](/start/first-auth)。更细的配置见 [web](/modules/web)。
