---
layout: home
title: Scorpio Framework
titleTemplate: 机制文档

hero:
  name: Scorpio Framework
  text: 按需接线的 L1 机制框架
  tagline: Spring Boot 之上的机制与 SPI。引入坐标即开箱，不引则零存在感。文档对齐 1.0.0、Boot 4.2.1、Java 21。
  actions:
    - theme: brand
      text: 15 分钟第一条链路
      link: /start/fifteen-minutes
    - theme: alt
      text: 环境与 BOM
      link: /start/install
    - theme: alt
      text: 模块地图
      link: /guide/map

features:
  - title: 机制，不是业务
    details: 零业务表。用户、组织、菜单留给使用方。L1 只提供可插拔能力，可服务任意项目。
  - title: SPI 缺席策略明确
    details: S-Fail 必须实现，S-Default 有可用缺省，S-Degrade 缺席可运行并降级。
  - title: 按需开箱
    details: 每个模块一个 Maven 坐标。不引入的模块在运行时零存在感。
---
