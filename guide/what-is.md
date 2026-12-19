---
title: 这是什么
description: Scorpio Framework 的边界、读法与第一份依赖
---

# 这是什么

**Scorpio Framework** 是一组 Spring Boot 上的机制模块。统一响应、会话、缓存、租户、文件、可靠事件、出站、实时连接，各自是一个 Maven 坐标。你按需引入 jar、接上 SPI，就能在任意业务项目里用。它不绑定低代码平台，也不包含用户、组织、菜单、字典的业务表。

当前文档与构件版本是 **1.0.0**，对齐 Spring Boot **4.2.1**、Java **21**。Maven 组 ID `io.github.lvpv`，构件名 `scorpio-framework-*`。Java 包名仍是 `com.lvpb.scorpio.framework.*`。版本由 BOM `scorpio-framework-dependencies` 一次导入。

## 你引入的是什么

每个模块大致是这三块：

1. **自动配置**。classpath 里有这个 jar，并且总开关允许时，才注册过滤器、门面和校验。
2. **配置面**。只放实例级参数，前缀 `scorpio.<模块>`。Sa-Token、CosId、Quartz、Redis、动态数据源仍用它们自己的官方前缀，框架不抄一份。
3. **SPI**。业务数据从哪来由你实现。缺席时按三种策略处理：必须有则失败（S-Fail），自带缺省（S-Default），或降级后仍能跑（S-Degrade）。

`core` 没有自动配置，也没有 Servlet 和 ORM。它提供异常模型、JSON、上下文和执行器，被别的模块传递进来。

## 是

- 机制 + SPI。生产 jar 里没有业务表、没有 Mapper、没有启动时自动建表。
- 引 jar 即合理默认。oauth、sso、datapermission、open、outbound、websocket、plugin 这些防线或平台型能力，缺省关闭，要 `enabled=true` 才装配。
- 模块可以单独使用。空项目只引 `web`，就有统一响应、异常翻译、Trace 和安全头。
- 更高档位是「一个开关 + 一个已经存在的 SPI」。例如可靠事件是 `scorpio.mq.profile=reliable` 加上你的 `OutboxStore`，而不是再引一个别名坐标。

## 不是

- 不是用户、组织、菜单、字典、租户主数据。那些表在使用方或平台层。
- 不是 Flowable、表单设计器、应用市场。插件模块只校验包并可选地在进程内加载，不负责上架。
- 不是把二十个模块打成一个 Starter。依赖清单由配方写明，由你自己声明。
- 不是重写 Sa-Token、Quartz、Redisson、MyBatis-Plus。多数是薄壳：会话键仍是 `sa-token.*`，发号引擎仍是 `cosid.*`。

## 怎么读本站

1. **[这是什么](/guide/what-is)**、**[模块地图](/guide/map)**、**[设计铁律](/guide/principles)**：边界和分级。
2. **上手**： [环境与 BOM](/start/install) → [15 分钟](/start/fifteen-minutes) → [mybatis](/start/mybatis-layer) → [第一条鉴权](/start/first-auth)。
3. **能力域**：按场景看推荐坐标和反模式，例如 [身份与会话](/domains/identity)、[出站与实时](/domains/edge)。
4. **模块深潜**：配置键、主路径、SPI、和其他模块的配合。
5. **配方**：可以照着放到工程里的依赖、yml 和验收步骤。从 [仅 API 服务](/recipes/api-only) 或 [最小登录会话](/recipes/minimal-login) 开始。
6. **参考**： [配置键总表](/reference/config)、[SPI 索引](/reference/spi)。完整身份联调在仓外 `scorpio-identity-example`，对照表见 [identity-example](/reference/identity-example)。

## 第一份依赖长什么样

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
    <artifactId>scorpio-framework-web</artifactId>
  </dependency>
</dependencies>
```

构件从 Maven Central 拉取。版本矩阵见 [版本与兼容](/guide/version)。
