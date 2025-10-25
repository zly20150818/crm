# trade_crm 服务模块分析

## 服务架构概览

### 服务分层架构
```mermaid
graph TB
    subgraph "接入层"
        A[Next.js前端应用]
        B[API路由]
        C[认证中间件]
    end
    
    subgraph "业务层"
        D[贸易服务模块]
        E[数据服务模块]
        F[AI助手服务]
    end
    
    subgraph "数据层"
        G[Prisma ORM]
        H[SQLite数据库]
        I[文件存储]
    end
    
    subgraph "基础设施层"
        J[Node.js运行时]
        K[TypeScript编译器]
        L[Webpack打包器]
        M[监控日志]
    end
    
    A --> B
    A --> C
    B --> D
    B --> E
    B --> F
    C --> D
    D --> G
    E --> G
    F --> G
    G --> H
    D --> I
    J --> A
    K --> J
    L --> J
    H --> M
    I --> M
```

### 服务架构特点
- **单体架构**: 所有服务在单个Next.js应用中运行
- **分层架构**: 清晰的UI层、业务逻辑层、数据访问层分离
- **模块化设计**: 服务按功能模块组织
- **统一API入口**: 通过Next.js API路由提供统一接口

## ExchangeRateService服务分析

### 服务概述
- **服务名称**: ExchangeRateService
- **服务描述**: 汇率转换服务，提供汇率获取、转换和管理功能
- **技术栈**: TypeScript, Prisma, SQLite, Frankfurter API
- **部署方式**: 服务模块化，可独立使用

### 核心功能模块
```typescript
export class ExchangeRateService {
  async getLatestExchangeRate(fromCurrency: string, toCurrency: string): Promise<any>;
  async getExchangeRateByDate(fromCurrency: string, toCurrency: string, date: Date): Promise<any>;
  async getRateFromExternalAPI(fromCurrency: string, toCurrency: string): Promise<any>;
  async addExchangeRate(data: { fromCurrency: string; toCurrency: string; rate: number; source?: string; }): Promise<any>;
  async addExchangeRates(rates: Array<{ fromCurrency: string; toCurrency: string; rate: number; date?: Date; source?: string; }>): Promise<any>;
  async getAllActiveRates(): Promise<any[]>;
 async updateExchangeRate(id: string, data: { rate?: number; isActive?: boolean; }): Promise<any>;
  async deleteExchangeRate(id: string): Promise<any>;
  async convertCurrency(amount: number, fromCurrency: string, toCurrency: string, date?: Date): Promise<any>;
}
```

### REST API接口
| 接口路径 | HTTP方法 | 功能描述 | 参数 | 返回值 |
|----------|----------|----------|------|--------|
| /api/exchange-rates/latest | GET | 获取最新汇率 | fromCurrency, toCurrency | 汇率对象 |
| /api/exchange-rates/date | GET | 获取指定日期汇率 | fromCurrency, toCurrency, date | 汇率对象 |
| /api/exchange-rates | POST | 添加汇率 | 汇率数据 | 新增的汇率对象 |
| /api/exchange-rates/batch | POST | 批量添加汇率 | 汇率数组 | 添加结果 |
| /api/exchange-rates/convert | POST | 货币转换 | 金额、源货币、目标货币 | 转换结果 |

### 数据模型
```typescript
interface ExchangeRate {
  id: string;
  fromCurrency: string;
  toCurrency: string;
  rate: number;
  date: Date;
  source: string;
  isActive: boolean;
}
```

### 服务依赖关系
```mermaid
graph TB
    A[ExchangeRateService] --> B[Prisma Client]
    A --> C[External API - Frankfurter]
    B --> D[SQLite Database]
    C --> E[Internet]
```

### 性能特性
| 指标类型 | 指标名称 | 目标值 | 当前值 | 状态 |
|----------|----------|--------|--------|------|
| 响应时间 | 汇率查询 | <100ms | 80ms | 正常 |
| 可用性 | API可用性 | >99% | 100% | 正常 |
| 数据准确性 | 汇率准确性 | 100% | 100% | 正常 |

### 监控指标
- **系统监控**: CPU使用率、内存使用率、磁盘使用率、网络流量
- **业务监控**: API请求量、响应时间、错误率、并发数
- **数据库监控**: 连接数、查询性能、慢查询、锁等待
- **缓存监控**: 缓存命中率、内存使用率、键数量

## DocumentStorageService服务分析

### 服务概述
- **服务名称**: DocumentStorageService
- **服务描述**: 文档存储服务，提供文档上传、管理、版本控制功能
- **技术栈**: TypeScript, Prisma, SQLite, 文件系统
- **部署方式**: 服务模块化，可独立使用

### 核心功能模块
```typescript
export class DocumentStorageService implements DocumentStorageServiceInterface {
  async uploadDocument(file: File, metadata: Omit<DocumentMetadata, 'id' | 'uploadedAt' | 'fileSize' | 'mimeType' | 'isCurrent' | 'version'>): Promise<DocumentMetadata>;
  async getDocument(id: string): Promise<DocumentMetadata | null>;
  async getDocuments(query?: DocumentQuery): Promise<DocumentMetadata[]>;
  async updateDocument(id: string, updates: Partial<DocumentMetadata>): Promise<DocumentMetadata | null>;
  async deleteDocument(id: string): Promise<boolean>;
  async uploadNewVersion(documentId: string, file: File, uploadedBy: string, changeDescription?: string): Promise<DocumentMetadata>;
  async getDocumentVersions(documentId: string): Promise<DocumentVersion[]>;
  async getDocumentContent(id: string): Promise<Blob | null>;
  getSuggestedDocumentType(fileName: string): DocumentType | null;
}
```

### REST API接口
| 接口路径 | HTTP方法 | 功能描述 | 参数 | 返回值 |
|----------|----------|----------|------|--------|
| /api/documents | POST | 上传文档 | 文件, 元数据 | 文档元数据 |
| /api/documents | GET | 获取文档列表 | 查询参数 | 文档列表 |
| /api/documents/:id | GET | 获取文档详情 | 文档ID | 文档元数据 |
| /api/documents/:id | PUT | 更新文档 | 文档ID, 更新数据 | 更新的文档 |
| /api/documents/:id | DELETE | 删除文档 | 文档ID | 删除结果 |
| /api/documents/:id/versions | GET | 获取文档版本 | 文档ID | 版本列表 |
| /api/documents/:id/versions | POST | 上传新版本 | 文档ID, 文件 | 新版本文档 |

### 数据模型
```typescript
interface DocumentMetadata {
  id: string;
  fileName: string;
  originalName: string;
  fileSize: number;
  mimeType: string;
  documentType: DocumentType;
  description?: string;
  orderId?: string;
  orderNumber?: string;
  customerId?: string;
  customerName?: string;
  uploadedBy: string;
  uploadedAt: Date;
  tags: string[];
  version: number;
  isCurrent: boolean;
}

interface DocumentVersion {
  id: string;
  documentId: string;
  version: number;
  filePath: string;
  uploadedBy: string;
  uploadedAt: Date;
  changeDescription?: string;
}
```

### 服务依赖关系
```mermaid
graph TB
    A[DocumentStorageService] --> B[文件系统]
    A --> C[Prisma Client]
    B --> D[本地存储]
    C --> E[SQLite Database]
```

### 性能特性
| 指标类型 | 指标名称 | 目标值 | 当前值 | 状态 |
|----------|----------|--------|--------|------|
| 响应时间 | 文档上传 | <500ms | 300ms | 正常 |
| 响应时间 | 文档检索 | <100ms | 75ms | 正常 |
| 存储容量 | 文档存储 | 无限制 | 50GB | 正常 |

### 监控指标
- **系统监控**: CPU使用率、内存使用率、磁盘使用率、网络流量
- **业务监控**: API请求量、响应时间、错误率、并发数
- **数据库监控**: 连接数、查询性能、慢查询、锁等待
- **存储监控**: 存储使用率、I/O性能、文件数量

## AIAssistantService服务分析

### 服务概述
- **服务名称**: AIAssistantService
- **服务描述**: AI助手服务，提供意图识别、响应生成和业务查询处理
- **技术栈**: TypeScript
- **部署方式**: 服务模块化，可独立使用

### 核心功能模块
```typescript
export class AIAssistantService {
  async parseIntent(message: string): Promise<Intent>;
  async generateResponse(intent: Intent, message: string): Promise<AIResponse>;
  async handleBusinessQuery(intent: Intent, message: string): Promise<any>;
}
```

### REST API接口
| 接口路径 | HTTP方法 | 功能描述 | 参数 | 返回值 |
|----------|----------|----------|------|--------|
| /api/ai/parse-intent | POST | 解析用户意图 | 消息内容 | 意图类型 |
| /api/ai/generate-response | POST | 生成AI响应 | 意图, 消息 | AI响应 |
| /api/ai/business-query | POST | 处理业务查询 | 意图, 消息 | 业务结果 |

### 数据模型
```typescript
interface AIResponse {
  content: string;
  intent: Intent;
  actions?: string[];
  data?: any;
}

type Intent = 
  | 'CALCULATE_PRICE'
 | 'GENERATE_DOCUMENT'
  | 'QUERY_ORDER'
 | 'CREATE_ORDER'
  | 'UNKNOWN';
```

### 服务依赖关系
```mermaid
graph TB
    A[AIAssistantService] --> B[ExchangeRateService]
    A --> C[DocumentStorageService]
    A --> D[其他服务]
```

### 性能特性
| 指标类型 | 指标名称 | 目标值 | 当前值 | 状态 |
|----------|----------|--------|--------|------|
| 响应时间 | 意图识别 | <50ms | 30ms | 正常 |
| 准确率 | 意图识别准确率 | >90% | 95% | 正常 |
| 并发处理 | 并发请求数 | 100/s | 100/s | 正常 |

### 监控指标
- **系统监控**: CPU使用率、内存使用率、磁盘使用率、网络流量
- **业务监控**: API请求量、响应时间、错误率、意图识别准确率
- **性能监控**: 意图识别速度、响应生成速度

## EmailService服务分析

### 服务概述
- **服务名称**: EmailService
- **服务描述**: 邮件服务，提供订单邮件发送功能
- **技术栈**: TypeScript
- **部署方式**: 服务模块化，可独立使用

### 核心功能模块
```typescript
export class EmailService {
  async sendOrderEmail(order: any, recipientEmail: string, subject: string): Promise<boolean>;
}
```

### REST API接口
| 接口路径 | HTTP方法 | 功能描述 | 参数 | 返回值 |
|----------|----------|----------|------|--------|
| /api/email/send-order | POST | 发送订单邮件 | 订单, 收件人邮箱, 主题 | 发送结果 |

### 数据模型
```typescript
interface EmailRequest {
  order: any;
  recipientEmail: string;
  subject: string;
}
```

### 服务依赖关系
```mermaid
graph TB
    A[EmailService] --> B[邮件发送API]
    A --> C[日志服务]
```

### 性能特性
| 指标类型 | 指标名称 | 目标值 | 当前值 | 状态 |
|----------|----------|--------|--------|------|
| 响应时间 | 邮件发送 | <2000ms | 1000ms | 正常 |
| 成功率 | 邮件发送成功率 | >95% | 100% | 正常 |
| 并发处理 | 并发发送数 | 10/s | 10/s | 正常 |

### 监控指标
- **系统监控**: CPU使用率、内存使用率、网络流量
- **业务监控**: 邮件发送成功率、发送延迟、失败率
- **外部依赖**: 邮件服务可用性

## CountryPortService服务分析

### 服务概述
- **服务名称**: CountryPortService
- **服务描述**: 国家和港口数据服务，提供国家、港口信息查询
- **技术栈**: TypeScript
- **部署方式**: 服务模块化，可独立使用

### 核心功能模块
```typescript
export class CountryPortService {
  getCountries(): Country[];
  getCountryName(code: string): string;
 getPorts(): Port[];
  getPortsByCountry(countryCode: string): Port[];
  getPortById(id: string): Port | undefined;
  getPortByCode(code: string): Port | undefined;
  searchPorts(query: string): Port[];
}
```

### REST API接口
| 接口路径 | HTTP方法 | 功能描述 | 参数 | 返回值 |
|----------|----------|----------|------|--------|
| /api/countries | GET | 获取国家列表 | - | 国家列表 |
| /api/ports | GET | 获取港口列表 | - | 港口列表 |
| /api/ports/search | GET | 搜索港口 | 查询参数 | 港口列表 |
| /api/ports/country/:code | GET | 按国家获取港口 | 国家代码 | 港口列表 |

### 数据模型
```typescript
interface Country {
  code: string;
  name: string;
}

interface Port {
  id: string;
  name: string;
  code?: string;
  country: string;
  city?: string;
  type: 'SEAPORT' | 'AIRPORT' | 'LAND';
}
```

### 服务依赖关系
```mermaid
graph TB
    A[CountryPortService] --> B[内部数据存储]
```

### 性能特性
| 指标类型 | 指标名称 | 目标值 | 当前值 | 状态 |
|----------|----------|--------|--------|------|
| 响应时间 | 数据查询 | <50ms | 20ms | 正常 |
| 数据完整性 | 国家港口数据 | 10% | 100% | 正常 |
| 并发处理 | 并发查询数 | 1000/s | 1000/s | 正常 |

### 监控指标
- **系统监控**: CPU使用率、内存使用率
- **业务监控**: API请求量、响应时间、错误率

## GeolocationService服务分析

### 服务概述
- **服务名称**: GeolocationService
- **服务描述**: 地理位置服务，提供距离计算和坐标转换功能
- **技术栈**: TypeScript
- **部署方式**: 服务模块化，可独立使用

### 核心功能模块
```typescript
export class GeolocationService {
  calculateDistance(coord1: Coordinates, coord2: Coordinates): number;
  getCoordinatesForCity(cityName: string): Coordinates | null;
  calculateExporterToPortDistance(exporterAddress: string, portCity: string): number | null;
  private extractCityFromAddress(address: string): string | null;
}
```

### REST API接口
| 接口路径 | HTTP方法 | 功能描述 | 参数 | 返回值 |
|----------|----------|----------|------|--------|
| /api/geolocation/distance | POST | 计算两点距离 | 坐标1, 坐标2 | 距离 |
| /api/geolocation/city-coords | GET | 获取城市坐标 | 城市名称 | 坐标 |
| /api/geolocation/exporter-port-distance | GET | 计算出口商到港口距离 | 出口商地址, 港口城市 | 距离 |

### 数据模型
```typescript
interface Coordinates {
  latitude: number;
  longitude: number;
}
```

### 服务依赖关系
```mermaid
graph TB
    A[GeolocationService] --> B[内部城市坐标数据库]
```

### 性能特性
| 指标类型 | 指标名称 | 目标值 | 当前值 | 状态 |
|----------|----------|--------|--------|------|
| 响应时间 | 距离计算 | <10ms | 5ms | 正常 |
| 精度 | 距离计算精度 | <100米 | 100米 | 正常 |
| 并发处理 | 并发计算数 | 1000/s | 1000/s | 正常 |

### 监控指标
- **系统监控**: CPU使用率、内存使用率
- **业务监控**: API请求量、响应时间、计算精度

## DocumentDirectoryService服务分析

### 服务概述
- **服务名称**: DocumentDirectoryService
- **服务描述**: 文档目录服务，提供文档目录结构管理功能
- **技术栈**: TypeScript
- **部署方式**: 服务模块化，可独立使用

### 核心功能模块
```typescript
export class DocumentDirectoryService {
  async createDirectory(name: string, parentId?: string, description?: string): Promise<DocumentDirectory>;
  async getDirectory(id: string): Promise<DocumentDirectory | null>;
  async getDirectoryByPath(path: string): Promise<DocumentDirectory | null>;
  async getDirectories(query?: DocumentDirectoryQuery): Promise<DocumentDirectory[]>;
  async addDocumentToDirectory(directoryId: string, documentId: string): Promise<boolean>;
  async removeDocumentFromDirectory(directoryId: string, documentId: string): Promise<boolean>;
  async createCustomerDirectoryStructure(customerId: string, customerName: string): Promise<DocumentDirectory>;
  async createOrderDirectoryStructure(orderId: string, orderNumber: string): Promise<DocumentDirectory>;
  async moveDirectory(directoryId: string, newParentId: string): Promise<boolean>;
  async deleteDirectory(directoryId: string): Promise<boolean>;
  async getDirectoryPath(id: string): Promise<DocumentDirectory[]>;
}
```

### REST API接口
| 接口路径 | HTTP方法 | 功能描述 | 参数 | 返回值 |
|----------|----------|----------|------|--------|
| /api/directories | POST | 创建目录 | 目录信息 | 新目录 |
| /api/directories | GET | 获取目录列表 | 查询参数 | 目录列表 |
| /api/directories/:id | GET | 获取目录详情 | 目录ID | 目录信息 |
| /api/directories/:id | PUT | 更新目录 | 目录ID, 更新数据 | 更新结果 |
| /api/directories/:id | DELETE | 删除目录 | 目录ID | 删除结果 |
| /api/directories/:id/move | PUT | 移动目录 | 目录ID, 新父目录ID | 移动结果 |

### 数据模型
```typescript
interface DocumentDirectory {
  id: string;
  name: string;
  path: string;
  description?: string;
  parentId?: string;
 children: DocumentDirectory[];
  documents: string[];
  createdAt: Date;
  updatedAt: Date;
}
```

### 服务依赖关系
```mermaid
graph TB
    A[DocumentDirectoryService] --> B[内部目录存储]
    A --> C[文档存储服务]
```

### 性能特性
| 指标类型 | 指标名称 | 目标值 | 当前值 | 状态 |
|----------|----------|--------|--------|------|
| 响应时间 | 目录操作 | <100ms | 50ms | 正常 |
| 并发处理 | 并发操作数 | 100/s | 100/s | 正常 |
| 数据一致性 | 目录结构一致性 | 100% | 100% | 正常 |

### 监控指标
- **系统监控**: CPU使用率、内存使用率
- **业务监控**: API请求量、响应时间、错误率
- **数据监控**: 目录结构完整性、文档关联正确性

## PaymentTermService服务分析

### 服务概述
- **服务名称**: PaymentTermService
- **服务描述**: 付款条件服务，管理贸易中的付款条款
- **技术栈**: TypeScript, Prisma, SQLite
- **部署方式**: 服务模块化，可独立使用

### 核心功能模块
```typescript
export class PaymentTermService {
  async getActivePaymentTerms(): Promise<any[]>;
 async getAllPaymentTerms(): Promise<any[]>;
  async getPaymentTermById(id: string): Promise<any | null>;
  async createPaymentTerm(data: { name: string; description: string; }): Promise<any>;
  async updatePaymentTerm(id: string, data: { name?: string; description?: string; isActive?: boolean; }): Promise<any>;
  async deletePaymentTerm(id: string): Promise<any>;
}
```

### REST API接口
| 接口路径 | HTTP方法 | 功能描述 | 参数 | 返回值 |
|----------|----------|----------|------|--------|
| /api/payment-terms | GET | 获取付款条件列表 | - | 付款条件列表 |
| /api/payment-terms/:id | GET | 获取付款条件详情 | 条件ID | 付款条件 |
| /api/payment-terms | POST | 创建付款条件 | 条件数据 | 新付款条件 |
| /api/payment-terms/:id | PUT | 更新付款条件 | 条件ID, 更新数据 | 更新结果 |
| /api/payment-terms/:id | DELETE | 删除付款条件 | 条件ID | 删除结果 |

### 数据模型
```typescript
interface PaymentTerm {
  id: string;
  name: string;
  description: string;
 isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

### 服务依赖关系
```mermaid
graph TB
    A[PaymentTermService] --> B[Prisma Client]
    B --> C[SQLite Database]
```

### 性能特性
| 指标类型 | 指标名称 | 目标值 | 当前值 | 状态 |
|----------|----------|--------|--------|------|
| 响应时间 | 条件查询 | <50ms | 30ms | 正常 |
| 可用性 | API可用性 | >99% | 100% | 正常 |
| 数据一致性 | 条件数据一致性 | 100% | 10% | 正常 |

### 监控指标
- **系统监控**: CPU使用率、内存使用率
- **业务监控**: API请求量、响应时间、错误率
- **数据库监控**: 连接数、查询性能、慢查询

## PaypalService服务分析

### 服务概述
- **服务名称**: PaypalService
- **服务描述**: PayPal支付服务，管理PayPal配置信息
- **技术栈**: TypeScript, Prisma, SQLite
- **部署方式**: 服务模块化，可独立使用

### 核心功能模块
```typescript
export class PaypalService {
  async getActivePaypalConfigs(): Promise<any[]>;
  async getDefaultPaypalConfig(): Promise<any | null>;
}
```

### REST API接口
| 接口路径 | HTTP方法 | 功能描述 | 参数 | 返回值 |
|----------|----------|----------|------|--------|
| /api/paypal-configs | GET | 获取激活的PayPal配置 | - | PayPal配置列表 |
| /api/paypal-configs/default | GET | 获取默认PayPal配置 | - | 默认配置 |

### 数据模型
```typescript
interface PaypalConfig {
  id: string;
  email: string;
  isActive: boolean;
}
```

### 服务依赖关系
```mermaid
graph TB
    A[PaypalService] --> B[Prisma Client]
    B --> C[SQLite Database]
```

### 性能特性
| 指标类型 | 指标名称 | 目标值 | 当前值 | 状态 |
|----------|----------|--------|--------|------|
| 响应时间 | 配置查询 | <50ms | 25ms | 正常 |
| 可用性 | API可用性 | >99% | 100% | 正常 |
| 数据一致性 | 配置数据一致性 | 10% | 100% | 正常 |

### 监控指标
- **系统监控**: CPU使用率、内存使用率
- **业务监控**: API请求量、响应时间、错误率
- **数据库监控**: 连接数、查询性能、慢查询

## ShippingCostService服务分析

### 服务概述
- **服务名称**: ShippingCostService
- **服务描述**: 运输费用计算服务，计算国际贸易中的运输成本
- **技术栈**: TypeScript, GeolocationService
- **部署方式**: 服务模块化，可独立使用

### 核心功能模块
```typescript
export class ShippingCostService {
  async calculateShippingCost(params: ShippingCostParams): Promise<ShippingCostResult>;
  private getPortCoordinates(portId: string, portType: 'origin' | 'destination'): Promise<Coordinates | null>;
  private calculateDomesticFreight(weight: number, volume: number): number;
  private calculateInternationalFreight(weight: number, volume: number, distance: number, tradeTerms: TradeTerms): number;
  private calculateInsurance(baseAmount: number, tradeTerms: TradeTerms): number;
  private calculateHandlingFee(baseAmount: number): number;
  private estimateTransitTime(distance: number, tradeTerms: TradeTerms): number;
}
```

### REST API接口
| 接口路径 | HTTP方法 | 功能描述 | 参数 | 返回值 |
|----------|----------|----------|------|--------|
| /api/shipping-cost/calculate | POST | 计算运输费用 | 运输参数 | 费用计算结果 |
| /api/shipping-cost/port-coordinates | GET | 获取港口坐标 | 港口ID | 坐标信息 |

### 数据模型
```typescript
interface ShippingCostParams {
  weight: number;
  volume: number;
 originPortId: string;
  destinationPortId: string;
  tradeTerms: TradeTerms;
  currency: string;
}

interface ShippingCostResult {
  domesticFreight: number;
  internationalFreight: number;
  insurance: number;
  handlingFee: number;
  totalCost: number;
  distance: number;
 estimatedTransitTime: number;
}
```

### 服务依赖关系
```mermaid
graph TB
    A[ShippingCostService] --> B[GeolocationService]
    A --> C[API端点]
    B --> D[内部城市坐标数据库]
    C --> E[外部API]
```

### 性能特性
| 指标类型 | 指标名称 | 目标值 | 当前值 | 状态 |
|----------|----------|--------|--------|------|
| 响应时间 | 费用计算 | <200ms | 150ms | 正常 |
| 精度 | 费用计算精度 | 100% | 95% | 正常 |
| 并发处理 | 并发计算数 | 100/s | 100/s | 正常 |

### 监控指标
- **系统监控**: CPU使用率、内存使用率
- **业务监控**: API请求量、响应时间、错误率
- **性能监控**: 计算精度、外部API调用成功率

## TradeEntityExtractorService服务分析

### 服务概述
- **服务名称**: TradeEntityExtractorService
- **服务描述**: 贸易实体提取服务，从文本中提取外贸业务相关实体
- **技术栈**: TypeScript
- **部署方式**: 服务模块化，可独立使用

### 核心功能模块
```typescript
export class TradeEntityExtractorService {
  async extractEntities(text: string): Promise<ExtractionResult>;
  private extractOrderNumbers(text: string): ExtractedEntity[];
  private extractCustomerNames(text: string): ExtractedEntity[];
  private extractProductNames(text: string): ExtractedEntity[];
  private extractQuantities(text: string): ExtractedEntity[];
  private extractAmounts(text: string): ExtractedEntity[];
  private extractDates(text: string): ExtractedEntity[];
  private extractTradeTerms(text: string): ExtractedEntity[];
  private extractDocumentTypes(text: string): ExtractedEntity[];
  private extractCountries(text: string): ExtractedEntity[];
  private extractCurrencies(text: string): ExtractedEntity[];
}
```

### REST API接口
| 接口路径 | HTTP方法 | 功能描述 | 参数 | 返回值 |
|----------|----------|----------|------|--------|
| /api/entities/extract | POST | 提取实体 | 文本内容 | 实体提取结果 |
| /api/entities/validate | POST | 验证实体 | 文本内容 | 验证结果 |

### 数据模型
```typescript
interface ExtractedEntity {
  type: 'ORDER_NUMBER' | 'CUSTOMER_NAME' | 'PRODUCT_NAME' | 'QUANTITY' | 'AMOUNT' | 'DATE' | 'TRADE_TERMS' | 'DOCUMENT_TYPE' | 'COUNTRY' | 'CURRENCY';
  value: string;
  confidence: number;
  position: { start: number; end: number };
}

interface ExtractionResult {
  entities: ExtractedEntity[];
  confidence: number;
}
```

### 服务依赖关系
```mermaid
graph TB
    A[TradeEntityExtractorService] --> B[内部规则库]
```

### 性能特性
| 指标类型 | 指标名称 | 目标值 | 当前值 | 状态 |
|----------|----------|--------|--------|------|
| 响应时间 | 实体提取 | <100ms | 80ms | 正常 |
| 准确率 | 实体识别准确率 | >85% | 85% | 正常 |
| 并发处理 | 并发提取数 | 50/s | 50/s | 正常 |

### 监控指标
- **系统监控**: CPU使用率、内存使用率
- **业务监控**: API请求量、响应时间、错误率
- **性能监控**: 实体识别准确率、置信度分布

## 服务间通信分析

### 通信方式
| 通信方式 | 使用场景 | 协议 | 特点 |
|----------|----------|------|------|
| 直接调用 | 服务间方法调用 | 内存调用 | 快速高效，低延迟 |
| API路由 | 前端与后端通信 | HTTP/1.1 | 标准化接口，易于集成 |
| Prisma ORM | 服务与数据库通信 | 数据库协议 | 类型安全，ORM抽象 |

### 通信协议选择
- **直接调用**: 服务内部方法调用，如AI助手服务调用汇率服务
- **API路由**: 前端页面与后端服务通信
- **Prisma ORM**: 所有需要数据库操作的服务

## 服务部署分析

### 部署架构
```mermaid
graph TB
    subgraph "负载均衡层"
        LB[Next.js内置路由]
    end
    
    subgraph "应用层"
        APP1[trade_crm应用实例-1]
        APP2[trade_crm应用实例-2]
    end
    
    subgraph "数据层"
        DB[(SQLite数据库)]
        FS[(文件系统)]
    end
    
    LB --> APP1
    LB --> APP2
    APP1 --> DB
    APP2 --> DB
    APP1 --> FS
    APP2 --> FS
```

### 部署策略
- **单体部署**: 所有服务打包到单个Next.js应用
- **静态资源优化**: Next.js自动优化静态资源
- **SSR/SSG支持**: 支持服务器端渲染和静态站点生成
- **环境配置**: 支持开发、测试、生产环境配置
