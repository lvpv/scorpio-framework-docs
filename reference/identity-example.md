---
title: identity-example 对照
description: 示例工程路径表
---

# 与 identity-example 对照

仓库：与 framework 并列的 `scorpio-identity-example`（不在本仓）。

| 场景 | 示例模块 / 路径（以仓库为准） |
|---|---|
| 会话登录 / AuthProvider | `scorpio-identity-auth-base` |
| OAuth / 社交 | `scorpio-identity-auth-oauth` |
| SSO Server / Portal / Shop | `scorpio-identity-auth-sso-*` |
| 管理端前端 | `scorpio-identity-admin`（Vben） |

把示例中的 SPI 实现当作「业务侧怎么接」的模板，不要把示例业务表迁回 L1。
