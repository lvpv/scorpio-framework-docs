---
title: 接入数据库
description: 引入 mybatis，完成一次带审计字段的写入和分页
---

# 接入数据库

目标：在已经能返回接口的工程上加入 `mybatis`，插入一条记录，并看到创建时间被自动填上。

开始前请先完成 [第一个接口](/start/fifteen-minutes)，并准备好一个可以连接的数据库。下面用 MySQL。换成其他数据库时，改驱动和连接地址即可。

## 1. 建表

```sql
CREATE TABLE ord_order (
  id BIGINT NOT NULL PRIMARY KEY,
  title VARCHAR(64) NOT NULL,
  create_time DATETIME NULL,
  create_by BIGINT NULL,
  update_time DATETIME NULL,
  update_by BIGINT NULL,
  del_flag BIGINT NOT NULL DEFAULT 0
);
```

`del_flag` 为 `0` 表示未删除。删除时框架会把它改成该行的主键，这样同一业务键可以再次写入。

## 2. 加依赖和数据源

```xml
<dependency>
  <groupId>io.github.lvpv</groupId>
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

mybatis-plus:
  configuration:
    map-underscore-to-camel-case: true
```

把库名、账号、密码改成你自己的。`scorpio.mybatis.enabled` 默认就是 `true`，不用额外打开。

没有数据源时不要引入这个模块，否则启动会失败。

## 3. 写实体和 Mapper

实体继承 `LogicDeleteEntity`。这个基类带创建时间、创建人、更新时间、更新人和删除标记，但不包含主键。主键由实体自己声明。

```java
package com.example.helloweb.order;

import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.lvpb.scorpio.framework.mybatis.entity.LogicDeleteEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("ord_order")
public class OrderEntity extends LogicDeleteEntity {

    @TableId
    private Long id;

    private String title;
}
```

```java
package com.example.helloweb.order;

import com.lvpb.scorpio.framework.mybatis.mapper.ScorpioBaseMapper;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface OrderMapper extends ScorpioBaseMapper<OrderEntity> {
}
```

示例工程如果还没加 Lombok，在 `pom.xml` 里加上 `org.projectlombok:lombok`，范围 `provided`。

## 4. 插入并查询

```java
package com.example.helloweb.order;

import com.lvpb.scorpio.framework.core.action.ActionResult;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderMapper orderMapper;

    public OrderController(OrderMapper orderMapper) {
        this.orderMapper = orderMapper;
    }

    @PostMapping
    public ActionResult<OrderEntity> create(@RequestParam String title) {
        OrderEntity row = new OrderEntity();
        row.setId(System.currentTimeMillis());
        row.setTitle(title);
        orderMapper.insert(row);
        return ActionResult.success(orderMapper.selectById(row.getId()));
    }
}
```

这里先用时间戳当主键，方便把流程跑通。正式项目建议引入 [id](/modules/id)，并把 `mybatis-plus.global-config.db-config.id-type` 设为 `assign_id`。

启动后调用：

```bash
curl -i -X POST 'http://127.0.0.1:18080/api/orders?title=demo'
```

期望返回的记录里有 `createTime` 和 `updateTime`。这时还没有登录，所以 `createBy` 为空，这是正常的。接上登录后，创建人会写成当前用户。

## 5. 分页

```java
public PageResult<OrderEntity> page(PageRequest request) {
    return orderMapper.selectPage(request, new LambdaQueryWrapper<OrderEntity>()
            .like(OrderEntity::getTitle, "demo"));
}
```

`PageRequest` 和 `PageResult` 在 `com.lvpb.scorpio.framework.core.page`。排序字段只能是实体上真实存在的属性。

## 6. 这一步先不要做

- 不要手写 SQL 时期望框架自动加上删除条件。逻辑删除只改写 MyBatis-Plus 生成的语句。
- 不要为了「以后可能加密」先加加密注解。没有加密字段时，不必引入 `crypto`。
- 测试如果暂时不连库，把 `scorpio.mybatis.enabled` 设为 `false`。

字段说明和常见失败见 [mybatis](/modules/mybatis)。下一步：[接入登录](/start/first-auth)。
