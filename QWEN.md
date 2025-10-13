# FinCRM - 外贸工作流管理系统项目文档

## 📋 项目概述

**项目名称**: 外贸工作流管理系统 (Export Trade Workflow Management System)  
**技术架构**: Next.js 15 + Node.js + PostgreSQL + Prisma ORM  
**交互方式**: AI对话式助手 + 现代化UI组件  
**开发语言**: 全栈 TypeScript  
**核心特点**: 现代化全栈架构，结合AI对话和智能化业务流程

这是一个专业级的外贸工作流管理系统，基于Next.js 15构建，具有完整的订单管理、报价计算、工作流引擎和AI对话功能。

## 🏗️ 技术架构

### 技术栈总览

```yaml
前端技术栈:
  框架: Next.js 15 (App Router)
  UI库: Radix UI + Tailwind CSS + Lucide React
  状态管理: React Hooks + Context API
  类型检查: TypeScript 5.x

后端技术栈:
  运行时: Node.js 20+ LTS
  API: Next.js API Routes
  数据库: PostgreSQL 15+
  ORM: Prisma 6.x
  认证: 自定义认证系统

AI & 工具:
  AI服务: OpenAI GPT API
  实时通信: Server-Sent Events
  开发工具: npm + ESLint + Prettier
  测试: Jest + React Testing Library
```

### 系统架构图

```
┌─────────────────────────────────────────────────────────┐
│                     前端层 (Next.js App Router)         │
├─────────────────────────────────────────────────────────┤
│  Dashboard │ Orders │ Quotations │ Workflow │ AI Assistant │ ...
├─────────────────────────────────────────────────────────┤
│                    API层 (Next.js API Routes)           │
├─────────────────────────────────────────────────────────┤
│  /api/orders │ /api/quotations │ /api/workflows │ /api/ai-assistant
├─────────────────────────────────────────────────────────┤
│                   业务逻辑层 (Services)                 │
├─────────────────────────────────────────────────────────┤
│  QuotationCalculationService │ WorkflowEngine │ DocumentService
├─────────────────────────────────────────────────────────┤
│                    数据层 (PostgreSQL)                  │
└─────────────────────────────────────────────────────────┘
```

## 🚀 项目结构

```
FinCRM/
├── app/                    # Next.js 15 App Router
│   ├── api/                # API Routes
│   │   ├── ai-assistant/   # AI对话API
│   │   ├── documents/      # 文档管理API
│   │   ├── orders/         # 订单管理API
│   │   └── quotations/     # 报价管理API
│   ├── dashboard/          # 仪表板页面
│   ├── orders/             # 订单管理页面
│   ├── quotations/         # 报价管理页面
│   ├── workflow/           # 工作流页面
│   ├── ai-assistant/       # AI助手页面
│   ├── login/              # 登录页面
│   ├── register/           # 注册页面
│   ├── layout.tsx          # 主布局
│   ├── page.tsx            # 主页
│   └── globals.css         # 全局样式
├── components/             # Reusable React components
├── services/               # Business logic services
│   └── trade/              # Trade-specific services
├── lib/                    # Utility functions
├── types/                  # TypeScript type definitions
├── prisma/                 # Prisma schema and migrations
├── public/                 # Static assets
├── package.json            # Project dependencies
├── next.config.mjs         # Next.js configuration
├── tsconfig.json           # TypeScript configuration
└── tailwind.config.ts      # Tailwind CSS configuration
```

## 📊 核心功能模块

### 1. AI对话式交互系统

- **意图识别**: 智能识别用户在外贸流程中的具体需求
- **实体提取**: 从用户对话中提取关键业务实体
- **业务逻辑处理**: 将AI识别结果转化为实际业务操作
- **响应生成**: 提供准确、有用的业务响应

### 2. 智能报价计算系统

- **成本分解**: 自动计算产品成本、国内运费、国际运费、保险费、关税等
- **多贸易条款支持**: 支持FOB、CIF、EXW、DDP四种主要贸易条件的报价计算
- **客户信用等级**: 根据客户信用等级调整手续费
- **优化建议**: 提供成本优化建议

### 3. 工作流引擎

- **模板化流程**: 支持FOB、CIF、EXW、DDP四种贸易条件的标准工作流
- **可视化流程图**: 基于React Flow的工作流可视化
- **任务自动化**: 自动生成相关任务并分配给负责人
- **状态跟踪**: 实时跟踪工作流执行状态

### 4. 数据库模型

主要数据模型包括：
- 用户管理 (User)
- 客户管理 (Customer)
- 产品管理 (Product)
- 订单管理 (Order)
- 报价管理 (Quotation)
- 工作流管理 (WorkflowTemplate, WorkflowInstance)
- 文档管理 (Document)
- AI对话 (AIConversation, AIMessage)

## 🛠️ 开发命令

### 安装依赖

```bash
npm install
# 或
yarn install
```

### 运行开发服务器

```bash
npm run dev
# 或
yarn dev
```

### 构建项目

```bash
npm run build
# 或
yarn build
```

### 运行生产服务器

```bash
npm run start
# 或
yarn start
```

### 数据库迁移

```bash
npx prisma db push
# 或创建迁移
npx prisma migrate dev
```

### 生成Prisma客户端

```bash
npx prisma generate
```

## 🔐 环境变量

项目需要以下环境变量（在 `.env.local` 文件中配置）：

```
DATABASE_URL=your_postgresql_database_url
OPENAI_API_KEY=your_openai_api_key
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_nextauth_secret
```

## 📁 关键实现细节

### 报价计算服务
位于 `services/trade/QuotationCalculationService.ts`，实现了复杂的外贸报价计算逻辑，包括：
- 国内运费计算（基于重量、体积、距离）
- 出口关税计算（基于产品类型和目的地）
- 国际运费计算（基于贸易条款）
- 进口关税计算（仅DDP）
- 保险费计算
- 手续费计算（基于客户信用等级）

### AI助手服务
API端点位于 `app/api/ai-assistant/route.ts`，处理用户消息并调用AI服务进行意图识别和响应生成。

### 数据库设计
使用Prisma ORM，数据库模式定义在 `prisma/schema.prisma` 中，包括完整的外贸业务实体关系。

## 💡 开发约定

- **TypeScript**: 所有代码都使用TypeScript编写，确保类型安全
- **ESLint + Prettier**: 代码格式化和质量检查
- **组件结构**: 使用Radix UI组件库和Tailwind CSS进行样式设计
- **API设计**: 使用Next.js App Router和API Routes
- **状态管理**: 使用React Context API和Hooks
- **国际化**: 支持中英文界面

## 🧪 测试策略

虽然当前项目可能缺少完整的测试套件，但建议采用以下测试策略：
- 使用Jest和React Testing Library进行单元和集成测试
- 为业务逻辑服务编写测试用例
- 为API路由编写端到端测试

## 🚀 部署

该应用针对Vercel部署进行了优化，但也可以部署在任何支持Next.js应用的平台上。部署前需要确保环境变量已正确配置。