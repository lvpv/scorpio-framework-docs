---
title: mybatis
description: scorpio-framework-mybatis 模块深潜
---

## 何时引入 / 何时不要

`scorpio-framework-mybatis` 是 MyBatis-Plus 上的 L1 增强：审计填充、逻辑删除墓碑、分页 `COUNT(1)`、乐观锁拦截器、字段加密挂钩、`ScorpioBaseMapper` 分页桥。它依赖 [core](/modules/core)，并带上 MyBatis-Plus Boot 4 starter、jsqlparser 与 mybatis-plus-join。

**要引入：**

- 业务表用 MyBatis-Plus，希望 `createTime` / `createBy` / `updateTime` / `updateBy` 自动填，且没有登录身份时 `createBy` 保持 null 而不是 0。
- 逻辑删除要把 `del_flag` 写成该行主键，使同一业务键可以删多次，并在删除时补上更新人、更新时间。
- 分页要回到 core 的 `PageRequest` / `PageResult`，排序只允许实体上真实存在的属性。
- 少量字符串列要落库加密、读出解密，内存里的实体仍是明文。

**不要引入：**

- 没有 JDBC 的进程。`enabled=true`（默认）且容器里没有 `DataSource` 时，启动抛 `FrameworkException(MybatisReason.DATASOURCE_MISSING)`。
- 只想用 core 分页对象、自己拼 SQL 的服务。可以依赖 core，不必拉整套拦截器。
- 把多租户行、数据权限谓词写进本模块。它们是可选的内部拦截器 Bean，由 [tenant](/modules/tenant) 与 [datapermission](/modules/datapermission) 提供；本模块只按「有 Bean 就排在分页之前」装配。
- 把连接池、mapper 扫描、驼峰、`map-underscore-to-camel-case` 当成 `scorpio.mybatis` 的键。那些仍是 MyBatis-Plus 与 `spring.datasource` 自己的配置。

## 最小可运行

```xml
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-mybatis</artifactId>
</dependency>
<dependency>
  <groupId>com.mysql</groupId>
  <artifactId>mysql-connector-j</artifactId>
  <scope>runtime</scope>
</dependency>
```

```yaml
spring:
  datasource:
    url: jdbc:mysql://127.0.0.1:3306/app?useUnicode=true&characterEncoding=utf8
    username: app
    password: app

scorpio:
  mybatis:
    enabled: true

mybatis-plus:
  configuration:
    map-underscore-to-camel-case: true
  global-config:
    db-config:
      id-type: assign_id
```

`scorpio.mybatis.enabled` 默认就是 `true`。没有数据源的测试进程要写成 `false`，否则启动失败并提示配置 `spring.datasource.*` 或关闭本模块。

主键策略 `assign_id` 配合 [id](/modules/id) 的发号桥。不用发号模块时，改成你库实际的 `id-type`。本模块的实体基类**不含主键**，主键由具体实体声明。

最小实体、Mapper、一次插入（无执行身份时 `createBy` 为 null，时间仍会填）：

```java
@Data
@EqualsAndHashCode(callSuper = true)
@TableName("ord_order")
public class OrderEntity extends LogicDeleteEntity {

    @TableId
    private Long id;

    private String title;
}

public interface OrderMapper extends ScorpioBaseMapper<OrderEntity> {
}

@Service
public class OrderApp {

    private final OrderMapper orderMapper;

    public OrderApp(OrderMapper orderMapper) {
        this.orderMapper = orderMapper;
    }

    public OrderEntity create(String title) {
        OrderEntity row = new OrderEntity();
        row.setTitle(title);
        orderMapper.insert(row);
        return row;
    }

    public PageResult<OrderEntity> page(PageRequest request) {
        return orderMapper.selectPage(request, new LambdaQueryWrapper<OrderEntity>()
                .like(OrderEntity::getTitle, "demo"));
    }
}
```

插入成功后：`createTime` 与 `updateTime` 为当前时间，`delFlag` 为 `0`。有 [auth](/modules/auth) 写入的 `ExecutionIdentity` 时，`createBy` / `updateBy` 为 `actorUserId`，否则为 `serviceUserId`。

## 配置面

`ScorpioMybatisProperties` 只有一个键。映射、连表判空、连接池不要写到这个前缀下。

| 键 | 默认 | 含义 |
|---|---|---|
| `scorpio.mybatis.enabled` | `true` | `false` 时不注册审计填充器、逻辑删除补写、分页拦截器、乐观锁拦截器、加密字段注册表。MyBatis-Plus starter 本身仍在（依赖还在 classpath 上） |

加密器、租户行、数据权限都没有 `scorpio.mybatis.*` 子键。它们靠容器里有没有对应 Bean：

| 条件 | 结果 |
|---|---|
| 存在 `TenantLineInnerInterceptor` | 加在链首 |
| 存在 `DataPermissionInterceptor` | 紧跟租户，仍在分页之前 |
| 实体有 `@EncryptedField` 且没有 `TextEncryptor` | 启动失败，`MybatisReason.ENCRYPTOR_REQUIRED` |
| 没有任何 `@EncryptedField` | 加密拦截器原样放行，日志 `字段加密 OFF` |
| 你自己声明了 `MetaObjectHandler` | 框架的 `AuditMetaObjectHandler` 不注册 |
| 你自己声明了 `MybatisPlusInterceptor` | 框架不再组装链。租户、分页 `COUNT(1)`、墓碑补写、乐观锁都要你自己加，且行级改写必须在分页之前 |

## 主路径用法

### 实体两层与审计

`BaseEntity`：`createTime`、`createBy`、`updateTime`、`updateBy`。没有主键，没有部门等业务字段。

`LogicDeleteEntity` 在其上增加：

```java
@TableLogic(value = "0", delval = "id")
private Long delFlag;
```

`0` 表示有效。删除时 MyBatis-Plus 把语句改写成 `UPDATE ... SET del_flag = id`。唯一索引应包含 `del_flag`，否则第二次删除同一业务键会撞唯一约束。手写 SQL 不会自动加上 `del_flag = 0`。

填充器只在字段当前为 null 时写入（strict）。业务已经赋的值保留。

```java
LocalDateTime now = LocalDateTime.now();
OrderEntity row = new OrderEntity();
row.setTitle("demo");
row.setCreateBy(42L); // 显式值不会被覆盖
orderMapper.insert(row);
```

没有 `ExecutionIdentity` 时，填充器跳过 `createBy` / `updateBy`，不写 0。它不读 `UserContext`。只在过滤器里能看到登录用户、但执行身份没桥接上时，审计人仍是 null。

`tenantId`：实体有这个属性、且 `TenantContext.getTenantId()` 非空时，插入填充。没有上下文或没有字段则跳过。更新不改 `tenantId`。

`delFlag` 插入时若为 null，填 `0`，避免 `@TableLogic` 的查询条件 `del_flag = 0` 把新行滤掉。

逻辑删除不走 MetaObjectHandler。`LogicDeleteAuditInnerInterceptor` 识别「命令类型 DELETE 且 SQL 以 UPDATE 开头」的墓碑语句，在 WHERE 前追加 `update_time = CURRENT_TIMESTAMP`；有操作人时再追加 update_by 等于该身份的数字字面量。无操作人只补时间。业务自己写的 UPDATE 仍走填充器。

乐观锁：链上注册了 `OptimisticLockerInnerInterceptor`。实体字段加 MyBatis-Plus 的 `@Version` 才生效。本模块不发明另一种版本列。

### 分页

`PageRequest` 的钳制在 [core](/modules/core)：页码至少 1，每页 1 到 500，小于 1 时回到 10。

```java
PageRequest request = PageRequest.of(1, 20);
PageResult<OrderEntity> result = orderMapper.selectPage(request, wrapper);
// result.getList() 永不为 null
```

`PageConvert.toPage` 把排序字段对上实体属性名（camelCase，含主键属性），再变成列名。不在 `TableInfo` 里的字段直接丢掉。实体元数据还没注册时排序全丢，分页照常执行。这是 fail-closed：`ORDER BY` 不能参数化，前端字符串不能拼进去。

连表分页用 MPJ 的 `selectJoinPage`，再 `PageConvert.toResult`。`ScorpioBaseMapper` 已经继承 `MPJBaseMapper`。

分页 count 使用 `CountOnePaginationInnerInterceptor`：生成 SQL 后把开头的 `SELECT COUNT(*)` 换成 `SELECT COUNT(1)`。嵌套条件较深时，`COUNT(*)` 可能无法被后面的行级改写解析；`COUNT(1)` 语义相同且能被解析。

### 字段加密

只标在 `String` 字段上。非 String 在扫描时失败。

```java
public class UserSecretEntity extends BaseEntity {

    @TableId
    private Long id;

    @EncryptedField
    private String mobile;
}
```

写库前加密，`setParameters` 结束把内存对象还原成明文。读库后只解密实体行，不解密 `Map`。同一对象在一次参数图里只处理一次，避免密文再加密。Wrapper 里的条件值不加密，因此加密列不能做等值或模糊查询。

有加密字段就必须有且仅有一个 `TextEncryptor`（多个实现时 `ObjectProvider` 取唯一 Bean 会在启动失败）。默认实现来自 [crypto](/modules/crypto)，密文是 FPC1。存量明文或旧密文在热路径读取会被 crypto 拒绝，先用 `PersistentCryptoMigrator` 迁成 FPC1 再读。

没有加密字段时，即使不引入 crypto，模块也能启动。

## SPI 与扩展

<StrategyLegend />

<SpiCard name="TextEncryptor" strategy="S-Fail" when="任一实体声明了 @EncryptedField 却没有这个 Bean 时拒绝启动。没有任何加密字段时缺席可运行，拦截器原样放行。实现放在 crypto，或自己注册一个。" />
<SpiCard name="MetaObjectHandler" strategy="S-Default" when="默认 AuditMetaObjectHandler。你声明自己的 Bean 后框架实现让位，审计、tenantId、delFlag 兜底都要自己做，否则 createBy 与墓碑默认值会丢。" />
<SpiCard name="MybatisPlusInterceptor" strategy="S-Default" when="默认链是租户、数据权限、COUNT(1) 分页、逻辑删除审计、乐观锁。你提供自己的拦截器 Bean 后整链让位，行级改写必须仍在分页之前。" />
<SpiCard name="TenantLineInnerInterceptor" strategy="S-Degrade" when="tenant 模块未引入则没有这个 Bean，链上跳过，不报错。引入后由本模块排到分页之前。" />
<SpiCard name="DataPermissionInterceptor" strategy="S-Degrade" when="datapermission 未引入或未装配出这个 Bean 时跳过。引入后同样必须在分页之前，框架默认链已保证这一点。" />

## 与其它模块的配合

- [crypto](/modules/crypto)：`TextEncryptor` 与 FPC1。不引入 crypto、又不声明加密字段时，mybatis 不要求它。声明了字段却没引入，启动失败，这是故意的，避免明文落库。
- [id](/modules/id)：`id-type: assign_id` 时由发号器赋值。本模块不发号。
- [tenant](/modules/tenant)：提供租户行拦截器，并写入 `TenantContext`。填充器只在上下文已有租户 ID 时填 `tenantId`。租户模块关掉行过滤后，拦截器 Bean 若仍在，链上还会改写 SQL；以 tenant 的开关为准，不要在 mybatis 再找一个不存在的租户键。
- [datapermission](/modules/datapermission)：可选模块。未引入时分页与审计不受影响。引入后谓词在分页之前。你若替换了整个 `MybatisPlusInterceptor` 却把数据权限放在分页之后，count 与列表会不一致。
- [auth](/modules/auth)：`ExecuteIdentityFilter` 写入 `ExecutionIdentity` 后，审计才有人。`global-check=false` 且接口匿名时，人是 null，这不是填充器故障。
- [web](/modules/web)：审计填充失败抛 `FrameworkException(AUDIT_FILL_FAILED)`，HTTP 400，正文是 reason 文案，不是「系统内部错误」。数据源缺失、缺加密器同理，且通常在启动期就抛出。
- 关 `scorpio.mybatis.enabled` 会停掉审计与墓碑补写，但 classpath 上的 MyBatis-Plus 仍会跑你的 Mapper。表若依赖 `del_flag` 默认 0，关闭后要靠列默认值，否则新行可能被逻辑删除条件滤掉。

## 进阶与边界

**拦截器顺序（框架默认链）：**

1. `TenantLineInnerInterceptor`（有则加）
2. `DataPermissionInterceptor`（有则加）
3. `CountOnePaginationInnerInterceptor`
4. `LogicDeleteAuditInnerInterceptor`
5. `OptimisticLockerInnerInterceptor`

`FieldCryptoInterceptor` 是独立的 MyBatis `Interceptor`（`ParameterHandler` / `ResultSetHandler`），不在上述内部链里。Spring 会把这个 Bean 收进插件链。

**禁止加密列参与 WHERE。** 条件值保持明文，库里是密文，等值查询永远不中。要查手机号就另存不可逆摘要列，摘要用 [core](/modules/core) 的散列能力或业务自己的列，不要用 `TextEncryptor` 充等值索引。

**禁止把密码放进 `@EncryptedField`。** 密码用 `PasswordEncoder` 单向散列。可逆加密能被密钥还原。

**手写 XML 不享受逻辑删除条件。** `@TableLogic` 只改写 MP 生成的 SQL。XML 里要自己写 `del_flag = 0`。墓碑补写也只认 MP 改写后的 DELETE→UPDATE。

**`CURRENT_TIMESTAMP` 是补写更新时间的 SQL。** 注释写明 H2、MySQL、PostgreSQL 可用。别的库若没有这个关键字，删除审计时间会在执行期失败，需要评估后再换库。

**填充失败不吞。** `insertFill` / `updateFill` 捕获后包装成 `AUDIT_FILL_FAILED`。不要在业务里 catch 后当成插入成功。

**替换拦截器链是整段让位。** 只想加一个内部拦截器时，不要声明另一个 `MybatisPlusInterceptor`。声明了就要把上面五段职责补全。

**结果类型为 Map 的查询不解密。** 加密列请用实体接收。

## 常见失败

| 现象 | 原因 | 处理 |
|---|---|---|
| 启动即 `DATASOURCE_MISSING` | `enabled=true` 且没有 `DataSource` | 配 `spring.datasource`，或测试里 `scorpio.mybatis.enabled=false` |
| 启动即 `ENCRYPTOR_REQUIRED` | 有 `@EncryptedField` 没有 `TextEncryptor` | 引入 [crypto](/modules/crypto) 并配密钥，或去掉注解 |
| 多个 `TextEncryptor` 启动失败 | 加密拦截器要唯一 Bean | 只留一个实现 |
| 插入成功但列表没有 | `del_flag` 为 null，查询条件是 `= 0` | 用框架填充器，或列默认 0。自定义 `MetaObjectHandler` 要自己填 |
| `createBy` 总是 null | 没有 `ExecutionIdentity` | 请求须经过 auth 身份过滤器；异步任务用 `ContextSnapshot`。不要改去读 `UserContext` |
| 显式 `createBy` 被改掉 | 不应发生：strict 只填 null | 查是否换了自己的 `MetaObjectHandler` |
| 删除后 `update_by` 仍空 | 删除时没有执行身份，拦截器只补了时间 | 在有身份的请求里删，或接受系统删除无人 |
| 第二次逻辑删除撞唯一索引 | 唯一索引没含 `del_flag` | 索引改成业务键 + `del_flag` |
| 分页 total 与租户条件不一致 | 自定义链把租户放在分页之后，或 count 未被改写 | 恢复默认链，或保证行级拦截器在 `PaginationInnerInterceptor` 之前 |
| 排序被静默丢掉 | 字段不在实体属性白名单，或传了列名而不是属性名 | 传 `createTime` 这种属性名，不要传 `create_time` |
| 加密列查不到 | Wrapper 条件未加密 | 不要对密文列做等值条件 |
| 读加密列抛格式非法 / 拒读非 FPC1 | 存量不是版本化密文 | 用 crypto 的 `PersistentCryptoMigrator` 迁移后再读 |
| 读出仍是密文 | 结果类型是 Map | 改成实体 |
| 同一请求里对象变成双重密文 | 不应发生：拦截器按身份去重并在 finally 还原 | 若绕过拦截器手工 `encrypt` 再 `insert`，会再加密一次。业务保持明文 |
| 关 `enabled` 后仍有 MP 行为 | starter 还在 | 关闭只卸增强。要连 MP 一起拿掉，就不要依赖本构件 |

## 对照示例

- 接在 web 后面的持久化步骤：[再加 mybatis](/start/mybatis-layer)。
- 身份从哪来、为何审计人是空：[auth](/modules/auth) 的 `ExecuteIdentityFilter`，对照 `scorpio-identity-example` 的 `scorpio-identity-auth-base`，见 [identity-example](/reference/identity-example)。
- 多租户行与库路由：[tenant](/modules/tenant)，配方 [多租户](/recipes/multi-tenant)。
- 字段密钥与 FPC1 迁移：[crypto](/modules/crypto)。
- 源码入口：`ScorpioMybatisAutoConfiguration`、`AuditMetaObjectHandler`、`LogicDeleteEntity`、`PageConvert`、`FieldCryptoInterceptor`。
