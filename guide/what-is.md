---
title: 简介
description: Scorpio Framework 是什么，以及从哪里开始
---

# 简介

**Scorpio Framework** 是一套给 Spring Boot 项目用的基础框架。它提供接口响应、登录会话、数据访问、缓存、文件、导入导出、定时任务、消息这些通用能力。你在自己的工程里按需引入对应依赖，就能用在后台系统、开放接口、任务服务或其他业务项目里。

它不包含用户、组织、菜单、字典这些业务表，也不提供管理页面。这些由你的项目自己实现。框架只约定怎么接入。

当前版本 **1.0.0**，要求 Spring Boot **4.2.1**、Java **21**。Maven 坐标是 `io.github.lvpv:scorpio-framework-*`，版本用 BOM `scorpio-framework-dependencies` 统一管理。Java 包名是 `com.lvpb.scorpio.framework.*`。

## 能做什么

| 你要做的事 | 先看 |
|---|---|
| 接口统一返回、异常处理和请求追踪 | [web](/modules/web) |
| 数据库审计字段、逻辑删除、分页 | [mybatis](/modules/mybatis) |
| 登录会话和接口鉴权 | [auth](/modules/auth) |
| 主键和业务单号 | [id](/modules/id) |
| 缓存、操作记录 | [cache](/modules/cache)、[log](/modules/log) |
| 多租户、字段加密、限流幂等 | [tenant](/modules/tenant)、[crypto](/modules/crypto)、[protection](/modules/protection) |
| 文件上传、Excel 导入导出 | [file](/modules/file)、[excel](/modules/excel) |
| 定时任务、应用内事件 | [job](/modules/job)、[mq](/modules/mq) |
| 单点登录、第三方登录、OAuth | [sso](/modules/sso)、[social](/modules/social)、[oauth](/modules/oauth) |

完整列表见 [模块一览](/guide/map)。

## 不包含什么

- 不包含用户、角色、菜单、租户主数据。登录时由你实现 `AuthProvider`，从自己的库里查出用户和权限。
- 不包含工作流引擎、表单设计和应用市场。
- 不会把所有模块打成一个必须全量引入的 Starter。用到哪个，就加哪个依赖。
- 不替代 Sa-Token、MyBatis-Plus、Quartz、Redis。框架在它们之上提供默认装配和约定，原有配置项继续可用。

## 怎么开始

1. 按 [环境准备](/start/install) 建一个 Spring Boot 工程，导入 BOM。
2. 按 [第一个接口](/start/fifteen-minutes) 引入 `web`，确认接口能返回 JSON，并带上追踪号。
3. 需要数据库时，继续 [接入数据库](/start/mybatis-layer)。
4. 需要登录时，继续 [接入登录](/start/first-auth)。
5. 缓存、文件、任务、消息等能力，打开对应模块页，按「什么时候用、最小可运行、配置」往下加。
6. 需要对照完整组合时，再看 [示例](/recipes/api-only)。

## 第一份依赖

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

依赖从 Maven Central 下载。版本说明见 [版本与兼容](/guide/version)。
