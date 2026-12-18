---
title: sso
description: scorpio-framework-sso 模块深潜
---

跨应用单点：认证中心（server）与被纳管应用（client）。协议字段用 Sa-Token 官方 `sa-token.sso-server.*` / `sa-token.sso-client.*`。本模块只决定装不装、扮演哪个角色、端点挂在哪里。默认关闭。领域地图见 [身份与会话](/domains/identity)。

## 何时引入 / 何时不要

**引入：** 多个应用要共用一次登录，用 ticket 回跳，或认证中心要向客户端推送权限刷新。

**不要引入：** 只有一个应用的会话。那是 [auth](/modules/auth)。第三方用授权码换自己的 access token 时用 [oauth](/modules/oauth)，不要把 SSO ticket 当成 OAuth 的 code。

`enabled=false` 时整模块不装配。server 与 client 还要各自 `enabled=true`，一个进程可以只当中心、只当客户端，或两个角色都开。

## 场景

- 认证中心：`server.enabled=true`。接入方来自 `SsoClientProvider.loadClients()`，启动时灌进官方 clients 表。未实现 SPI 时使用 `sa-token.sso-server.clients.*`。两边都空则启动失败 `SSO_CLIENT_PROVIDER_REQUIRED`。`loadClients()` 返回空列表表示「中心已启用但当前零接入方」，这是合法的。
- 客户端一体页面：`client.enabled=true`，`protocol-endpoint-enabled=true`。官方 `/sso/*` 负责 login、logout、ticket。
- 前后端分离：保持 `h5-endpoint-enabled=true`（仅 client 生效）。使用 `isLogin`、`getSsoAuthUrl`、`doLoginByTicket`。一体站自己做重定向时把它关掉。
- 业务自己写 Controller：`protocol-endpoint-enabled=false`，直接调官方 Processor。
- 权限变更推送到各客户端：内置 `permRefresh` 样例在 `sample-handlers-enabled=true` 时注册。生产可关掉样例，自己实现 `SsoMessageHandler`。
- 单点注销：中心登出后通知各客户端。客户端隔离登出由 `SaSsoClientLogoutIsolateConfigurer` 装配。不要在自定义消息里占用官方类型 `signout`、`logoutCall`、`checkTicket`。

SPI 只在启动时全量加载。改了数据库里的接入方，要重新 `addClient` 或重启。热更新不在本模块的默认路径里。

## 最小可运行

中心：

```yaml
scorpio:
  sso:
    enabled: true
    protocol-endpoint-enabled: true
    sample-handlers-enabled: true
    server:
      enabled: true
    client:
      enabled: false
sa-token:
  sso-server:
    secret-key: ${SSO_SECRET}
    # ticket 超时、allow-url、is-http 等用官方键
```

客户端：

```yaml
scorpio:
  sso:
    enabled: true
    protocol-endpoint-enabled: true
    h5-endpoint-enabled: true
    server:
      enabled: false
    client:
      enabled: true
sa-token:
  sso-client:
    server-url: http://127.0.0.1:8080
    secret-key: ${SSO_SECRET}
```

```xml
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-sso</artifactId>
</dependency>
```

通讯密钥、中心地址、ticket 超时、允许回跳的 URL 都写在 `sa-token.sso-*`。本类不复制这些字段。

## 配置面

前缀 `scorpio.sso`。

| 键 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `enabled` | boolean | `false` | `false` 整模块不装配 |
| `protocol-endpoint-enabled` | boolean | `true` | 挂载官方 `/sso/*`。业务自建 Controller 时关 |
| `h5-endpoint-enabled` | boolean | `true` | 仅 `client.enabled=true` 时挂 H5 三接口 |
| `sample-handlers-enabled` | boolean | `true` | 内置 `permRefresh` 等样例。生产可关 |
| `server.enabled` | boolean | `false` | 认证中心角色 |
| `client.enabled` | boolean | `false` | 被纳管客户端角色 |

官方键（本模块不绑定，只消费）：`sa-token.sso-server.*` 的 ticket 超时、`secret-key`、`is-http`、clients、allow-url；`sa-token.sso-client.*` 的 `server-url`、`secret-key`、client 标识。

## 主路径用法

接入方 SPI：

```java
@Component
public class DbSsoClientProvider implements SsoClientProvider {
    @Override
    public List<SsoClientConfig> loadClients() {
        return repository.listEnabled().stream()
                .map(row -> new SsoClientConfig(
                        row.client(),
                        row.allowUrlList(),
                        row.secretKey(),
                        Boolean.TRUE,
                        Boolean.TRUE,
                        row.serverUrl(),
                        null))
                .toList();
    }
}
```

yml 与 SPI 不要指望合并。实现了 SPI 就以 `loadClients()` 为准；没实现才读官方 clients。双空且 server 打开，启动失败。

自定义消息：

```java
@Component
public class MenuChangedHandler implements SsoMessageHandler {
    @Override
    public String type() {
        return "menuChanged";
    }

    @Override
    public Object handle(SaSsoTemplate template, SaSsoMessage message) {
        cache.evictMenus(message.get("userId"));
        return SaResult.ok();
    }
}
```

`serverSide()` / `clientSide()` 默认都是 true。只在一侧处理时把另一侧改成 false。`SsoMessageHandlerRegistrar` 在对应角色打开时注册进 messageHolder。

H5 客户端在前端拿到 ticket 后调用 `doLoginByTicket`。ticket 无效是 `SSO_TICKET_INVALID`，中心校验失败是 `SSO_TICKET_CHECK_FAILED`，ticket 不属于当前接入方是 `SSO_TICKET_NOT_OWNED`。

回跳地址必须落在该接入方允许列表里，否则 `SSO_REDIRECT_NOT_ALLOWED`。没带 redirect、也没配 home 路由：`SSO_REDIRECT_TARGET_MISSING`。

## SPI 与扩展

<StrategyLegend />

<SpiCard name="SsoClientProvider" strategy="S-Fail" when="server 打开且官方 sa-token.sso-server.clients 也未配置时启动失败。只配 yml、不写 SPI 可以运行。空列表合法。" />
<SpiCard name="SsoMessageHandler" strategy="S-Degrade" when="可选。样例处理器受 sample-handlers-enabled 控制。类型不要占用 signout、logoutCall、checkTicket。" />

密钥校验失败 `SSO_SECRET_KEY_INVALID`，未配置密钥 `SSO_SECRET_KEY_MISSING`，未配置中心地址 `SSO_SERVER_URL_MISSING`，未知 client `SSO_CLIENT_INVALID`。

## 与其它模块的配合

- [auth](/modules/auth）：ticket 换到的是 Sa 会话。权限、踢人、设备超时仍由 auth 管。客户端登出不要把中心会话误删光，隔离逻辑已在客户端配置器里。
- [oauth](/modules/oauth) 与 SSO 路径分开。oauth 强制 `autoRenew=false` 只在 oauth 启用时发生；只开 SSO 不改变 autoRenew。
- [social](/modules/social) 可以在中心完成第三方登录后再发 SSO ticket。客户端不直接对钉钉。
- 内置 `permRefresh` 让客户端清权限缓存。缓存实现若在 [cache](/modules/cache)，处理器里调用 `evict`。样例关掉后这条链路要自己写 `SsoMessageHandler`。
- 时钟偏差过大 `SSO_TIMESTAMP_INVALID`，签名不对 `SSO_SIGN_INVALID`。多机部署先对时，再核对 `secret-key` 是否中心与客户端一致。

## 常见失败

| 现象 | 原因码 | 处理 |
|---|---|---|
| 没有 `/sso` | `enabled` 或角色开关仍是 false；或 `protocol-endpoint-enabled=false` | 按角色打开 |
| 启动失败 | `SSO_CLIENT_PROVIDER_REQUIRED` | 实现 `SsoClientProvider`，或写 `sa-token.sso-server.clients` |
| 回跳被拒 | `SSO_REDIRECT_NOT_ALLOWED` / `SSO_REDIRECT_INVALID` / `SSO_ALLOW_URL_INVALID` | 把完整回调登记进该 client 的允许列表 |
| 没有回跳目标 | `SSO_REDIRECT_TARGET_MISSING` | 请求带 redirect，或配置 home 路由 |
| ticket 失败 | `SSO_TICKET_INVALID` / `SSO_TICKET_CHECK_FAILED` / `SSO_TICKET_NOT_OWNED` | 核对超时、是否被用过、client 标识是否成对 |
| 密钥 | `SSO_SECRET_KEY_MISSING` / `SSO_SECRET_KEY_INVALID` | 中心与客户端同一把 `secret-key` |
| 客户端找不到中心 | `SSO_SERVER_URL_MISSING` | `sa-token.sso-client.server-url` |
| 推送无处理器 | `SSO_MESSAGE_HANDLER_NOT_FOUND` / `SSO_MESSAGE_TYPE_EMPTY` | `type()` 与消息 type 一致；样例开关是否关掉了 `permRefresh` |
| 时间或签名 | `SSO_TIMESTAMP_INVALID` / `SSO_SIGN_INVALID` | 对时；不要混用两把密钥 |
| H5 三接口 404 | client 未开，或 `h5-endpoint-enabled=false` | 前后端分离保持默认 true |
| 改了 DB 接入方不生效 | SPI 只在启动加载 | 重启，或自行再次 `addClient` |
| 单点注销没到客户端 | 推送地址无效 `SSO_PUSH_URL_INVALID`，或 HTTP 处理器缺失 `SSO_SEND_REQUEST_MISSING` | 核对官方 is-http 与客户端可达地址 |

## 对照示例

身份中心当 `server`，业务系统当 `client`，两端 `secret-key` 相同，接入方允许的回调写完整 origin。只做本系统登录时保持 `scorpio.sso.enabled=false`。
