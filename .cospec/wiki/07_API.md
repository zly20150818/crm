# 贸易CRM系统 API接口分析

## API架构概览
### API架构模式
```mermaid
graph TB
    subgraph "Next.js应用层"
        A[Next.js应用]
        B[API路由层]
        C[认证中间件]
    end
    
    subgraph "业务逻辑层"
        D[业务逻辑服务]
        E[数据访问层]
        F[Prisma ORM]
    end
    
    subgraph "数据存储层"
        G[SQLite数据库]
        H[文件存储]
    end
    
    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    D --> H
```

### API架构特点
- **RESTful架构**: 遵循REST设计原则，使用标准HTTP方法
- **Next.js App Router**: 使用Next.js 15的App Router模式实现API路由
- **分层架构**: 清晰的前端、API、业务逻辑、数据访问层结构
- **统一响应**: 统一的响应格式和错误处理
- **Mock数据与真实数据混合**: 部分API使用Mock数据，部分连接真实数据库

## API接口分类

### 按功能分类
| 分类 | 接口数量 | 主要功能 | 访问频率 | 安全级别 |
|------|----------|----------|----------|----------|
| 客户管理 | 2个 | 客户CRUD操作 | 高 | 中 |
| 产品管理 | 2个 | 产品CRUD操作 | 高 | 中 |
| 订单管理 | 2个 | 订单CRUD操作 | 高 | 中 |
| 汇率管理 | 5个 | 汇率查询与转换 | 中 | 低 |
| 贸易配置 | 7个 | 付款条件、运输方式等配置 | 中 | 低 |
| 文档管理 | 2个 | 文档上传与管理 | 中 | 中 |
| AI助手 | 1个 | AI功能接口 | 低 | 中 |

### 按HTTP方法分类
| HTTP方法 | 接口数量 | 主要用途 | 幂等性 | 安全性 |
|----------|----------|----------|--------|--------|
| GET | 15个 | 数据查询 | 是 | 安全 |
| POST | 10个 | 数据创建 | 否 | 不安全 |
| PUT | 3个 | 数据更新 | 是 | 不安全 |
| DELETE | 1个 | 数据删除 | 是 | 不安全 |

## 核心API接口详细分析

### 客户管理API
#### 获取客户列表
- **URL**: `GET /api/customers`
- **描述**: 获取客户列表，支持分页、搜索和筛选
- **认证**: 无（在实际实现中可能需要认证）
- **权限**: 无

**请求参数**:
```ts
// 查询参数
search?: string    // 搜索关键词
page?: number      // 页码，默认为1
limit?: number     // 每页数量，默认为10
```

**响应示例**:
```json
{
  "customers": [
    {
      "id": "string",
      "name": "string",
      "company_en": "string",
      "company": "string",
      "phone": "string",
      "email": "string",
      "country": "string",
      "address": "string",
      "creditLevel": "string",
      "taxId": "string",
      "currency": "string",
      "language": "string",
      "notes": "string",
      "orderCount": 0,
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  }
}
```

**错误码**:
- 400: 请求参数错误
- 500: 获取客户列表失败

#### 创建客户
- **URL**: `POST /api/customers`
- **描述**: 创建新客户
- **认证**: 无
- **权限**: 无

**请求参数**:
```json
{
  "name": "string",
  "company_en": "string",
  "company": "string",
  "phone": "string",
  "email": "string",
  "country": "string",
  "address": "string",
  "creditLevel": "string",
  "taxId": "string",
  "currency": "string",
  "language": "string",
  "notes": "string"
}
```

**响应示例**:
```json
{
  "id": "string",
  "name": "string",
  "company_en": "string",
  "company": "string",
  "phone": "string",
  "email": "string",
  "country": "string",
  "address": "string",
  "creditLevel": "string",
  "taxId": "string",
  "currency": "USD",
  "language": "en",
  "notes": "string",
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-01T00:00:00Z"
}
```

**错误码**:
- 400: 请求参数错误
- 500: 创建客户失败

#### 获取客户详情
- **URL**: `GET /api/customers/[id]`
- **描述**: 获取指定ID的客户详情
- **认证**: 无
- **权限**: 无

**请求参数**:
- `id`: 客户ID（路径参数）

**响应示例**:
```json
{
  "id": "string",
  "name": "string",
  "company_en": "string",
  "company": "string",
  "phone": "string",
  "email": "string",
  "country": "string",
  "address": "string",
  "creditLevel": "string",
  "taxId": "string",
  "currency": "string",
  "language": "string",
  "notes": "string",
  "avatar": "string",
  "companyLogo": "string",
  "orderCount": 0,
  "contacts": [
    {
      "id": "string",
      "firstName": "string",
      "lastName": "string",
      "email": "string",
      "phone": "string",
      "position": "string",
      "isPrimary": true,
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z"
    }
  ],
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-01T00:00:00Z"
}
```

**错误码**:
- 404: 客户不存在
- 500: 获取客户详情失败

### 产品管理API
#### 获取产品列表
- **URL**: `GET /api/products`
- **描述**: 获取产品列表，支持分页、搜索和按类别筛选
- **认证**: 无
- **权限**: 无

**请求参数**:
```ts
// 查询参数
category?: string // 产品类别
search?: string    // 搜索关键词
page?: number      // 页码，默认为1
limit?: number     // 每页数量，默认为10
```

**响应示例**:
```json
{
  "products": [
    {
      "id": "string",
      "name_en": "string",
      "name": "string",
      "description_en": "string",
      "description": "string",
      "costPrice": 0,
      "costPriceType": "EXCLUDE_TAX|INCLUDE_TAX",
      "minInvestment": 0,
      "riskLevel": "string",
      "status": "string",
      "clients": 0,
      "totalInvested": 0,
      "performance": 0,
      "certifications": ["string"],
      "unit": "string",
      "sku": "string",
      "category": "string",
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z",
      "weight": 0,
      "volume": 0,
      "hsCode": "string",
      "specifications": "string",
      "packagingInfo": "string"
    }
  ],
 "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  }
}
```

**错误码**:
- 500: 获取产品列表失败

#### 创建产品
- **URL**: `POST /api/products`
- **描述**: 创建新产品
- **认证**: 无
- **权限**: 无

**请求参数**:
```json
{
  "name_en": "string",
  "name": "string",
  "sku": "string",
  "description_en": "string",
  "description": "string",
  "unitPrice": 0,
  "costPrice": 0,
  "costPriceType": "EXCLUDE_TAX|INCLUDE_TAX",
  "unit": "string",
  "categoryId": "string",
  "isActive": true,
  "certifications": ["string"],
  "weight": 0,
  "volume": 0,
  "hsCode": "string",
  "specifications": "string",
  "packagingInfo": "string"
}
```

**响应示例**:
```json
{
  "id": "string",
  "name_en": "string",
  "name": "string",
  "description_en": "string",
  "description": "string",
  "costPrice": 0,
  "costPriceType": "EXCLUDE_TAX|INCLUDE_TAX",
  "minInvestment": 0,
  "riskLevel": "中",
  "status": "string",
  "clients": 0,
  "totalInvested": 0,
  "performance": 7.5,
  "certifications": ["string"],
  "unit": "string",
  "sku": "string",
  "category": "string",
  "weight": 0,
  "volume": 0,
  "hsCode": "string",
  "specifications": "string",
  "packagingInfo": "string",
  "createdAt": "2024-01T00:00:00Z",
 "updatedAt": "2024-01-01T00:00:00Z"
}
```

**错误码**:
- 400: 产品名称(中英文)和SKU为必填字段
- 400: SKU已存在，请使用不同的SKU
- 500: 创建产品失败

### 订单管理API
#### 获取订单列表
- **URL**: `GET /api/orders`
- **描述**: 获取订单列表，支持按状态和贸易条款筛选
- **认证**: 无（Mock实现）
- **权限**: 无

**请求参数**:
```ts
// 查询参数
status?: string      // 订单状态筛选
tradeTerms?: string  // 贸易条款筛选
```

**响应示例**:
```json
{
  "orders": [
    {
      "id": "string",
      "orderNumber": "string",
      "customerName": "string",
      "orderDate": "2024-01-01",
      "deliveryDate": "2024-01-01",
      "tradeTerms": "string",
      "status": "string",
      "currency": "string",
      "totalAmount": 0,
      "totalWeight": 0,
      "totalVolume": 0
    }
  ],
  "total": 0
}
```

#### 创建订单
- **URL**: `POST /api/orders`
- **描述**: 创建新订单
- **认证**: 无
- **权限**: 无

**请求参数**:
```json
{
  "customerName": "string",
  "orderDate": "2024-01-01",
  "deliveryDate": "2024-01-01",
  "tradeTerms": "string",
  "currency": "string",
  "totalAmount": 0,
  "totalWeight": 0,
  "totalVolume": 0,
  "items": [
    {
      "productId": "string",
      "productName": "string",
      "quantity": 0,
      "unitPrice": 0,
      "totalAmount": 0
    }
  ]
}
```

**响应示例**:
```json
{
  "id": "string",
  "orderNumber": "string",
  "customerName": "string",
  "orderDate": "2024-01-01",
  "deliveryDate": "2024-01-01",
  "tradeTerms": "string",
  "status": "PENDING",
  "currency": "string",
  "totalAmount": 0,
  "totalWeight": 0,
  "totalVolume": 0,
  "createdAt": "2024-01-01T00:00:00Z"
}
```

#### 获取订单详情
- **URL**: `GET /api/orders/[id]`
- **描述**: 获取指定ID的订单详情
- **认证**: 无
- **权限**: 无

**请求参数**:
- `id`: 订单ID（路径参数）

**响应示例**:
```json
{
  "id": "string",
  "orderNumber": "string",
  "customerName": "string",
  "customer": {
    "id": "string",
    "name": "string",
    "company": "string",
    "phone": "string",
    "email": "string",
    "country": "string",
    "address": "string",
    "creditLevel": "string"
  },
  "orderDate": "2024-01-01",
  "deliveryDate": "2024-01-01",
  "tradeTerms": "string",
  "status": "string",
  "currency": "string",
  "totalAmount": 0,
  "totalWeight": 0,
  "totalVolume": 0,
  "incotermsPlace": "string",
  "originCountry": "string",
  "destinationCountry": "string",
  "paymentTerms": "string",
  "notes": "string",
  "items": [
    {
      "id": "string",
      "productId": "string",
      "productName": "string",
      "sku": "string",
      "quantity": 0,
      "unitPrice": 0,
      "totalAmount": 0,
      "notes": "string"
    }
  ],
  "payments": [
    {
      "id": "string",
      "amount": 0,
      "currency": "string",
      "paymentDate": "2024-01-01",
      "paymentMethod": "string",
      "transactionRef": "string",
      "notes": "string"
    }
  ],
  "workflow": {
    "currentStep": "string",
    "status": "string",
    "startedAt": "2024-01-01",
    "steps": [
      {
        "id": "string",
        "name": "string",
        "status": "string",
        "completedAt": "2024-01-01",
        "responsibleUser": "string"
      }
    ]
 },
  "documents": [
    {
      "id": "string",
      "fileName": "string",
      "type": "string",
      "uploadedAt": "2024-01-01",
      "uploadedBy": "string"
    }
  ]
}
```

**错误码**:
- 404: 订单未找到

## 数据模型分析

### 请求模型
```ts
// 客户创建请求模型
interface CreateCustomerRequest {
  name: string;
  company_en?: string;
  company?: string;
  phone?: string;
  email?: string;
  country?: string;
  address?: string;
  creditLevel?: string;
  taxId?: string;
  currency?: string;
  language?: string;
  notes?: string;
}

// 产品创建请求模型
interface CreateProductRequest {
  name_en: string;
  name: string;
  sku: string;
  description_en?: string;
  description?: string;
  unitPrice?: number;
  costPrice?: number;
  costPriceType?: 'EXCLUDE_TAX' | 'INCLUDE_TAX';
  unit?: string;
  categoryId?: string;
  isActive?: boolean;
  certifications?: string[];
  weight?: number | null;
  volume?: number | null;
  hsCode?: string | null;
 specifications?: string | null;
  packagingInfo?: string | null;
}

// 订单创建请求模型
interface CreateOrderRequest {
  customerName: string;
  orderDate: string;
  deliveryDate: string;
  tradeTerms: string;
  currency: string;
  totalAmount: number;
  totalWeight?: number;
  totalVolume?: number;
  incotermsPlace?: string;
  originCountry?: string;
  destinationCountry?: string;
  paymentTerms?: string;
  notes?: string;
  items: OrderItem[];
}

interface OrderItem {
  productId: string;
 productName: string;
 quantity: number;
 unitPrice: number;
  totalAmount: number;
  notes?: string;
}
```

### 响应模型
```ts
// 统一响应结构
interface APIResponse<T = any> {
 data?: T;
  error?: string;
  message?: string;
}

// 客户响应模型
interface CustomerResponse {
  id: string;
  name: string;
  company_en?: string;
  company?: string;
 phone?: string;
  email?: string;
  country?: string;
  address?: string;
  creditLevel?: string;
  taxId?: string;
 currency: string;
  language: string;
  notes?: string;
  avatar?: string;
  companyLogo?: string;
  orderCount: number;
  contacts: Contact[];
  createdAt: Date;
  updatedAt: Date;
}

interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  position?: string;
  isPrimary: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// 产品响应模型
interface ProductResponse {
  id: string;
  name_en: string;
  name: string;
  description_en: string;
  description: string;
  costPrice: number;
 costPriceType: 'EXCLUDE_TAX' | 'INCLUDE_TAX';
  minInvestment: number;
  riskLevel: string;
 status: string;
  clients: number;
  totalInvested: number;
  performance: number;
  certifications: string[];
  unit: string;
  sku: string;
  category: string;
  weight?: number | null;
 volume?: number | null;
  hsCode?: string | null;
  specifications?: string | null;
  packagingInfo?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

// 订单响应模型
interface OrderResponse {
  id: string;
  orderNumber: string;
  customerName: string;
  customer: CustomerInfo;
  orderDate: string;
  deliveryDate: string;
  tradeTerms: string;
  status: string;
 currency: string;
  totalAmount: number;
  totalWeight: number;
  totalVolume: number;
  incotermsPlace: string;
  originCountry: string;
  destinationCountry: string;
  paymentTerms: string;
  notes: string;
  items: OrderItemResponse[];
  payments: PaymentResponse[];
  workflow: WorkflowInfo;
  documents: DocumentResponse[];
}

interface CustomerInfo {
  id: string;
  name: string;
 company: string;
  phone: string;
  email: string;
  country: string;
  address: string;
  creditLevel: string;
}

interface OrderItemResponse {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
 notes: string;
}

interface PaymentResponse {
  id: string;
  amount: number;
  currency: string;
 paymentDate: string;
  paymentMethod: string;
  transactionRef: string;
  notes: string;
}

interface WorkflowInfo {
  currentStep: string;
  status: string;
  startedAt: string;
 steps: WorkflowStep[];
}

interface WorkflowStep {
  id: string;
  name: string;
  status: string;
  completedAt?: string;
  startedAt?: string;
  responsibleUser: string;
}

interface DocumentResponse {
  id: string;
  fileName: string;
  type: string;
  uploadedAt: string;
  uploadedBy: string;
}
```

## 错误处理分析

### 错误码定义
| 错误码 | HTTP状态码 | 描述 |
|--------|------------|------|
| 200 | 200 | 请求成功 |
| 201 | 201 | 资源创建成功 |
| 400 | 400 | 请求参数错误 |
| 401 | 401 | 未授权访问 |
| 403 | 403 | 禁止访问 |
| 404 | 404 | 资源不存在 |
| 409 | 409 | 资源冲突（如SKU重复） |
| 422 | 422 | 数据验证失败 |
| 500 | 500 | 服务器内部错误 |

### 错误响应格式
```json
{
  "error": "错误信息",
  "message": "详细错误描述"
}
```

### 错误处理策略
- **参数验证**: 在API入口处验证请求参数的有效性
- **数据库约束**: 处理数据库唯一性约束等错误
- **资源存在性**: 检查请求的资源是否存在
- **统一错误处理**: 使用标准错误响应格式

## 安全控制分析

### 认证机制
- **客户端认证**: 使用React Context实现的客户端认证状态管理
- **开发模式**: 支持开发模式下的自动登录功能
- **本地存储**: 使用localStorage存储用户会话信息
- **Mock用户**: 实现了mock用户系统，包含管理员和普通用户

### 权限控制
- **角色系统**: 实现了用户角色（Administrator, User）
- **页面级控制**: 通过useAuth钩子实现页面级别的访问控制
- **开发模式权限**: 开发模式下自动登录工作用户

### 输入验证
- **参数类型验证**: 验证请求参数的类型和格式
- **业务验证**: 对业务数据进行验证（如必填字段检查）
- **SQL注入防护**: 通过Prisma ORM参数化查询防止SQL注入
- **数据过滤**: 使用Prisma的查询过滤功能

## 性能优化分析

### 缓存策略
| 缓存类型 | 缓存数据 | 过期时间 | 缓存键 |
|----------|----------|----------|--------|
| 用户会话 | 用户登录状态 | 浏览器会话 | localStorage: fincrm_user |
| 汇率数据 | 汇率转换数据 | 动态更新 | 数据库存储最新汇率 |

### 限流控制
- **无显式限流**: 当前实现中没有API限流机制
- **无熔断保护**: 没有实现服务熔断和快速失败机制
- **无降级处理**: 没有实现核心功能降级处理

### 压缩优化
- **响应压缩**: Next.js框架自动处理响应压缩
- **数据分页**: 实现了数据分页以减少单次响应大小

## API文档分析

### 版本控制
- **无版本控制**: 当前API没有实现版本控制
- **URL结构**: API路由直接使用功能名称，如`/api/customers`
- **向后兼容**: 由于是内部API，未实现明确的兼容性策略

## 总结

### API设计特点
- **基于Next.js App Router**: 使用Next.js 15的API路由功能，实现RESTful接口
- **混合数据源**: 部分API使用Prisma连接真实数据库，部分使用Mock数据
- **类型安全**: 使用TypeScript定义接口模型，提供良好的类型安全
- **业务导向**: API设计紧密围绕贸易CRM业务需求，涵盖客户、产品、订单等核心实体
- **认证集成**: 通过客户端认证上下文实现用户状态管理
- **错误处理**: 实现了统一的错误处理和响应格式
- **数据验证**: 在API层和数据库层都实现了数据验证
- **分页支持**: 为客户和产品API提供了分页功能

该API系统为贸易CRM应用提供了完整的数据访问接口，支持核心业务功能。API设计遵循REST原则，使用标准HTTP方法，具有良好的可扩展性。在实际部署时，建议添加认证中间件、API限流、日志记录等生产级功能。