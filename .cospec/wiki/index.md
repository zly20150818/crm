# financial-crm 项目技术文档索引

## 📚 文档导航

本索引为AI提供financial-crm项目的完整技术文档导航，支持快速信息定位和上下文理解。

### 📋 项目概述

**项目定位**: 为贸易企业提供客户关系管理、订单管理、产品管理、汇率转换、工作流管理等功能，提升贸易业务效率
**技术栈**: Next.js 15 + React + Tailwind CSS + SQLite + Prisma ORM + TypeScript
**架构特点**: 采用分层架构，包含表现层、业务逻辑层、数据访问层

### 🏗️ 组织结构

├── app/                 # Next.js App Router页面
├── components/          # React UI组件
├── services/            # 业务逻辑服务层
├── lib/                 # 工具库和核心模块
├── prisma/              # Prisma数据库模式和种子数据
├── public/              # 静态资源
├── __tests__/           # 测试文件
├── .cospec/             # 项目技术文档
├── docs/                # 设计文档
└── hooks/               # React自定义Hooks

### 🎯 核心文档概览

| 文档名称 | 文件路径 | 主要内容 | 适用场景 |
|---------|---------|---------|---------|
| **项目概览** | [`01_Overview.md`](.cospec\wiki\01_Overview.md) | 项目定位、技术栈、架构设计 | 项目理解、技术选型、功能开发 |
| **整体架构** | [`02_Architecture.md`](.cospec\wiki\02_Architecture.md) | 系统架构、服务设计、部署架构 | 架构设计、模块开发、系统集成 |
| **服务依赖** | [`03_Service_Dependencies.md`](.cospec\wiki\03_Service_Dependencies.md) | 服务间依赖、数据依赖、配置依赖 | 依赖管理、性能优化、故障排查 |
| **数据流分析** | [`04_Data_Flow_Integration.md`](.cospec\wiki\04_Data_Flow_Integration.md) | 数据流转、集成模式、一致性保证 | 数据处理、集成开发、性能调优 |
| **服务模块** | [`05_Service.md`](.cospec\wiki\05_Service.md) | 服务架构、核心服务、通信分析 | 服务开发、代码重构、功能扩展 |
| **数据库分析** | [`06_Database.md`](.cospec\wiki\06_Database.md) | 表结构、索引设计、关系模型 | 数据库设计、查询优化、数据迁移 |
| **API接口** | [`07_API.md`](.cospec\wiki\07_API.md) | API架构、接口定义、错误处理 | API开发、接口测试、集成开发 |
| **部署分析** | [`08_Deploy.md`](.cospec\wiki\08_Deploy.md) | 部署架构、容器化、CI/CD | 部署配置、运维管理、扩容缩容 |