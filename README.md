# Scorpio Framework Docs · Mechanism Atlas

Scorpio Framework **产品级文档站**（独立仓）。气质：工业仪器 / 模块接线板，不是 VitePress 换皮。

- 框架实现：<https://github.com/lvpv/scorpio-framework>
- 稳定版：`v1.0.0`（Boot 4.2.1 / Java 21）
- 站点（GitHub Pages）：<https://lvpv.github.io/scorpio-framework-docs/>

## 本地

```bash
npm ci
npm run dev
```

构建（含 Pagefind）：

```bash
npm run build
npm run preview
```

链接检查：

```bash
npm run check-links
```

## 结构

- `src/content/docs` — 导读 / 上手 / 能力域 / 模块深潜 / 配方 / 参考
- `src/components` — ModuleBadge、SpiCard、AtlasMap…
- `examples/hello-web` — 可编译教学切片
- `.github/workflows/deploy.yml` — Pages 部署

内部裁决文档（`LowcodeSpace/docs/02-syntheses`）不上站。
