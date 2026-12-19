---
title: 模块一览
description: 按上手顺序查看各模块做什么
---

# 模块一览

不要一次引入全部模块。按下面的顺序加：先把接口跑起来，再接数据库和登录，其他能力用到时再加。

## 先跑起来

| 模块 | 什么时候用 |
|---|---|
| [core](/modules/core) | 一般不用单独加。引入 [web](/modules/web) 或其他模块时会自动带上。里面是返回体、异常、当前用户和 JSON 工具 |
| [web](/modules/web) | 这个进程要对外提供 HTTP 接口。加上后，接口返回统一 JSON，并带追踪号 |

## 业务系统

后台、App 这类系统通常会走到这里。

| 模块 | 什么时候用 |
|---|---|
| [mybatis](/modules/mybatis) | 要读写自己的数据库。自动填写创建人、创建时间，并提供逻辑删除和分页 |
| [auth](/modules/auth) | 用户要登录。它创建会话、检查接口是否已登录，并校验权限。账号是否正确由你的业务判断 |
| [id](/modules/id) | 主键不用数据库自增，或者要生成订单号、按日编号。数据库自增可以先不加 |

## 按功能添加

| 模块 | 什么时候用 |
|---|---|
| [cache](/modules/cache) | 热点数据要放进本地缓存或 Redis |
| [log](/modules/log) | 要留下操作记录、登录记录。平时的运行日志继续用原来的日志框架 |
| [crypto](/modules/crypto) | 手机号等字段要加密保存，或者登录密码要做哈希 |
| [protection](/modules/protection) | 接口要防止重复提交、限制调用次数，或者校验签名 |
| [policy](/modules/policy) | 不同路径要分别决定是否登录、是否限流 |
| [datasource](/modules/datasource) | 一个服务要连接多个数据库 |
| [tenant](/modules/tenant) | 多个租户共用系统，数据要互相隔离 |
| [trans](/modules/trans) | 列表里的编码要显示成名称 |
| [mq](/modules/mq) | 一个动作完成后要通知其他模块。需要失败后还能重试时，再打开可靠投递 |
| [expression](/modules/expression) | 要按配置的公式计算 |
| [file](/modules/file) | 要上传、下载文件 |
| [excel](/modules/excel) | 要导入或导出 Excel |
| [job](/modules/job) | 要按时间自动执行任务 |
| [dynamic](/modules/dynamic) | 查询条件要在运行时组合 |

## 用到再打开

这些模块加上依赖后默认不工作。确认要用时，再打开对应开关。

| 模块 | 什么时候用 |
|---|---|
| [datapermission](/modules/datapermission) | 不同的人只能看到自己权限内的数据行 |
| [sso](/modules/sso) | 多个系统登录一次就能互相进入 |
| [social](/modules/social) | 用户用钉钉或码云登录 |
| [oauth](/modules/oauth) | 本服务要给其他应用发授权令牌 |
| [open](/modules/open) | 外部系统用签名方式调用你的接口 |
| [outbound](/modules/outbound) | 本服务访问外部地址前，要限制能访问哪些地址 |
| [websocket](/modules/websocket) | 页面向服务器保持连接，并接收实时消息 |
| [plugin](/modules/plugin) | 要检查插件包是否完整、签名是否正确 |
| [plugin-runtime](/modules/plugin-runtime) | 要在当前进程里加载并运行插件 |

## 建议顺序

1. 只有 HTTP 接口：引入 [web](/modules/web)。步骤见 [第一个接口](/start/fifteen-minutes)。
2. 要读写数据库：加上 [mybatis](/modules/mybatis)。步骤见 [接入数据库](/start/mybatis-layer)。主键不用自增时，再加 [id](/modules/id)。
3. 要登录：加上 [auth](/modules/auth)，并实现用户和权限查询。步骤见 [接入登录](/start/first-auth)。
4. 要缓存、审计、文件、任务：再分别引入对应模块。
5. 单点登录、第三方登录、对外开放接口：用到时再引入，并打开开关。

配置项汇总见 [配置键总表](/reference/config)。需要你实现的扩展点见 [扩展点](/reference/spi)。
