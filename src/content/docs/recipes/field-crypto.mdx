---
title: 字段加密落地
description: "@EncryptedField 落库 FPC1，密钥显式配置"
---

# 配方：字段加密落地

字符串列落库为 FPC1 版本化密文，读回实体时解密。内存里的实体保持明文。框架**不生成密钥**。未配置可用密钥时失败，不会静默存明文。

加密注解在 `mybatis`（`@EncryptedField`），算法与密钥在 `crypto`。只引 crypto、不在实体上标注，列不会自动加密。

## 目标架构

```text
写入实体
  → mybatis FieldCryptoInterceptor
  → TextEncryptor（缺省 Fpc1TextEncryptor）
  → 密钥链：租户 CryptoKeyProvider 命中则解信封，否则 global-key
读取
  → 仅 FPC1 可在热路径解密
  → 旧格式必须先 PersistentCryptoMigrator.reencrypt
```

等值、模糊查询的条件值**不会**被加密。加密列不能当查询条件。结果类型为 `Map` 时不解密。

## 完整依赖清单

```xml
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-mybatis</artifactId>
</dependency>
<dependency>
  <groupId>com.lvpb.scorpio</groupId>
  <artifactId>scorpio-framework-crypto</artifactId>
</dependency>
```

声明了 `@EncryptedField` 但容器里没有 `TextEncryptor` 时，mybatis 拒绝启动（`ENCRYPTOR_REQUIRED`）。crypto 在 `enabled=true`（缺省）且密钥可解析时注册 `Fpc1TextEncryptor`。

## 关键配置

全局一把对称密钥（单租户或租户未单独配密钥时的兜底）：

```yaml
scorpio:
  crypto:
    enabled: true
    symmetric-algorithm: SM4
    asymmetric-algorithm: SM2
    hash-algorithm: SM3
    global-key: ${CRYPTO_GLOBAL_KEY_BASE64}
    global-key-id: global
    master-key: ${CRYPTO_MASTER_KEY_BASE64}
```

`global-key`：Base64。SM4 需要 16 字节；AES-GCM 需要 16/24/32 字节。`master-key` 是信封主密钥（Base64 AES 16/24/32 字节），只加密租户密钥，永不上库。不做租户密钥隔离时可以不配 `master-key`，但 `global-key` 必须有，否则解析链 fail-closed（`KEY_NOT_RESOLVED`）。

国际算法示例：`symmetric-algorithm: AES_GCM`，`asymmetric-algorithm: RSA`，`hash-algorithm: SHA256`。三项各自独立，允许混搭。

## 关键 Java

```java
@TableName("customer")
public class Customer {
    @TableId
    private Long id;

    @EncryptedField
    private String mobile;
}
```

`@EncryptedField` 没有属性。只能标在 `String` 字段上，非 String 在扫描时失败。

租户独立密钥（可选，**S-Degrade**：返回 null 则用 `global-key`）：

```java
@Bean
CryptoKeyProvider cryptoKeyProvider(TenantKeyTable table) {
    return tenantId -> table.find(tenantId)
            .map(row -> new CryptoKeyProvider.CryptoKeyMaterial(
                    row.encryptedKey(), row.algorithm(), row.keyId()))
            .orElse(null);
}
```

`encryptedKey` 是被 `master-key` 包过的密文，实现方不要接触主密钥。热路径必须自缓存。

脱敏是另一条线：响应上用 `@Desensitize`，不要用加密模块代替展示脱敏。翻译字段若写了 `maskType`，脱敏失败会拒绝回落明文，见 [trans](/modules/trans)。

## 验收步骤

1. 不配 `global-key`、也不提供命中的 `CryptoKeyProvider`：写入加密字段失败，库里没有明文。
2. 配好 `global-key` 后插入一行，JDBC 直接查出的列值以 FPC1 头开头，不是原文。
3. 经 Mapper 读回的实体字段是明文。
4. 用 `mobile = ?` 按明文查询匹配不到该行（条件值不加密）。这是预期，查询应走哈希列或业务索引，而不是加密列。
5. 把存量非 FPC1 值读出来失败，原因 `LEGACY_READ_DISABLED`。迁移完成后再读成功。
6. 更换 `global-key-id` 且未迁移时，读取失败，原因 `PERSISTENT_KEY_MISMATCH`。

## 失败排查

| 现象 | 先看 |
|---|---|
| `ENCRYPTOR_REQUIRED` | 有 `@EncryptedField` 但没有 `TextEncryptor`。引入 crypto 或自行注册 |
| `KEY_NOT_RESOLVED` | 租户 SPI 未命中且 `global-key` 为空 |
| `MASTER_KEY_REQUIRED` | 走了租户信封，但没配 `master-key` |
| `UNSEAL_FAILED` | 租户密钥密文与当前主密钥不一致 |
| `PERSISTENT_FORMAT_INVALID` | 列里不是完整 FPC1 |
| `CIPHER_DECRYPT_FAILED` | 载荷被改过，或密钥不对 |
| `ALGORITHM_DUPLICATE` | 同一算法码注册了多个 Encryptor |
| 启动后列仍是明文 | 字段不是 String、注解在非实体拷贝上，或写库绕过了 MyBatis |

## 模块深潜

- [crypto](/modules/crypto)
- [mybatis](/modules/mybatis)
- [tenant](/modules/tenant)：租户密钥材料的来源在业务库
- 文件短票密钥不是本配方，见 [文件治理档](/recipes/file-governance)
