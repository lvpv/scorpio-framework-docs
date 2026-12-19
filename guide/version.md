---
title: 版本与兼容
description: 1.0.0 与 Boot/Java 矩阵
---

# 版本与兼容

| 项 | 值 |
|---|---|
| Framework | **1.0.0** |
| Maven 坐标 | `io.github.lvpv:scorpio-framework-*` |
| Java 包名 | `com.lvpb.scorpio.framework.*`（与 Maven 坐标无关） |
| Spring Boot | 4.2.1 |
| Java | 21+ |
| BOM | `scorpio-framework-dependencies` |
| 仓库 | Maven Central |

## 使用 BOM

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
```

`1.0.0` 已在 Maven Central 发布，使用方无需本地安装。官方目录：<https://repo.maven.apache.org/maven2/io/github/lvpv/>。

源码以框架仓 `main` 上坐标迁移后的提交为准。Git tag `v1.0.0` 仍指向坐标改名前的发布提交（groupId 还是 `com.lvpb.scorpio`）；拉构件请用上表坐标，不要按旧 tag 里的 POM 抄 groupId。已发布的 `1.0.0` 不可覆盖，后续修复从 `1.0.1` 起。

文档站版本与框架 **1.0.0** 对齐；顶栏徽章读自 `version.json`。
