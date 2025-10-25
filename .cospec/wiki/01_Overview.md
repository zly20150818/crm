# financial-crm 技术概览

## 项目概述

### 项目定位
- **项目名称**: financial-crm
- **项目类型**: 贸易管理CRM系统
- **核心价值**: 为贸易企业提供客户关系管理、订单管理、产品管理、汇率转换、工作流管理等功能，提升贸易业务效率
- **目标用户**: 贸易公司、出口商、进口商及相关业务人员

## 技术栈分析

### 前端技术栈
| 技术类型 | 技术选型 | 版本 | 用途 |
|---------|---------|------|------|
| 前端框架 | Next.js | 15 | React应用框架 |
| UI组件库 | React | 19 | 用户界面组件 |
| 样式框架 | Tailwind CSS | latest | CSS样式工具 |
| UI组件库 | Radix UI | latest | 无障碍UI组件 |
| 图表库 | Recharts | latest | 数据可视化 |
| 流程图 | ReactFlow | 11.4 | 工作流可视化 |
| 图标库 | Lucide React | 0.454.0 | 图标组件 |
| 表单处理 | React Hook Form | 7.54.1 | 表单管理 |
| 数据验证 | Zod | 3.25.76 | 数据验证 |
| 状态管理 | React Context | built-in | 全局状态管理 |

### 后端技术栈
| 技术类型 | 技术选型 | 版本 | 用途 |
|---------|---------|------|------|
| 编程语言 | TypeScript | 5+ | 主要开发语言 |
| Web框架 | Next.js App Router | 15 | 服务端渲染和API路由 |
| ORM框架 | Prisma | 6.17.1 | 数据库ORM |
| 数据库 | SQLite | latest | 主数据存储 |
| 数据库驱动 | Better SQLite3 | 12.4.1 | SQLite数据库驱动 |
| AI框架 | Vercel AI SDK | latest | AI助手集成 |

### 基础设施技术
| 技术领域 | 技术选型 | 作用 |
|---------|---------|------|
| 数据库 | SQLite | 本地数据存储 |
| ORM | Prisma | 数据库访问层 |
| 依赖管理 | npm | 包管理 |
| 测试框架 | Jest | 单元测试 |
| 代码质量 | TypeScript | 类型检查 |

## 架构设计

### 系统架构图
```mermaid
graph TB
    subgraph "前端层"
        A[Next.js App Router] --> B[React Components]
        B --> C[Tailwind CSS]
        B --> D[Radix UI]
    end
    
    subgraph "服务层"
        E[Next.js API Routes] --> F[Prisma ORM]
        E --> G[ExchangeRateService]
        E --> H[DocumentStorageService]
        E --> I[AIAssistantService]
    end
    
    subgraph "数据层"
        F --> J[(SQLite)]
        G --> J
        H --> K[(文件系统)]
    end
    
    subgraph "外部服务"
        L[汇率API] --> G
        M[AI服务] --> I
    end
```

### 分层架构
- **前端层**: Next.js + React组件 + Tailwind CSS + Radix UI，提供现代化UI界面
- **服务层**: Next.js API路由 + 业务服务层 + Prisma ORM，处理业务逻辑
- **数据层**: SQLite数据库 + 文件系统，存储数据和文档
- **外部集成**: 汇率API + AI服务，扩展系统功能

## 开发规范

### 代码规范
- **命名约定**: 驼峰命名法，组件名采用PascalCase，变量函数采用camelCase
- **代码风格**: 使用Tailwind CSS进行样式设计，遵循Next.js App Router结构
- **错误处理**: 使用try-catch处理异步操作，统一错误响应格式
- **日志规范**: 使用console.error记录错误信息，开发阶段使用console.log

### 工程实践
- **测试策略**: 使用Jest进行单元测试，测试覆盖率目标>80%
- **代码审查**: 提交前进行代码自检，遵循TypeScript类型规范
- **版本管理**: 使用Git进行版本控制，遵循标准分支管理策略
- **文档维护**: 在AGENTS.md中维护开发指南和命令说明

## 业务功能

### 核心模块
1. **客户管理**: 客户信息维护、客户关系管理
2. **产品管理**: 产品信息管理、Excel导入导出功能
3. **订单管理**: 订单创建、编辑、跟踪
4. **贸易配置**: 付款条件、运输方式、交货条件等贸易相关配置
5. **工作流管理**: 工作流模板设计、工作流实例执行
6. **汇率管理**: 汇率获取、货币转换、汇率历史记录
7. **文档管理**: 文档上传、存储、管理
8. **报告分析**: 业务数据可视化、KPI仪表板

### 数据模型关系
- User(用户) ↔ Customer(客户) 1:1
- Customer(客户) ↔ Order(订单) 1:N
- Product(产品) ↔ OrderItem(订单项) 1:N
- Order(订单) ↔ OrderItem(订单项) 1:N
- Order(订单) ↔ OrderPayment(付款记录) 1:N
- Customer(客户) ↔ Document(文档) 1:N
- Order(订单) ↔ Document(文档) 1:N
- WorkflowTemplate(工作流模板) ↔ WorkflowTemplateStep(工作流步骤) 1:N
- WorkflowInstance(工作流实例) ↔ WorkflowExecution(工作流执行) 1:N
- Task(任务) ↔ WorkflowInstance(工作流实例) N:1

## 快速开始

### 环境准备
- **开发环境**: Node.js 18+, npm/pnpm/yarn, SQLite
- **依赖服务**: 无特殊依赖服务，SQLite作为内置数据库
- **开发工具**: VSCode、TypeScript插件、Tailwind CSS插件

### 构建运行
```bash
# 克隆项目
git clone {repository_url}
cd financial-crm

# 安装依赖
npm install

# 初始化数据库
npm run db:init

# 启动开发服务器
npm run dev

# 访问应用
# 默认地址: http://localhost:3000
```

### 开发模式
启用开发模式可自动登录默认用户，无需手动输入凭证:
1. 在 `.env` 文件中设置 `NEXT_PUBLIC_DEV_MODE="true"`
2. 启动开发服务器后将自动使用开发用户登录

### 常用命令
- 启动开发服务器: `npm run dev`
- 构建生产版本: `npm run build`
- 启动生产服务器: `npm run start`
- 运行代码检查: `npm run lint`
- 运行测试: `npm run test`
- 重置数据库: `npm run db:reset`
- 导入Excel数据: `npm run import-excel-data`
- 运行数据库迁移: `npx prisma migrate dev --name [迁移名称]`