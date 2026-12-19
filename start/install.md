---
title: 环境准备
description: 建一个 Spring Boot 工程，并导入框架 BOM
---

# 环境准备

这一页只做一件事：准备一个能引入 Scorpio Framework 的 Spring Boot 工程。做完后按顺序继续：

1. [第一个接口](/start/fifteen-minutes)：只加 `web`，确认服务能返回 JSON。
2. [接入数据库](/start/mybatis-layer)：需要读写表时再加 `mybatis`。
3. [接入登录](/start/first-auth)：需要登录会话时再加 `auth`。

完整示例工程在文档仓 `examples/hello-web`。

## 1. 准备环境

| 项 | 要求 |
|---|---|
| JDK | 21 或更高 |
| Maven | 3.9 或更高 |
| Spring Boot | 4.2.1 |
| 框架版本 | 1.0.0 |
| 数据库 | 只有做到「接入数据库」时才需要 |
| Redis | 可选。没有 Redis 也能启动；登录会话会留在当前进程内存里 |

`1.0.0` 已发布到 Maven Central。业务工程直接声明依赖即可，不必先安装到本地仓库，也不必配私服。

坐标是 `io.github.lvpv:scorpio-framework-*`。代码里的包名是 `com.lvpb.scorpio.framework.*`，和 Maven 坐标不是同一串。

## 2. 新建工程

可以用 [start.spring.io](https://start.spring.io) 生成，也可以手写。父工程固定为 Spring Boot `4.2.1`，Java 版本固定为 21。

`pom.xml`：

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

BOM 只管理框架模块的版本。Spring Boot 自己的 starter 仍由 parent 管理。后面加框架依赖时，不要再写 `<version>`。

## 3. 先加哪几个模块

用到哪个能力，就加哪个依赖。第一条链路通常只需要下面这些：

| 构件 | 什么时候加 |
|---|---|
| `scorpio-framework-web` | 要提供 HTTP 接口 |
| `scorpio-framework-mybatis` | 要用 MyBatis-Plus 读写数据库 |
| `scorpio-framework-auth` | 要登录会话或接口鉴权 |
| `scorpio-framework-core` | 一般不用单独加。上面三个模块会自动带上它 |

现在先不要加 `mybatis`。它默认要求数据源，空工程加上会启动失败。数据库放到下一篇再接。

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

打包插件：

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

## 4. 记住这几条约定

- 框架自己的配置写在 `scorpio.<模块>` 下。例如 web 的开关是 `scorpio.web.enabled`。
- 引入依赖后就会自动装配，不需要再写 `@Import`。
- 数据库连接、Redis 地址继续用 Spring Boot 原来的配置，不要到 `scorpio.*` 里再找一份。
- 没引入的模块不会生效，也不会在启动时检查。

更多约定见 [使用约定](/guide/principles)。全部模块见 [模块一览](/guide/map)。

## 5. 常见问题

| 现象 | 处理 |
|---|---|
| 找不到 `io.github.lvpv:scorpio-framework-dependencies:1.0.0` | 确认能访问 Maven Central。不要再用旧坐标 `com.lvpb.scorpio` |
| `release version 21 not supported` | 把 `JAVA_HOME` 指到 JDK 21 |
| 用了 Boot 3 的 parent | 改成 4.2.1 |
| 还没写业务就启动失败，提示缺少数据源 | 依赖里已经有 `mybatis`。先去掉，或补上 `spring.datasource` |
| 每个框架依赖都写了 version | 版本只放在 BOM 上 |

下一步：[第一个接口](/start/fifteen-minutes)。
