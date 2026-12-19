# Scorpio Framework Docs

Scorpio Framework 产品文档站（独立仓）。站点用 VitePress 构建。

- 框架实现：<https://github.com/lvpv/scorpio-framework>
- 稳定版：`1.0.0`（Boot 4.2.1 / Java 21）
- Maven 坐标：`io.github.lvpv:scorpio-framework-*`（Maven Central）。Java 包名仍是 `com.lvpb.scorpio.framework.*`
- 站点（GitHub Pages）：<https://lvpv.github.io/scorpio-framework-docs/>

## 本地

```bash
npm ci
npm run dev
```

构建：

```bash
npm run build
npm run preview
```

链接检查：

```bash
npm run check-links
```

## 结构

- `guide` / `start` / `domains` / `modules` / `recipes` / `reference` — 文档正文
- `.vitepress` — 站点配置、主题色、SPI 卡片与能力星图
- `examples/hello-web` — 可编译教学切片
- `.github/workflows/deploy.yml` — Pages 部署

内部裁决文档（`LowcodeSpace/docs/02-syntheses`）不上站。
