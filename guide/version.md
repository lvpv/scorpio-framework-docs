---
title: 版本与兼容
description: 1.0.0 与 Boot/Java 矩阵
---

# 版本与兼容

| 项 | 值 |
|---|---|
| Framework | **1.0.0**（tag `v1.0.0`） |
| Spring Boot | 4.2.1 |
| Java | 21+ |
| BOM | `scorpio-framework-dependencies` |

## 使用 BOM

```xml
<dependencyManagement>
  <dependencies>
    <dependency>
      <groupId>com.lvpb.scorpio</groupId>
      <artifactId>scorpio-framework-dependencies</artifactId>
      <version>1.0.0</version>
      <type>pom</type>
      <scope>import</scope>
    </dependency>
  </dependencies>
</dependencyManagement>
```

构件需先从源码 `mvn -DskipTests install`，或配置你方私服。GitHub Release：[v1.0.0](https://github.com/lvpv/scorpio-framework/releases/tag/v1.0.0)。

文档站版本与框架 tag 对齐；顶栏徽章读自 `version.json`。
