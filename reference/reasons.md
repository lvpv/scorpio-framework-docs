---
title: 异常与 Reason
description: 异常分层说明
---

# 异常与 Reason

## 分层

| 类型 | 何时 | HTTP |
|---|---|---|
| `BusinessException` + `ExceptionCode` | 协议/业务可预期结果 | 常 200 信封 |
| `FrameworkException` + 模块 `*Reason` | 机制失败 | 由 web 映射 |
| `ServerException` | 系统错误需脱敏 | 5xx |
| 其它 | 不明异常 | 500 固定文案 |

能力模块**不**再建对外 11 位码表。Reason 枚举用于日志与分支，文案应对用户可读。

生成校验：`npm run check-links`；源码侧 Reason 枚举位于各模块 `exception` 包。
