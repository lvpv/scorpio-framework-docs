---
title: 仅 API 服务
description: 无登录的 HTTP API：统一响应、Trace、可选限流
---

# 配方：仅 API 服务

只对外提供 HTTP JSON，不做登录会话。统一信封、异常翻译、Trace 与安全头由 `web` 开箱；写接口需要防重时再叠 `protection`。

## 目标架构

```text
客户端
  → web（信封 / 异常 / Trace / 安全头 / 体积极限）
  → 可选 log（操作日志，缺 LogStore 时降级到 SLF4J）
  → 可选 protection（@RateLimit / @Idempotent，依赖 cache）
  → 业务 Controller
```

不引入 `auth`。全局登录检查不会出现。需要幂等写接口时走 [幂等写接口](/recipes/idempotent-api)，不要在本配方里顺手打开签名。

## 完整依赖清单

版本由 BOM `scorpio-framework-dependencies` **1.0.0** 管理，构件不写版本号。

```xml
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-web</artifactId>
</dependency>
<!-- 可选：操作日志 -->
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-log</artifactId>
</dependency>
<!-- 可选：限流 / 幂等。protection 传递 cache -->
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-protection</artifactId>
</dependency>
```

`web` 传递 `core`。不要再单独引一个「场景套餐」。

## 关键配置

```yaml
scorpio:
  web:
    enabled: true
    max-body-size: 20MB
    security-headers:
      enabled: true
    cors:
      enabled: false
  log:
    operation:
      default-delivery: ASYNC
      exclude-paths:
        - /actuator
  protection:
    enabled: true
    sign:
      paths: []
```

`scorpio.protection.sign.paths` 保持空列表。非空且没有应用凭据时，签名域按 **S-Fail** 拒绝启动。跨域只在浏览器直连时打开 `scorpio.web.cors.enabled`，并填写 `allowed-origin-patterns`。

## 关键 Java

Controller 返回业务对象即可，由 web 包成统一响应。机制失败抛 `FrameworkException`，协议结果才用业务异常。

限流写在方法上，策略不进 yml：

```java
@RateLimit(key = "#ip", permits = 20, window = "1s")
@GetMapping("/public/catalog")
public List<Item> catalog() {
    return catalogService.list();
}
```

## 验收步骤

1. 启动日志出现 web 过滤器装配，且没有 Sa-Token 全局拦截器。
2. `GET` 一条业务接口，响应带统一信封与 Trace。
3. 抛一个未捕获异常，对外是 500，日志里是机制或不明异常，而不是空 body。
4. 若开了限流：同一 key 打满后被拒绝；签名路径仍为空，启动不报 `SignAppProvider`。
5. 请求体超过 `max-body-size` 时连接被拒，而不是进业务方法。

## 失败排查

| 现象 | 先看 |
|---|---|
| 所有接口 401 | 误引了 `auth` 且 `scorpio.auth.global-check=true`。本配方不要引 auth，或把该路径放进 `exclude-urls` |
| 启动失败，提示签名应用缺失 | `sign.paths` 非空但 `apps` 空、也没有 `SignAppProvider` |
| 限流注解无效果 | 同类自调用不走 AOP；或 `scorpio.protection.enabled=false`；或 cache / Redis 未就绪 |
| CORS 预检失败 | `cors.enabled` 仍是 false，或 Origin 不在 `allowed-origin-patterns` |
| 日志把验证码等高频接口刷满 | 补 `scorpio.log.operation.exclude-paths` |

## 模块深潜

- [web](/modules/web)：信封、安全头、体积极限
- [log](/modules/log)：操作日志投递与 `LogStore`
- [protection](/modules/protection)：限流与签名 opt-in
- [core](/modules/core)：`FrameworkException` 与 JSON

切片起点见 [15 分钟链路](/start/fifteen-minutes)。写接口防重见 [幂等写接口](/recipes/idempotent-api)。
