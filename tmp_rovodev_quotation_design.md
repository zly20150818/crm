# 报价功能详细设计方案

## 一、业务流程设计

### 1.1 报价创建流程

```
用户操作流程：
1. 选择客户 → 2. 选择产品（支持多个）→ 3. 填写基本信息 → 4. 提交计算 → 5. 查看报价结果 → 6. 调整价格 → 7. 重新计算 → 8. 生成报价单
```

### 1.2 详细步骤说明

#### 步骤1: 选择客户
- 从客户列表选择或快速创建新客户
- 自动带出客户信息：国家、货币偏好等

#### 步骤2: 选择产品并设置数量
- 支持搜索、分类筛选产品
- 每个产品输入数量
- 显示产品成本价和成本价类型（含税/不含税）

#### 步骤3: 填写贸易信息
**必填项：**
- 贸易条件：FOB/CIF/EXW/DDP
- 装运港（OriginPort）
- 目的港（DestinationPort）
- 运输方式（ShippingMethod）
- 报价货币（默认USD）
- 报价有效期

**选填项：**
- 付款条件（PaymentTerm）
- 交货条件（DeliveryTerm）
- 包装要求
- 备注说明

#### 步骤4: 提交给报价服务计算
点击"计算报价"按钮，系统自动计算：
- 产品总成本（考虑含税/不含税）
- 出口退税额
- 国内段费用（运费、报关费、港杂费等）
- 国际运费（根据运输方式和港口）
- 利润（根据利润率配置）
- 最终报价

#### 步骤5: 查看报价结果
展示详细的成本分解表：
```
┌─────────────────────────────────────┐
│ 成本分解（Cost Breakdown）          │
├─────────────────────────────────────┤
│ 产品成本：¥xxx (含税) / ¥xxx (不含税)│
│ 出口退税：-¥xxx                     │
│ 包装费用：¥xxx                      │
│ 国内运费：¥xxx                      │
│ 报关费用：¥xxx                      │
│ 港杂费用：¥xxx                      │
│ 单证费用：¥xxx                      │
│ 银行费用：¥xxx                      │
│ 国际运费：$xxx (仅CIF)              │
│ 保险费用：$xxx (仅CIF)              │
│ ─────────────────────────────────  │
│ 总成本：$xxx                        │
│ 利润(xx%)：$xxx                     │
│ ─────────────────────────────────  │
│ FOB 报价：$xxx                      │
│ 单价：$xx.xx/件                     │
└─────────────────────────────────────┘
```

#### 步骤6: 调整产品价格
- 每个产品显示"建议售价"
- 用户可以手动修改每个产品的售价
- 修改后显示利润变化

#### 步骤7: 重新计算
- 点击"重新计算"按钮
- 基于新的售价重新计算总价和利润

#### 步骤8: 生成报价单
- 保存报价为草稿订单
- 生成PDF报价单（中英文）
- 可选：发送邮件给客户

---

## 二、数据模型设计

### 2.1 方案选择：轻量级方案（推荐）

**核心思想：** 报价就是一个特殊状态的订单

**优点：**
- 不增加新表，利用现有Order表
- 报价转订单只需改状态
- 避免数据重复
- 简化系统架构

### 2.2 数据库架构调整

需要在Order模型中添加以下字段：

```prisma
model Order {
  // ... 现有字段 ...
  
  // 新增报价相关字段
  isQuotation        Boolean   @default(false)  // 是否为报价单
  quotationNumber    String?   @unique          // 报价编号（Q开头）
  quotationDate      DateTime?                  // 报价日期
  expiryDate         DateTime?                  // 报价有效期
  costBreakdown      String?                    // 成本明细(JSON格式)
  
  // 港口信息
  originPortId       String?
  destinationPortId  String?
  originPort         OriginPort?      @relation(fields: [originPortId], references: [id])
  destinationPort    DestinationPort? @relation(fields: [destinationPortId], references: [id])
  
  // 其他贸易信息
  shippingMethodId   String?
  paymentTermId      String?
  deliveryTermId     String?
  shippingMethod     ShippingMethod?  @relation(fields: [shippingMethodId], references: [id])
  paymentTerm        PaymentTerm?     @relation(fields: [paymentTermId], references: [id])
  deliveryTerm       DeliveryTerm?    @relation(fields: [deliveryTermId], references: [id])
}
```

### 2.3 成本明细JSON结构

```typescript
interface CostBreakdown {
  // 产品成本
  productCosts: {
    productId: string;
    productName: string;
    quantity: number;
    costPrice: number;           // 成本价
    costPriceType: 'INCLUDE_TAX' | 'EXCLUDE_TAX';
    taxAmount: number;           // 税额
    excludeTaxPrice: number;     // 不含税价
    totalCost: number;           // 小计成本
  }[];
  
  // 税费
  taxes: {
    totalTax: number;            // 总税额(13%)
    taxRefund: number;           // 退税额
    taxRefundRate: number;       // 退税率(%)
    netTaxCost: number;          // 净税费成本
  };
  
  // 国内段费用
  domesticCosts: {
    packaging: number;           // 包装费
    inlandFreight: number;       // 国内运费
    customsClearance: number;    // 报关费
    portCharges: number;         // 港杂费
    documentation: number;       // 单证费
    bankFees: number;            // 银行费用
    other: number;               // 其他费用
    total: number;               // 国内段总费用
  };
  
  // 国际段费用（仅CIF需要）
  internationalCosts?: {
    freight: number;             // 国际运费
    insurance: number;           // 保险费
    insuranceRate: number;       // 保险费率(%)
    total: number;               // 国际段总费用
  };
  
  // 汇总
  summary: {
    totalProductCost: number;    // 产品总成本
    totalDomesticCost: number;   // 国内段总费用
    totalInternationalCost: number; // 国际段总费用
    subtotal: number;            // 成本小计
    profitRate: number;          // 利润率(%)
    profitAmount: number;        // 利润金额
    finalPrice: number;          // 最终报价
    currency: string;            // 货币
  };
  
  // 计算时间
  calculatedAt: string;
  calculatedBy: string;
}
```

### 2.4 OrderStatus 新增状态

```prisma
enum OrderStatus {
  DRAFT           // 新增：草稿（报价草稿）
  QUOTED          // 新增：已报价（待客户确认）
  PENDING         // 待处理
  CONFIRMED       // 已确认
  // ... 其他现有状态
}
```

---

## 三、核心服务设计

### 3.1 QuotationCalculationService - 报价计算服务

**主要功能：**
1. 计算产品成本（含税/不含税转换）
2. 计算出口退税
3. 计算国内段费用
4. 计算国际运费（调用ShippingCostService）
5. 计算利润
6. 生成完整成本明细

**核心方法：**

```typescript
class QuotationCalculationService {
  // 主计算方法
  async calculate(input: QuotationInput): Promise<QuotationResult>
  
  // 计算产品成本
  calculateProductCosts(products: ProductInput[]): ProductCostResult
  
  // 计算税费和退税
  calculateTaxes(productCosts: number, taxRefundRate: number): TaxResult
  
  // 计算国内段费用
  calculateDomesticCosts(params: DomesticCostParams): DomesticCostResult
  
  // 计算国际运费
  async calculateInternationalCosts(params: ShippingParams): Promise<InternationalCostResult>
  
  // 计算利润
  calculateProfit(totalCost: number, profitRate: number): number
  
  // 生成最终报价
  generateFinalQuotation(breakdown: CostBreakdown): QuotationResult
}
```

### 3.2 输入输出接口定义

```typescript
// 报价输入
interface QuotationInput {
  customerId: string;
  products: {
    productId: string;
    quantity: number;
    customPrice?: number;        // 用户自定义价格（可选）
  }[];
  tradeTerms: 'FOB' | 'CIF' | 'EXW' | 'DDP';
  originPortId: string;
  destinationPortId: string;
  shippingMethodId: string;
  currency: string;
  expiryDate: Date;
  
  // 可选费用（如果不填，使用默认值）
  domesticCosts?: {
    packaging?: number;
    inlandFreight?: number;
    customsClearance?: number;
    portCharges?: number;
    documentation?: number;
    bankFees?: number;
    other?: number;
  };
  
  // 税率设置
  vatRate?: number;              // 增值税率，默认13%
  taxRefundRate?: number;        // 退税率，默认13%
  
  // 其他
  paymentTermId?: string;
  deliveryTermId?: string;
  notes?: string;
}

// 报价结果
interface QuotationResult {
  success: boolean;
  message?: string;
  data?: {
    quotationNumber: string;
    costBreakdown: CostBreakdown;
    products: {
      productId: string;
      productName: string;
      quantity: number;
      suggestedPrice: number;    // 建议售价
      finalPrice: number;        // 最终售价
      profit: number;            // 单品利润
      profitRate: number;        // 单品利润率
    }[];
    totalPrice: number;
    currency: string;
  };
}
```

---

## 四、前端UI设计

### 4.1 页面结构

```
/quotations
├── /create          - 创建报价页面
├── /[id]            - 查看报价详情
├── /[id]/edit       - 编辑报价
└── page.tsx         - 报价列表页面
```

### 4.2 创建报价页面 (/quotations/create)

**页面布局：**

```
┌────────────────────────────────────────────────────┐
│ 创建报价                                    [保存] │
├────────────────────────────────────────────────────┤
│                                                    │
│ 第一步：选择客户                                   │
│ ┌──────────────────────────────────────────────┐ │
│ │ 🔍 搜索客户...                    [+ 新建客户] │ │
│ │ 已选择：ABC Trading Company (美国)            │ │
│ └──────────────────────────────────────────────┘ │
│                                                    │
│ 第二步：选择产品                                   │
│ ┌──────────────────────────────────────────────┐ │
│ │ 🔍 搜索产品...                    [+ 添加产品] │ │
│ │                                                │ │
│ │ 产品列表：                                     │ │
│ │ ┌──────────────────────────────────────────┐ │ │
│ │ │ T恤 (SKU-001) - ¥25.00/件 [含税]    [X] │ │ │
│ │ │ 数量: [5000] 件                          │ │ │
│ │ └──────────────────────────────────────────┘ │ │
│ │ ┌──────────────────────────────────────────┐ │ │
│ │ │ 牛仔裤 (SKU-002) - ¥80.00/件 [不含税] [X]│ │ │
│ │ │ 数量: [2000] 件                          │ │ │
│ │ └──────────────────────────────────────────┘ │ │
│ └──────────────────────────────────────────────┘ │
│                                                    │
│ 第三步：贸易信息                                   │
│ ┌──────────────────────────────────────────────┐ │
│ │ 贸易条件：[FOB ▼] 货币：[USD ▼]              │ │
│ │ 装运港：[上海港 ▼]                            │ │
│ │ 目的港：[洛杉矶港 ▼]                          │ │
│ │ 运输方式：[海运 ▼]                            │ │
│ │ 报价有效期：[2024-12-31]                      │ │
│ │ 付款条件：[T/T 30天 ▼]                        │ │
│ │ 备注：[___________________________]           │ │
│ └──────────────────────────────────────────────┘ │
│                                                    │
│ 第四步：费用设置（可选）                           │
│ ┌──────────────────────────────────────────────┐ │
│ │ 📦 包装费：¥ [自动计算]                       │ │
│ │ 🚚 国内运费：¥ [自动计算]                     │ │
│ │ 📋 报关费：¥ [500]                            │ │
│ │ ⚓ 港杂费：¥ [300]                            │ │
│ │ 📄 单证费：¥ [100]                            │ │
│ │ 💳 银行费：¥ [200]                            │ │
│ └──────────────────────────────────────────────┘ │
│                                                    │
│              [🧮 计算报价]                         │
│                                                    │
└────────────────────────────────────────────────────┘
```

### 4.3 报价结果展示页面

**展示内容：**

```
┌────────────────────────────────────────────────────┐
│ 报价计算结果                     [PDF] [邮件] [保存]│
├────────────────────────────────────────────────────┤
│                                                    │
│ 成本分解明细                                       │
│ ┌──────────────────────────────────────────────┐ │
│ │ 产品成本                                      │ │
│ │ • T恤 5000件 × ¥25.00 = ¥125,000 (含税)     │ │
│ │   不含税价：¥110,619.47                      │ │
│ │ • 牛仔裤 2000件 × ¥80.00 = ¥160,000 (不含税) │ │
│ │                                               │ │
│ │ 税费处理                                      │ │
│ │ • 总税额(13%)：¥14,380.53                    │ │
│ │ • 可退税额(13%)：¥35,200.53                  │ │
│ │ • 净税费成本：-¥20,820.00                    │ │
│ │                                               │ │
│ │ 国内段费用                                    │ │
│ │ • 包装费：¥3,500.00                          │ │
│ │ • 国内运费：¥1,000.00                        │ │
│ │ • 报关费：¥500.00                            │ │
│ │ • 港杂费：¥300.00                            │ │
│ │ • 单证费：¥100.00                            │ │
│ │ • 银行费：¥200.00                            │ │
│ │ 小计：¥5,600.00                              │ │
│ │                                               │ │
│ │ 总成本：¥249,399.47 ≈ $34,361.05            │ │
│ │ 利润(15%)：$5,154.16                         │ │
│ │ ───────────────────────────────────────     │ │
│ │ FOB 总价：$39,515.21                         │ │
│ └──────────────────────────────────────────────┘ │
│                                                    │
│ 产品报价明细（可调整）                             │
│ ┌──────────────────────────────────────────────┐ │
│ │ 产品名称  数量  建议售价  实际售价  利润率    │ │
│ │ T恤       5000  $3.85    [$3.85]   15%       │ │
│ │ 牛仔裤    2000  $7.89    [$7.89]   15%       │ │
│ │                                   [重新计算] │ │
│ └──────────────────────────────────────────────┘ │
│                                                    │
│                    [确认并生成报价单]              │
│                                                    │
└────────────────────────────────────────────────────┘
```

### 4.4 报价列表页面 (/quotations)

```
┌────────────────────────────────────────────────────┐
│ 报价管理                          [+ 创建新报价]   │
├────────────────────────────────────────────────────┤
│ 筛选：                                             │
│ 状态：[全部 ▼] 客户：[全部 ▼] 日期：[本月 ▼]     │
├────────────────────────────────────────────────────┤
│ 报价编号    客户名称    金额      状态   有效期    │
│ Q20240001  ABC公司   $39,515  已报价  2024-12-31  │
│ Q20240002  XYZ公司   $25,000  草稿    2024-12-25  │
│ Q20240003  DEF公司   $18,500  已转单  2024-12-20  │
└────────────────────────────────────────────────────┘
```

---

## 五、API 设计

### 5.1 API 路由结构

```
POST   /api/quotations/calculate      - 计算报价
POST   /api/quotations                - 创建/保存报价
GET    /api/quotations                - 获取报价列表
GET    /api/quotations/[id]           - 获取报价详情
PUT    /api/quotations/[id]           - 更新报价
DELETE /api/quotations/[id]           - 删除报价
POST   /api/quotations/[id]/convert   - 报价转订单
GET    /api/quotations/[id]/pdf       - 生成PDF报价单
POST   /api/quotations/[id]/email     - 发送邮件
```

### 5.2 核心API详细说明

#### 5.2.1 计算报价 API

```typescript
// POST /api/quotations/calculate
Request Body: {
  customerId: "xxx",
  products: [
    { productId: "p1", quantity: 5000 },
    { productId: "p2", quantity: 2000 }
  ],
  tradeTerms: "FOB",
  originPortId: "port1",
  destinationPortId: "port2",
  shippingMethodId: "ship1",
  currency: "USD",
  domesticCosts: {
    customsClearance: 500,
    portCharges: 300,
    documentation: 100,
    bankFees: 200
  }
}

Response: {
  success: true,
  data: {
    costBreakdown: { /* 详细成本分解 */ },
    products: [
      {
        productId: "p1",
        productName: "T恤",
        quantity: 5000,
        suggestedPrice: 3.85,
        finalPrice: 3.85,
        profit: 0.58,
        profitRate: 15
      }
    ],
    totalPrice: 39515.21,
    currency: "USD"
  }
}
```

#### 5.2.2 保存报价 API

```typescript
// POST /api/quotations
Request Body: {
  customerId: "xxx",
  quotationDate: "2024-01-15",
  expiryDate: "2024-12-31",
  tradeTerms: "FOB",
  currency: "USD",
  totalAmount: 39515.21,
  costBreakdown: "{ /* JSON字符串 */ }",
  originPortId: "port1",
  destinationPortId: "port2",
  shippingMethodId: "ship1",
  products: [
    {
      productId: "p1",
      quantity: 5000,
      unitPrice: 3.85,
      totalAmount: 19250
    }
  ],
  notes: "备注信息"
}

Response: {
  success: true,
  data: {
    id: "order_xxx",
    quotationNumber: "Q20240001",
    status: "DRAFT"
  }
}
```

---

## 六、实施计划

### 6.1 开发阶段（建议分4个阶段）

#### 阶段1：数据库和核心服务（2天）
- [ ] 修改 Order 模型，添加报价相关字段
- [ ] 创建数据库迁移
- [ ] 实现 QuotationCalculationService 核心计算逻辑
- [ ] 编写单元测试

#### 阶段2：API 开发（2天）
- [ ] 实现 /api/quotations/calculate 计算接口
- [ ] 实现 /api/quotations CRUD 接口
- [ ] 实现报价转订单接口
- [ ] API 测试

#### 阶段3：前端页面开发（3天）
- [ ] 创建报价页面 UI
- [ ] 报价计算结果展示
- [ ] 价格调整功能
- [ ] 报价列表页面
- [ ] 报价详情页面

#### 阶段4：PDF和邮件功能（1天）
- [ ] 实现 PDF 报价单生成
- [ ] 实现邮件发送功能
- [ ] 报价单模板设计（中英文）

### 6.2 测试计划
- [ ] 单元测试：QuotationCalculationService
- [ ] 集成测试：API 端到端测试
- [ ] UI 测试：前端功能测试
- [ ] 真实数据测试：使用实际产品和客户数据

---

## 七、核心计算逻辑示例

### 7.1 FOB 价格计算公式

```typescript
// 基于FOB文档的计算逻辑
function calculateFOBPrice(params: {
  productCostIncludeTax: number;
  quantity: number;
  vatRate: number;           // 增值税率 13%
  taxRefundRate: number;     // 退税率 13%
  domesticCosts: number;     // 国内段总费用
  profitRate: number;        // 利润率 15%
  exchangeRate: number;      // 汇率
}): number {
  
  // 1. 计算不含税价
  const excludeTaxPrice = params.productCostIncludeTax / (1 + params.vatRate);
  
  // 2. 计算总产品成本（不含税）
  const totalProductCost = excludeTaxPrice * params.quantity;
  
  // 3. 计算可退税额
  const taxRefund = totalProductCost * params.taxRefundRate;
  
  // 4. 计算净成本（人民币）
  const netCostCNY = totalProductCost - taxRefund + params.domesticCosts;
  
  // 5. 转换为美元
  const netCostUSD = netCostCNY / params.exchangeRate;
  
  // 6. 加上利润
  const fobPrice = netCostUSD * (1 + params.profitRate);
  
  return fobPrice;
}
```

### 7.2 CIF 价格计算公式

```typescript
function calculateCIFPrice(fobPrice: number, freight: number, insuranceRate: number): number {
  // CIF = (FOB + 运费) / (1 - 保险费率 × 110%)
  const cif = (fobPrice + freight) / (1 - insuranceRate * 1.1);
  return cif;
}
```

---

## 八、关键配置项

### 8.1 系统配置表

需要在设置页面配置以下默认值：

```typescript
{
  // 税率配置
  vatRate: 0.13,              // 增值税率 13%
  taxRefundRate: 0.13,        // 退税率 13%
  
  // 默认费用（人民币）
  defaultCosts: {
    customsClearance: 500,    // 报关费
    portCharges: 300,         // 港杂费
    documentation: 100,       // 单证费
    bankFees: 200            // 银行费
  },
  
  // 利润率配置（按贸易条件）
  profitRates: {
    FOB: 0.15,               // 15%
    CIF: 0.18,               // 18%
    EXW: 0.12,               // 12%
    DDP: 0.20                // 20%
  },
  
  // 保险费率
  insuranceRate: 0.003,      // 0.3%
  
  // 报价有效期默认天数
  defaultValidityDays: 30
}
```

---

## 九、总结

### 优势
1. ✅ **轻量级设计**：利用现有Order表，不增加系统复杂度
2. ✅ **灵活计算**：支持手动调整价格后重新计算
3. ✅ **成本透明**：详细的成本分解，便于决策
4. ✅ **易于转换**：报价可直接转为正式订单
5. ✅ **符合实际**：基于真实FOB计算逻辑

### 下一步行动
1. 确认方案是否符合需求
2. 开始实施阶段1：数据库和核心服务
3. 逐步完成各个开发阶段

---

**方案制定完成！请审阅并提供反馈。**
