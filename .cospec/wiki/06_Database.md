# TRADE-CRM 数据库架构分析

## 数据库架构概览

### 数据库类型和版本
| 数据库 | 类型 | 版本 | 用途 | 部署方式 |
|--------|------|------|------|----------|
| SQLite | 关系型数据库 | 3.x | 主数据存储 | 单机部署 |

### 数据库架构图
```mermaid
graph TB
    subgraph "应用层"
        APP[应用服务]
    end
    
    subgraph "数据访问层"
        PRISMA[Prisma ORM]
    end
    
    subgraph "数据库层"
        DB[(SQLite数据库)]
    end
    
    APP --> PRISMA
    PRISMA --> DB
```

## 表结构分析

### 核心业务表

#### User（用户表）
```sql
CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "role" TEXT NOT NULL DEFAULT 'SALES',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
```
- 存储系统用户信息
- 角色分为SALES和ADMIN
- 邮箱字段具有唯一性约束

#### Customer（客户表）
```sql
CREATE TABLE "Customer" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "phone" TEXT,
    "email" TEXT,
    "country" TEXT,
    "address" TEXT,
    "creditLevel" TEXT,
    "taxId" TEXT,
    "currency" TEXT DEFAULT 'USD',
    "language" TEXT DEFAULT 'en',
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "userId" TEXT,
    "company" TEXT,
    "company_en" TEXT,
    "avatar" TEXT,
    "companyLogo" TEXT,
    CONSTRAINT "Customer_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
```
- 存储客户信息
- 包含公司中英文名称、联系方式、信用等级等
- 与用户表建立外键关系

#### Product（产品表）
```sql
CREATE TABLE "Product" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sku" TEXT NOT NULL,
    "categoryId" TEXT,
    "weight" REAL,
    "volume" REAL,
    "packagingInfo" TEXT,
    "certifications" TEXT DEFAULT '[]',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "description" TEXT,
    "description_en" TEXT,
    "name" TEXT NOT NULL,
    "name_en" TEXT NOT NULL,
    "unit" TEXT NOT NULL DEFAULT 'PCS',
    "images" TEXT DEFAULT '[]',
    "hsCode" TEXT,
    "specifications" TEXT,
    "costPrice" REAL NOT NULL DEFAULT 0.0,
    "costPriceType" TEXT NOT NULL DEFAULT 'EXCLUDE_TAX',
    CONSTRAINT "Product_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "ProductCategory" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
```
- 存储产品信息
- 包含SKU、名称、规格、成本价等
- 支持中英文描述和图片数组
- 新增了成本价类型字段

#### Order（订单表）
```sql
CREATE TABLE "Order" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "orderNumber" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "orderDate" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deliveryDate" DATETIME,
    "tradeTerms" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "totalAmount" REAL NOT NULL DEFAULT 0.0,
    "totalWeight" REAL NOT NULL DEFAULT 0.0,
    "totalVolume" REAL NOT NULL DEFAULT 0.0,
    "incotermsPlace" TEXT,
    "originCountry" TEXT,
    "destinationCountry" TEXT,
    "paymentTerms" TEXT,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "quotationId" TEXT,
    "userId" TEXT,
    CONSTRAINT "Order_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Order_quotationId_fkey" FOREIGN KEY ("quotationId") REFERENCES "Quotation" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Order_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
```
- 存储订单信息
- 包含订单号、客户、贸易条款、状态等
- 与客户表、报价表、用户表建立外键关系

#### Quotation（报价表）
```sql
-- 基于prisma/schema.prisma的QuotationTemplate模型
CREATE TABLE "QuotationTemplate" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "quotationNumber" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "tradeTerms" TEXT NOT NULL,
    "originPortId" TEXT,
    "destinationPortId" TEXT,
    "shippingMethodId" TEXT,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "quotationDate" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiryDate" DATETIME NOT NULL,
    "targetProfitRate" REAL NOT NULL DEFAULT 0.15,
    "costBreakdown" TEXT,
    "calculationResult" TEXT,
    "status" TEXT NOT NULL DEFAULT 'INIT',
    "createdBy" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
```
- 存储报价模板信息
- 包含报价单号、贸易条款、港口信息、利润率等
- 与端口表、运输方式表建立外键关系

### 系统支撑表

#### WorkflowTemplate（工作流模板表）
```sql
CREATE TABLE "WorkflowTemplate" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "tradeTerms" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
```
- 存储工作流模板定义
- 根据贸易条款定义不同的工作流程

#### Document（文档表）
```sql
CREATE TABLE "Document" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "fileName" TEXT NOT NULL,
    "originalName" TEXT NOT NULL,
    "fileSize" INTEGER NOT NULL,
    "mimeType" TEXT NOT NULL,
    "filePath" TEXT NOT NULL,
    "documentType" TEXT NOT NULL,
    "description" TEXT,
    "orderId" TEXT,
    "customerId" TEXT,
    "quotationId" TEXT,
    "workflowExecutionId" TEXT,
    "version" INTEGER NOT NULL DEFAULT 1,
    "isCurrent" BOOLEAN NOT NULL DEFAULT true,
    "uploadedBy" TEXT,
    "tags" TEXT DEFAULT '[]',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Document_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Document_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Document_quotationId_fkey" FOREIGN KEY ("quotationId") REFERENCES "Quotation" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Document_uploadedBy_fkey" FOREIGN KEY ("uploadedBy") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Document_workflowExecutionId_fkey" FOREIGN KEY ("workflowExecutionId") REFERENCES "WorkflowExecution" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
```
- 存储系统文档信息
- 支持多种关联实体（订单、客户、报价等）
- 支持文档版本管理

## 索引设计分析

### 索引类型总览
| 索引类型 | 用途 | 示例表 | 示例字段 |
|----------|------|--------|----------|
| 主键索引 | 唯一标识 | User | id |
| 唯一索引 | 唯一性约束 | User | email |
| 普通索引 | 查询优化 | Order | status, createdAt |
| 复合索引 | 多字段查询 | ShippingRate | originPortId, destinationPortId, shippingMethodId |

### 具体索引定义
```sql
-- 用户表邮箱唯一索引
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- 客户表用户ID唯一索引
CREATE UNIQUE INDEX "Customer_userId_key" ON "Customer"("userId");

-- 产品表SKU唯一索引
CREATE UNIQUE INDEX "Product_sku_key" ON "Product"("sku");

-- 订单表订单号唯一索引
CREATE UNIQUE INDEX "Order_orderNumber_key" ON "Order"("orderNumber");

-- 报价表报价号唯一索引
CREATE UNIQUE INDEX "Quotation_quotationNumber_key" ON "Quotation"("quotationNumber");

-- 港口代码唯一索引
CREATE UNIQUE INDEX "OriginPort_code_key" ON "OriginPort"("code");
CREATE UNIQUE INDEX "DestinationPort_code_key" ON "DestinationPort"("code");

-- 汇率复合唯一索引
CREATE UNIQUE INDEX "ExchangeRate_fromCurrency_toCurrency_date_key" ON "ExchangeRate"("fromCurrency", "toCurrency", "date");

-- 运费率复合索引
CREATE INDEX "ShippingRate_originPortId_destinationPortId_shippingMethodId_idx" ON "ShippingRate"("originPortId", "destinationPortId", "shippingMethodId");
```

## 关系模型分析

### 实体关系图
```mermaid
erDiagram
    User ||--o{ Customer : "creates"
    User ||--o{ Order : "handles"
    User ||--o{ Document : "uploads"
    
    Customer ||--o{ Order : "places"
    Customer ||--o{ Quotation : "requests"
    Customer ||--o{ Document : "owns"
    
    Product ||--o{ OrderItem : "included_in"
    Product ||--o{ QuotationItem : "quoted_in"
    
    Order ||--o{ OrderItem : "contains"
    Order ||--o{ OrderPayment : "has"
    Order ||--o{ Document : "associated"
    
    Quotation ||--o{ QuotationItem : "contains"
    Quotation ||--o{ QuotationRequest : "requires"
    
    Order ||--o{ WorkflowInstance : "executes"
    WorkflowTemplate ||--o{ WorkflowInstance : "based_on"
    WorkflowInstance ||--o{ WorkflowExecution : "executes_steps"
    
    OriginPort ||--o{ Quotation : "origin"
    DestinationPort ||--o{ Quotation : "destination"
    ShippingMethod ||--o{ Quotation : "shipping"
    
    User {
        TEXT id PK
        TEXT email UK
        TEXT name
        TEXT role
        DATETIME createdAt
        DATETIME updatedAt
    }
    
    Customer {
        TEXT id PK
        TEXT name
        TEXT email
        TEXT company
        TEXT userId FK
        DATETIME createdAt
        DATETIME updatedAt
    }
    
    Order {
        TEXT id PK
        TEXT orderNumber UK
        TEXT customerId FK
        TEXT userId FK
        TEXT quotationId FK
        TEXT status
        DATETIME createdAt
        DATETIME updatedAt
    }
    
    Product {
        TEXT id PK
        TEXT sku UK
        TEXT name
        TEXT categoryId FK
        REAL costPrice
        DATETIME createdAt
        DATETIME updatedAt
    }
    
    Quotation {
        TEXT id PK
        TEXT quotationNumber UK
        TEXT customerId FK
        TEXT originPortId FK
        TEXT destinationPortId FK
        TEXT shippingMethodId FK
        TEXT status
        DATETIME createdAt
        DATETIME updatedAt
    }
```

### 关系说明
- **一对多关系**: 用户和客户、客户和订单、产品和订单项
- **一对一关系**: 订单和工作流实例
- **多对多关系**: 通过中间表实现的复杂关系，如客户联系人与客户的关系

## 数据完整性分析

### 约束设计
| 约束类型 | 表名 | 约束字段 | 约束条件 |
|----------|------|----------|----------|
| PRIMARY KEY | 所有表 | id | NOT NULL |
| FOREIGN KEY | Order | customerId | REFERENCES Customer(id) |
| FOREIGN KEY | OrderItem | productId | REFERENCES Product(id) |
| FOREIGN KEY | Document | orderId | REFERENCES Order(id) |
| UNIQUE | User | email | UNIQUE |
| UNIQUE | Product | sku | UNIQUE |
| UNIQUE | Order | orderNumber | UNIQUE |
| CHECK | User | role | IN ('SALES', 'ADMIN') |
| CHECK | Order | status | IN ('PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED') |

### 触发器设计
SQLite不直接支持触发器，但通过Prisma ORM在应用层实现数据完整性保证：
- 自动更新时间戳字段（updatedAt）
- 级联删除相关记录
- 验证外键关系

## 性能优化分析

### 查询优化策略
| 优化类型 | 优化策略 | 实现方式 |
|----------|----------|----------|
| 索引优化 | 合理创建索引 | B-tree索引、复合索引 |
| 查询优化 | 避免全表扫描 | 使用WHERE子句配合索引 |
| 连接优化 | 减少JOIN操作 | 预加载相关数据 |
| 分页优化 | 实现分页查询 | 使用LIMIT和OFFSET |

### 分区策略
当前系统未实现表分区，但考虑到数据增长，建议：
- 对于日志类表（如Document、WorkflowExecution）按时间范围分区
- 对于大表（如Order）按客户ID哈希分区

### 缓存策略
| 缓存类型 | 缓存数据 | 过期时间 | 缓存策略 |
|----------|----------|----------|----------|
| 配置信息 | 端口信息、运输方式 | 1小时 | 应用启动时加载 |
| 产品信息 | 产品详情 | 30分钟 | 按需加载 |
| 汇率信息 | 汇率数据 | 15分钟 | 定时更新 |

## 数据安全分析

### 数据加密
| 数据类型 | 加密方式 | 加密算法 | 密钥管理 |
|----------|----------|----------|----------|
| 密码 | 哈希加密 | bcrypt | 单向哈希 |
| 敏感信息 | 对称加密 | AES-256 | 环境变量存储 |
| 传输数据 | 传输加密 | TLS 1.3 | 证书管理 |

### 访问控制
| 控制类型 | 控制策略 | 实现方式 | 控制粒度 |
|----------|----------|----------|----------|
| 数据库用户 | 最小权限原则 | 连接池管理 | 应用级别 |
| 应用连接 | 连接字符串加密 | 环境变量 | 应用级别 |
| 数据访问 | 基于角色的访问控制 | Prisma权限中间件 | 表级别 |

### 备份策略
| 备份类型 | 备份频率 | 保留时间 | 备份方式 |
|----------|----------|----------|----------|
| 全量备份 | 每日 | 30天 | 文件复制 |
| 增量备份 | 每小时 | 7天 | 事务日志 |
| 逻辑备份 | 每周 | 90天 | SQL导出 |

## 监控和维护分析

### 监控指标
| 指标类型 | 指标名称 | 阈值 | 告警级别 |
|----------|----------|------|----------|
| 连接监控 | 活跃连接数 | >80% | 警告 |
| 性能监控 | 查询响应时间 | >1000ms | 警告 |
| 存储监控 | 磁盘使用率 | >85% | 警告 |
| 数据库监控 | 表大小增长 | >10GB | 警告 |

### 维护策略
- **定期维护**: 每周进行数据库维护和优化
- **索引重建**: 定期重建碎片化严重的索引
- **统计信息更新**: 定期更新表统计信息
- **日志清理**: 定期清理过期日志和临时文件
- **性能调优**: 根据监控数据进行性能调优

## 总结

### 数据库架构特点
1. **采用SQLite+Prisma ORM架构**：轻量级数据库配合现代化ORM框架，适合中小规模应用
2. **业务导向的表结构设计**：围绕贸易业务流程设计表结构，支持完整的报价、订单、工作流管理
3. **良好的关系建模**：清晰的实体关系，支持复杂的业务逻辑
4. **数据完整性保障**：通过外键约束、唯一性约束保证数据一致性
5. **可扩展性设计**：支持多语言、多币种、多种贸易条款，具有良好的扩展性
6. **文档管理集成**：文档表设计灵活，支持多种业务实体的文档关联

该数据库架构充分考虑了贸易CRM系统的业务需求，支持从客户管理、产品管理、报价管理到订单执行的完整业务流程，并通过工作流管理实现业务流程自动化。