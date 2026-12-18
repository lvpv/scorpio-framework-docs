---
title: crypto
description: scorpio-framework-crypto 模块深潜
---

对称、非对称、散列可以混搭，持久化密文走 FPC1，租户密钥用主密钥信封，出参脱敏走注解。框架启动时不生成密钥文件。领域地图见 [防护与策略](/domains/guard)、[文件与表格](/domains/file-excel)。

## 何时引入 / 何时不要

**引入：** 库字段要版本化密文；接口出参要掩码手机号、证件号；文件存储密钥或 Excel 列要脱敏。

**不要引入：** 只做登录口令哈希、且业务已自备编码器。口令有独立的 `BcryptPasswordEncoder`，和字段密文不是一条链路。没有 `master-key` / `global-key` 就引入，加密调用会 fail-closed，不会改成明文落库。

## 场景

- 全站一种国密：默认 `SM4` + `SM2` + `SM3`，只配 `global-key`。
- 国际栈：`symmetric-algorithm=AES_GCM`，`asymmetric-algorithm=RSA`，`hash-algorithm=SHA256`。三项各自独立，`SM4+RSA+SM3` 合法。
- 租户自带密钥：业务实现 `CryptoKeyProvider`，库里存主密钥封好的 `encryptedKey`。解析链先租户、后全局。
- 轮换：新 `keyId` 写入后，用 `PersistentCryptoMigrator` 对存量值 `inventory` 再 `execute`。热路径只认 FPC1，旧值读出会是 `LEGACY_READ_DISABLED`。
- HTTP 出参：字段标 `@Desensitize`。低代码规则走 `DesensitizeService`。
- MyBatis 列：实体标 `@EncryptedField`，本模块的 `Fpc1TextEncryptor` 实现 `TextEncryptor`。见 [mybatis](/modules/mybatis)。

## 最小可运行

```xml
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-crypto</artifactId>
</dependency>
```

```yaml
scorpio:
  crypto:
    enabled: true
    symmetric-algorithm: SM4
    asymmetric-algorithm: SM2
    hash-algorithm: SM3
    master-key: ${SCORPIO_CRYPTO_MASTER_KEY}
    global-key: ${SCORPIO_CRYPTO_GLOBAL_KEY}
    global-key-id: global
```

`master-key` 是 Base64 的 AES 密钥，16/24/32 字节，只放环境变量、密钥管理或 `spring.config.import`，禁止入库。`global-key`：SM4 要 16 字节，AES-GCM 要 16/24/32 字节。

## 配置面

前缀 `scorpio.crypto`。

| 键 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `enabled` | boolean | `true` | `false` 时装配整体不生效 |
| `symmetric-algorithm` | string | `SM4` | `SM4` 或 `AES_GCM` |
| `asymmetric-algorithm` | string | `SM2` | `SM2` 或 `RSA` |
| `hash-algorithm` | string | `SM3` | `SM3` 或 `SHA256` |
| `master-key` | string | 空 | 信封主密钥。空则租户密钥隔离不可用 |
| `global-key` | string | 空 | 解析链最后一档。空且租户源未命中则 fail-closed |
| `global-key-id` | string | `global` | FPC1 头里的密钥版本 |

未知算法码在解析时失败，对应 `ALGORITHM_CONFIG_INVALID`。

## 主路径用法

字段加密走 `VersionedPersistentCryptoService`。写出带 FPC1 头（算法、keyId、载荷）。读入只接受当前密钥版本。

```java
String stored = persistentCrypto.encrypt(mobile);
String plain = persistentCrypto.decrypt(stored);
String rotated = persistentCrypto.reencrypt(stored);
PersistentCiphertext view = persistentCrypto.inspect(stored);
```

MyBatis 侧只标字段，拦截器在写前加密、读后解密：

```java
public class UserProfile {
    @EncryptedField
    private String mobile;
}
```

没有 `TextEncryptor` 而实体上有加密字段时，启动断言失败。拦截器不会把密文当明文写进去。

脱敏内置类型：`PHONE`、`ID_CARD`、`EMAIL`、`BANK_CARD`、`NAME`、`ADDRESS`、`PASSWORD`、`CAR_LICENSE`、`HIDE_SUFFIX`、`CUSTOM`。

```java
public record UserView(
        @Desensitize(type = DesensitizeConstants.PHONE) String mobile,
        @Desensitize(type = DesensitizeConstants.CUSTOM, prefixKeep = 1, suffixKeep = 1) String nickname
) {}
```

`enabled=false` 的注解原样输出。`HIDE_SUFFIX` 的 `hideLast` 小于等于 0 会拒绝静默原样，序列化层输出掩码。同一类型码注册两个 `DesensitizeStrategy` 会在启动期报 `DESENSITIZE_DUPLICATE`。

租户密钥材料由业务缓存。框架用 `master-key` 解包，实现侧不接触主密钥。返回 `null` 表示该租户没有独立密钥，落到 `global-key`。

```java
@Component
public class DbCryptoKeyProvider implements CryptoKeyProvider {
    @Override
    public CryptoKeyMaterial findByTenant(Long tenantId) {
        TenantKey row = repository.find(tenantId);
        if (row == null) {
            return null;
        }
        return new CryptoKeyMaterial(row.encryptedKey(), row.algorithm(), row.keyId());
    }
}
```

迁移是值级纯函数，不扫表、不开事务。业务按 `EncryptedFieldRegistry` 枚举列，游标分页（默认批 500），每批一个事务：

```java
migrator.inventory(columnValue, report);
String next = migrator.execute(columnValue, report);
```

`execute` 对已是当前密钥的值原样返回。失败先计入 `failed` 再抛出，由业务决定续跑还是停批。

## SPI 与扩展

<StrategyLegend />

<SpiCard name="CryptoKeyProvider" strategy="S-Degrade" when="缺席则只有全局密钥。返回 null 同样落到 global-key。没有 global-key 时加密 fail-closed。" />
<SpiCard name="KeySource" strategy="S-Default" when="内置租户源 order=200、全局源 order=300。首个非 null 命中即停。自定义源放在更前（会话源预留 100）。" />
<SpiCard name="SymmetricEncryptor / AsymmetricEncryptor / Digester" strategy="S-Default" when="SM4、AES-GCM、SM2、RSA、SM3、SHA256 已注册。同一算法码重复注册启动失败。" />
<SpiCard name="DesensitizeStrategy" strategy="S-Default" when="十种内置策略已在。业务用新类型码追加；同码重复注册失败。" />
<SpiCard name="PersistentCryptoMigrator" strategy="S-Default" when="默认实现只处理单值。扫表、断点、权限在业务管理端。" />

热路径禁止每次解析都打库。密钥变更后由业务刷新自己的缓存。

## 与其它模块的配合

- [mybatis](/modules/mybatis) 消费 `TextEncryptor`。本模块提供 FPC1 实现。列清单在 `EncryptedFieldRegistry`，迁移任务读这份清单。
- [file](/modules/file) 的存储密钥若是 FPC1，经 `ScorpioFileCryptoBridgeConfiguration` 解密。crypto 不在场或主密钥不对，文件侧是 `FILE_SECRET_DECRYPT_FAILED`。
- [excel](/modules/excel) 列上 `maskType` 非空时必须脱敏成功，否则 `EXCEL_MASK_REQUIRED`，不会导出明文。
- [policy](/modules/policy) 的 `encrypt` 维度已建位，当前不接线。字段是否加密由注解和本模块决定。
- [log](/modules/log) 的 `@LogMask` 复用同一套类型码。日志黑名单字段不依赖本注解也会掩掉。

## 常见失败

| 现象 | 原因码 | 处理 |
|---|---|---|
| 一加密就失败 | `KEY_NOT_RESOLVED` | 配 `global-key`，或让租户 SPI 命中 |
| 租户密钥解不开 | `MASTER_KEY_REQUIRED` / `UNSEAL_FAILED` | 补主密钥；核对封包用的是同一把 |
| 算法名写错 | `ALGORITHM_CONFIG_INVALID` | 只用枚举码，大小写不敏感 |
| 自定义实现没挂上 | `ALGORITHM_NOT_REGISTERED` / `ALGORITHM_DUPLICATE` | 一个算法码一个 Bean |
| 读出历史明文或旧包 | `LEGACY_READ_DISABLED` / `PERSISTENT_FORMAT_INVALID` | 先 `inventory`，再 `reencrypt` |
| 轮换后读失败 | `PERSISTENT_KEY_MISMATCH` | 迁移完成前不要切走旧 keyId |
| 密文被改 | `CIPHER_DECRYPT_FAILED` | 核对密钥和库值，GCM/CBC 都会拒绝坏载荷 |
| 出参没掩码 | 注解没打在序列化字段上，或 `enabled=false` | 字段、getter 或 record 组件上标 `@Desensitize` |

## 对照示例

密钥放环境变量，和身份示例的部署方式一致。管理端的轮换页只编排扫表和报告，单值算法留在本模块。
