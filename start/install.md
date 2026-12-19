---
title: 环境与 BOM
description: 安装与最小依赖
---

# 环境与 BOM 安装

这一页把框架装进一个空的 Spring Boot 工程。装完之后按目标选模块：[15 分钟第一条链路](/start/fifteen-minutes) 只加 web；要表再看 [再加 mybatis](/start/mybatis-layer)；要登录看 [第一条鉴权链路](/start/first-auth)。

## 前置

| 项 | 要求 |
|---|---|
| JDK | 21 或更高。框架与教学切片的 `java.version` 都是 21 |
| Maven | 3.9 或更高 |
| Spring Boot | 4.2.1。使用官方 parent，或自己把依赖对齐到这一版 |
| 框架版本 | 1.0.0，BOM 构件 `scorpio-framework-dependencies` |
| 数据库 | 只有引入 [mybatis](/modules/mybatis) 且保持默认开启时才必须有 `DataSource` |
| Redis | 可选。`RedissonClient` 在容器里时，[auth](/modules/auth) 会把会话 Dao 换成 Redisson；[cache](/modules/cache) 与 [protection](/modules/protection) 的多实例能力也依赖它 |

`1.0.0` 已发布到 Maven Central，使用方直接声明依赖即可，不必先 `install`，也不必配私服。坐标是 `io.github.lvpv:scorpio-framework-*`。Java 包名仍是 `com.lvpb.scorpio.framework.*`。版本见 [版本与兼容](/guide/version)。

只有改框架源码、或使用尚未发布的版本时，才在框架仓库执行 `mvn -DskipTests install`。

## 父工程与 BOM

教学切片 `examples/hello-web` 的父 POM 就是 Boot `4.2.1`。业务工程照抄结构，版本用属性收口：

```xml
<parent>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-parent</artifactId>
  <version>4.2.1</version>
  <relativePath/>
</parent>

<properties>
  <java.version>21</java.version>
  <scorpio-framework.version>1.0.0</scorpio-framework.version>
</properties>

<dependencyManagement>
  <dependencies>
    <dependency>
      <groupId>io.github.lvpv</groupId>
      <artifactId>scorpio-framework-dependencies</artifactId>
      <version>${scorpio-framework.version}</version>
      <type>pom</type>
      <scope>import</scope>
    </dependency>
  </dependencies>
</dependencyManagement>
```

BOM 管框架模块的版本。Spring Boot 的 starter 版本仍由 parent 管。依赖里不要再写框架构件的 `<version>`。

## 按需加模块

groupId 一律 `io.github.lvpv`。下表是第一条链路最常用的四块，其余见 [地图](/guide/map)。

| 构件 | 何时加 | 不加时 |
|---|---|---|
| `scorpio-framework-web` | 任何 HTTP API | 没有 Trace、异常翻译、安全头 |
| `scorpio-framework-mybatis` | 使用 MyBatis-Plus 的进程 | 不要为了「以后可能用到」先加：默认会因缺少数据源启动失败 |
| `scorpio-framework-auth` | 要会话或 ApiKey | 没有登录检查。一旦加上，就必须有唯一的 `AuthProvider` |
| `scorpio-framework-core` | 一般不必单独写 | web / mybatis / auth 会传递它。纯库、无 Boot 的工具模块才直接依赖 |

最小 HTTP 依赖：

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

`spring-boot-starter-web` 与框架 web 都会带上 Web 栈。重复声明无害，教学切片这样写是为了让应用入口的意图可见。打包插件：

```xml
<build>
  <plugins>
    <plugin>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-maven-plugin</artifactId>
    </plugin>
  </plugins>
</build>
```

## 约定

- 配置前缀是 `scorpio.<模块>`。auth 另外读写官方 `sa-token.*`。core 没有前缀。
- 能力模块通过 `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` 装配。引入依赖即生效，不需要再 `@Import`。
- 密钥、连接池、调度用显式 yml 或「依赖在 classpath 上即开启」。不要指望一个隐藏的 EnvironmentPostProcessor 替你填密码。
- 模块可以关局部能力，不要用一个不存在的总闸：`scorpio.web.enabled=false` 卸掉 HTTP 翻译；`scorpio.mybatis.enabled=false` 卸掉审计与拦截器增强；auth 没有 `enabled`，用 `scorpio.auth.global-check=false` 只关掉全局登录检查，注解仍在。
- 缺省档位不能把别的模块打成每请求失败。例如 mybatis 在没有加密字段时不要求 [crypto](/modules/crypto)；auth 在没有 `RedissonClient` 时仍能启动，但会话只在内存里，日志会 WARN。

## 装完如何确认

启动一个只含 web 的应用（下一步有完整类）。日志应出现：

```text
[scorpio] web 已装配（Trace → 安全头 → 请求体上限 20MB | 异常处理器 | Jackson）
```

若你已经加上 mybatis 与数据源，还会有审计与分页那一行。加上 auth 且注册了 `AuthProvider` 后，会有 `[scorpio][auth] 已装配`，并打印 `globalCheck`、`permissionSource` 和 Dao 类名。Dao 名不含 `Redisson` 时，重启会丢登录态。

## 常见失败

| 现象 | 处理 |
|---|---|
| 找不到 `io.github.lvpv:scorpio-framework-dependencies:1.0.0` | 确认能访问 Maven Central。国内镜像可能晚几小时同步。不要再用旧坐标 `com.lvpb.scorpio` |
| `release version 21 not supported` | 把 `JAVA_HOME` 指到 JDK 21，Maven 用同一套 |
| Boot 3 的 parent 配框架 1.0.0 | parent 改为 4.2.1。Sa-Token 与 MyBatis-Plus 用的是 Boot 4 构件 |
| 没写业务就启动失败，提示数据源未配置 | 依赖了 mybatis。测试进程设 `scorpio.mybatis.enabled=false`，或补上 `spring.datasource` |
| 依赖了 auth 就 `AUTH_PROVIDER_REQUIRED` | 这是设计。先写一个 `AuthProvider`，见 [第一条鉴权链路](/start/first-auth) |
| 给每个框架依赖都写了 version，和 BOM 打架 | 版本只放在 import 的 BOM 上 |

教学切片在本仓 `examples/hello-web`。下一步从那里把第一条接口跑起来。
