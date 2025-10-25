# AGENTS.md

This file provides guidance to Qoder (qoder.com) when working with code in this repository.

## 常用命令

### 开发环境
- 启动开发服务器: `npm run dev`
- 构建生产版本: `npm run build`
- 启动生产服务器: `npm run start`

### 代码质量
- 运行代码检查: `npm run lint`
- 运行测试: `npm run test`
- 运行测试监听模式: `npm run test:watch`
- 运行单个测试文件: `npx jest [文件路径]`

### 数据库操作
- 重置数据库: `npm run db:reset`
- 初始化数据库: `npm run db:init`
- 检查数据库状态: `npm run db:check`
- 运行数据库迁移: `npx prisma migrate dev --name [迁移名称]`

### 数据导入/导出
- 导入Excel数据: `npm run import-excel-data`
- 验证导入数据: `npm run verify-import`
- 更新产品单位: `npm run update-product-units`
- 备份产品单位: `npm run backup-product-units`
- 迁移产品单位: `npm run migrate-product-units`

## 代码架构

### 技术栈
- 前端框架: Next.js 15
- UI组件库: React + Tailwind CSS + Radix UI
- 数据库: SQLite + Prisma ORM
- 类型检查: TypeScript
- 测试框架: Jest
- 包管理: npm/pnpm/yarn

### 项目结构
```
├── app/                 # Next.js App Router页面
├── components/          # React UI组件
├── services/            # 业务逻辑服务层
├── lib/                 # 工具库和核心模块
├── prisma/              # Prisma数据库模式和种子数据
├── public/              # 静态资源
├── styles/              # 全局样式
├── types/               # TypeScript类型定义
├── scripts/             # Node.js脚本
├── __tests__/           # 测试文件
```

### 核心模块

#### 订单管理 (Order)
- 页面: `app/orders/`
- API路由: `app/api/orders/`

#### 产品管理 (Product)
- 页面: `app/products/`
- API路由: `app/api/products/`
- 支持Excel导入导出

#### 客户管理 (Customer)
- 页面: `app/customers/`
- API路由: `app/api/customers/`

#### 贸易配置
- 付款条件: `app/settings/payment-terms/`
- 运输方式: `app/settings/shipping-methods/`
- 交货条件: `app/settings/delivery-terms/`
- 港口信息: `app/settings/origin-ports/` 和 `app/settings/destination-ports/`
- 银行信息: `app/settings/bank-info/`
- 出口商信息: `app/settings/exporter-info/`

#### 工作流管理
- 模板管理: `app/workflow/templates/`
- 工作流实例: `app/workflow/`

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

### 开发模式
启用开发模式可自动登录默认用户，无需手动输入凭证:
1. 在 `.env` 文件中设置 `NEXT_PUBLIC_DEV_MODE="true"`
2. 启动开发服务器后将自动使用开发用户登录

### 核心服务
- `ExchangeRateService`: 汇率转换服务
- `DocumentStorageService`: 文档存储服务

### 数据处理工具
- `serializeArray`/`deserializeArray`: SQLite数组字段序列化工具
- `normalizeProductArrayFields`: 产品数组字段标准化工具