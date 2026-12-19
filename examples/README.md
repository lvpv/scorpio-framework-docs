# 示例工程

本目录放**可编译、可对照文档**的最小工程，不是业务产品。

| 工程 | 覆盖 | 文档入口 |
|---|---|---|
| `hello-web` | 只引 `scorpio-framework-web` | [第一个接口](https://lvpv.github.io/scorpio-framework-docs/start/fifteen-minutes/) |

## 前置

framework `1.0.0` 从 Maven Central 拉取，坐标 `io.github.lvpv`。只有改框架源码时才需要先在框架仓 `mvn -DskipTests install`。

## 运行 hello-web

```bash
cd hello-web
mvn -q test
mvn -q spring-boot:run
```
