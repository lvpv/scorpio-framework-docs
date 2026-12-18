# 教学切片

本目录放**可编译、可对照文档**的最小工程，不是业务产品。

| 切片 | 覆盖 | 文档入口 |
|---|---|---|
| `hello-web` | 只引 `scorpio-framework-web` | [15 分钟第一条链路](https://lvpv.github.io/scorpio-framework-docs/start/fifteen-minutes/) |

## 前置

本机已安装 framework `1.0.0`：

```bash
cd ../scorpio-framework   # 或你的 framework 克隆路径
mvn -DskipTests install
```

## 运行 hello-web

```bash
cd hello-web
mvn -q test
mvn -q spring-boot:run
```
