# 外贸出口报价系统 - 综合设计方案

## 1. 项目概述

本文档整合了外贸出口报价系统的完整设计方案，包括高级功能设计、报价流程、工作流方案、数据库架构和API规范。该系统旨在解决传统报价流程中自动化计算不准确、需要手动复制信息给供应商、报价来回沟通效率低、无法追踪报价进度等问题。

## 2. 核心理念

### 2.1 传统方式的问题
- 自动计算不准确
- 需要手动复制信息给供应商
- 报价来回沟通效率低
- 无法追踪报价进度

### 2.2 新方案的优势
- **工作流驱动**：每项费用都是一个询价任务
- **供应商管理**：维护常用供应商联系方式
- **一键询价**：自动生成询价信息，快速发送
- **进度追踪**：实时查看哪些费用已报价，哪些待确认
- **历史记录**：保存所有报价历史，方便对比
- **智能推荐**：基于历史数据推荐最优供应商

## 3. 贸易条款与费用项

### 3.1 贸易条款类型
- **EXW**：仅产品成本与工厂内费用（无国内运费/报关/港杂/国际运费/保险/目的港）
- **FOB**：产品成本 + 包装 + 税费处理 + 国内段（国内运费/报关/港杂/单证/商检/银行），无"国际运费"和"保险"
- **CFR**：FOB + 国际运费
- **CIF**：CFR + 保险
- **DDP**：CIF + 目的港费用与进口税费

### 3.2 费用项类型（按条款自动裁剪）
- **国内段**：INLAND_FREIGHT, CUSTOMS_CLEARANCE, PORT_CHARGES, DOCUMENTATION, INSPECTION, BANK_FEES, PACKAGING, WAREHOUSING
- **国际段**：INTERNATIONAL_FREIGHT（CFR/CIF/DDP）、INSURANCE（CIF/DDP）
- **目的港段**（DDP）：DESTINATION_CHARGES, IMPORT_DUTY

## 4. 数据模型设计

### 4.1 核心模型

#### QuotationTemplate（报价模板）
```prisma
model QuotationTemplate {
  id                String          @id @default(cuid())
  quotationNumber   String          @unique
  customerId        String
  // 假设 Customer 表已存在，若无可后续补充
  
  tradeTerms        TradeTerms
  originPortId      String?
  destinationPortId String?
  shippingMethodId  String?
  originPort        OriginPort?      @relation(fields: [originPortId], references: [id])
  destinationPort   DestinationPort? @relation(fields: [destinationPortId], references: [id])
  shippingMethod    ShippingMethod?  @relation(fields: [shippingMethodId], references: [id])
  
  currency          String   @default("USD")
  quotationDate     DateTime @default(now())
  expiryDate        DateTime
  targetProfitRate  Float    @default(0.15)
  
  // 费用汇总与结果（JSON 字符串存储）
  costBreakdown     String?
  calculationResult String?
  
  status            QuotationStatus @default(INIT)
  
  items             QuotationItem[]
  requests          QuotationRequest[]
  
  createdBy         String?
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
}
```

#### QuotationItem（报价项）
```prisma
model QuotationItem {
  id              String    @id @default(cuid())
  quotationId     String
  quotation       QuotationTemplate @relation(fields: [quotationId], references: [id], onDelete: Cascade)
  
  productId       String
  productName     String
  hsCode          String?
  quantity        Int
  unitCostPrice   Float
  costPriceType   String   // INCLUDE_TAX / EXCLUDE_TAX
  packagingCost   Float?
  weight          Float?   // 单位重量 kg
  volume          Float?   // 单位体积 m³
  
  suggestedPrice  Float?
  finalPrice      Float?
  totalAmount     Float?
  profit          Float?
  profitRate      Float?
  
  allocatedCosts  String?  // JSON: 分摊费用
  
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
}
```

#### QuotationRequest（询价请求）
```prisma
model QuotationRequest {
  id                String              @id @default(cuid())
  quotationId       String
  quotation         QuotationTemplate   @relation(fields: [quotationId], references: [id], onDelete: Cascade)
  
  itemType          QuotationItemType
  itemName          String
  
  serviceProviderId String?
  serviceProvider   ServiceProvider?    @relation(fields: [serviceProviderId], references: [id])
  
  cargoInfo         String              // JSON: 货物详情与路由
  inquiryTemplate   String              // 文本模板
  status            RequestStatus       @default(PENDING)
  
  quotedPrice       Float?
  quotedCurrency    String?
  quotedAt          DateTime?
  validUntil        DateTime?
  quoteDetails      String?             // JSON 结构化明细
  quoteDocument     String?
  
  isAccepted        Boolean?            @default(false)
  acceptedAt        DateTime?
  rejectionReason   String?
  
  communications    QuotationCommunication[]
  
  createdBy         String?
  createdAt         DateTime            @default(now())
  updatedAt         DateTime            @updatedAt
  
  @@index([quotationId])
  @@index([serviceProviderId])
  @@index([status])
}
```

### 4.2 供应商管理体系

#### ServiceProvider（服务商）
```prisma
model ServiceProvider {
  id              String                @id @default(cuid())
  type            ServiceProviderType
  companyName     String
  companyName_en  String?
  shortName       String?
  serviceScope    String?
  coveragePorts   String?               // JSON 数组，覆盖港口 id 集合
  rating          Float?    @default(5)
  responseTime    Int?                  // 平均响应分钟
  reliability     Float?                // 0~1
  priceLevel      String?               // low/medium/high
  isPreferred     Boolean   @default(false)
  isActive        Boolean   @default(true)
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
  
  contacts        ServiceProviderContact[]
  requests        QuotationRequest[]
}
```

## 5. 工作流阶段与状态

### 5.1 状态机（统一）
INIT → INQUIRY_ONGOING → COST_READY → PRICED → QUOTED → CONVERTED

### 5.2 工作流阶段

#### 1) 基本信息（INIT）
- 输入：客户、产品/数量/重量/体积/HS、贸易条款、装运港、目的港、运输方式、币种、目标利润率、有效期
- 校验：字段完整性
- 贸易条款差异化初始化：生成费用项清单

#### 2) 询价中心（INQUIRY_ONGOING）
- 按费用项生成"询价请求"任务，推荐服务商与联系人
- 一键复制询价模板/打开邮件/复制微信号/打开 WhatsApp
- 录入供应商报价（金额、币种、有效期、备注、附件）、采纳报价
- 进度与提醒：发送后 24 小时未回复提醒；报价有效期 T-2 提醒

#### 3) 成本汇总与价格计算（COST_READY）
- 汇总"已采纳"费用 → 计算各条款总成本
- 目标利润率 → 反推总售价 → 分摊到产品（可选：按产品成本/重量/体积分摊）
- 多条款对比（EXW/FOB/CFR/CIF/DDP）

#### 4) 价格调整（PRICED）
- 产品级单价可调整，实时计算利润与利润率

#### 5) 生成报价单并发送（QUOTED）
- 生成 PDF（中/英），发送邮件（内置或外部邮件客户端）

#### 6) 转订单（CONVERTED）
- 客户接受后，一键转订单，继承关键字段

## 6. 询价模板示例

### 6.1 国内运费询价模板
```
【运输询价】
您好！需要询价以下货物的运输：

货物信息：
• 产品1：T恤，数量5000件
  - 单件重量：0.2kg，单件体积：0.001m³
  - 小计：1000kg，5m³
• 产品2：牛仔裤，数量2000件
  - 单件重量：0.5kg，单件体积：0.002m³
  - 小计：1000kg，4m³

总计：
• 总重量：2000kg
• 总体积：9m³
• 货物价值：约¥296,500

运输路线：
• 起点：[工厂地址]
• 终点：上海港
• 要求时效：[可选]

请提供：
1. 运输报价（含燃油费等）
2. 预计时效
3. 报价有效期
4. 是否含保险

报价单号：Q20240001
联系人：[您的姓名]
电话：[您的电话]

期待您的回复，谢谢！
```

### 6.2 报关费询价模板
```
【报关询价】
您好！需要报关服务报价：

货物信息：
• 品名：服装（T恤、牛仔裤）
• 数量：7000件
• 重量：2000kg
• 体积：9m³
• 货值：约¥296,500
• HS编码：
  - 61091000（T恤）5000件
  - 62034200（牛仔裤）2000件

出口信息：
• 出口港：上海港
• 目的地：美国洛杉矶
• 贸易方式：FOB
• 客户：ABC Trading Company

需要服务：
□ 报关服务
□ 商检服务
□ 原产地证（如需要）
□ 熏蒸证（如需要）

请提供：
1. 报关费用明细
2. 预计报关时长
3. 报价有效期

报价单号：Q20240001
期待您的回复！
```

### 6.3 国际运费询价模板
```
【国际海运询价】
您好！需要询价以下国际运输：

货物信息：
• 品名：Garments (T-shirts & Jeans)
• 件数：7000 pieces
• 总重：2000kg
• 总体积：9m³
• 计费重量：2000kg（取实重）

航线：
• 起运港：Shanghai, China
• 目的港：Los Angeles, USA
• 运输方式：Sea Freight - LCL（拼箱）

要求：
• 预计发货时间：[日期]
• 是否需要保险：是/否
• 是否需要目的港清关：否（FOB条款）

请提供：
1. 海运费报价（USD）
2. 燃油附加费
3. 操作费
4. 预计航程天数
5. 报价有效期

Quote Number: Q20240001
Contact: [Your Name]
Tel: [Your Phone]
Email: [Your Email]

Looking forward to your quote. Thank you!
```

## 7. API 概览

### 7.1 主要 API 路由
- ServiceProvider & Contact：CRUD、按类型筛选
- QuotationTemplate：CRUD、转订单、PDF、邮件
- QuotationRequest：创建/批量、发送（生成邮件模板或 mailto）、录入/采纳、沟通日志
- 计算：/api/quotations/calculate（汇总已采纳费用 → 成本 → 售价 → 分摊）

### 7.2 核心 API 详细说明

#### 计算报价 API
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

## 8. 界面与交互设计

### 8.1 报价创建工作流
```
报价流程：
第1步：基本信息（客户、产品、贸易条款）
    ↓
第2步：询价中心（各项费用批量询价）
    ↓
第3步：报价汇总（录入供应商报价）
    ↓
第4步：价格计算（自动计算并反推售价）
    ↓
第5步：价格调整（手动调整产品售价）
    ↓
第6步：生成报价单
```

### 8.2 询价中心界面
```
┌──────────────────────────────────────────────────────┐
│ 报价单 Q2024001 - 询价中心                  [保存] [下一步] │
├──────────────────────────────────────────────────────┤
│                                                              │
│ 📦 货物信息概览                                              │
│ ┌────────────────────────────────────────────────────────┐   │
│ │ • 产品：T恤 × 5000件，牛仔裤 × 2000件                  │   │
│ │ • 总重量：2,000 kg                                     │   │
│ │ • 总体积：9 m³                                         │   │
│ │ • 装运港：上海港                                       │   │
│ │ • 目的港：洛杉矶港                                     │   │
│ │ • 运输方式：海运（拼箱）                               │   │
│ └────────────────────────────────────────────────┘   │
│                                                              │
│ 💰 费用询价清单                                 [全部展开]   │
│                                                              │
│ ┌────────────────────────────────────────┐   │
│ │ 1. 国内运费（工厂→上海港）          [待询价]  [展开▼] │   │
│ └────────────────────────────────────────────────┘   │
│   供应商推荐（3家）：                        [查看更多▼]     │
│   ┌──────────────────────────────────────────────────────┐   │
│   │ ✓ 顺丰物流 ⭐4.8 | 响应快(15min) | ¥¥              │   │
│   │   📞 联系人：张经理 | 📱 13800138000                │   │
│   │   📧 zhang@sf.com | 💬 微信: sf_zhang               │   │
│   │   ┌──────────────────────────────────────────────┐   │   │
│   │   │ [📋 复制货物信息] [📞 拨打电话]               │   │   │
│   │   │ [📧 发送邮件] [💬 打开微信] [💬 WhatsApp]     │   │   │
│   │   └──────────────────────────────────────────────┘   │   │
│   │   已报价：¥1,200 (有效期: 2024-12-31) [采纳] [拒绝]│   │
│   └──────────────────────────────────────────────────────┘   │
│   ┌──────────────────────────────────────────────────────┐   │
│   │ □ 德邦物流 ⭐4.6 | 响应中(30min) | ¥               │   │
│   │   📞 联系人：李经理 | 📱 13900139000                │   │
│   │   📧 li@deppon.com | 💬 微信: deppon_li            │   │
│   │   ┌──────────────────────────────────────────────┐   │   │
│   │   │ [📋 复制货物信息] [📧 发送询价邮件]           │   │   │
│   │   └──────────────────────────────────────────────┘   │   │
│   │   状态：已发送 (2024-01-15 10:30) [待回复]          │   │
│   └──────────────────────────────────────────────────────┘   │
│   ┌──────────────────────────────────────────────────────┐   │
│   │ □ 安能物流 ⭐4.5 | 响应慢(60min) | ¥               │   │
│   │   📞 联系人：王经理 | 📱 13700137000                │   │
│   │   [📋 复制货物信息] [📧 发送邮件]                   │   │
│   │   状态：待询价                                       │   │
│   └──────────────────────────────────────────────────────┘   │
│   [+ 添加其他供应商] [手动输入价格]                         │
│                                                              │
│ ┌────────────────────────────────────────────────────────┐   │
│ │ 2. 报关费                               [已报价]  [▼]  │   │
│ └────────────────────────────────────────────────────────┘   │
│   已采纳：正信报关 | ¥500 | 联系人：赵经理              [√]│
│                                                              │
│ ┌────────────────────────────────────────┐   │
│ │ 3. 港杂费                               [待询价]  [▼]  │   │
│ └────────────────────────────────────────────────────────┘   │
│                                                              │
│ ┌────────────────────────────────────────────────┐   │
│ │ 4. 商检费                               [待询价]  [▼] │   │
│ └────────────────────────────────────────────────┘   │
│                                                              │
│ ┌────────────────────────────────────────────────┐   │
│ │ 5. 单证费（原产地证+熏蒸证）            [待询价]  [▼]  │   │
│ └────────────────────────────────────────────────┘   │
│                                                              │
│ ┌────────────────────────────────────────────────┐   │
│ │ 6. 国际运费（上海→洛杉矶）              [待询价]  [▼]  │   │
│ └────────────────────────────────────────────────┘   │
│   推荐货代（5家）：                          [查看全部▼]     │
│   • 中远海运 ⭐4.9 | 联系人：孙经理           [询价]         │
│   • 马士基 ⭐4.8 | 联系人：陈经理             [询价]         │
│   • 东方海外 ⭐4.7 | 联系人：周经理           [询价]         │
│                                                              │
│ ┌────────────────────────────────────────────────┐   │
│ │ 7. 保险费                               [待询价]  [▼]  │   │
│ └────────────────────────────────────────────────┘   │
│                                                              │
│ ┌────────────────────────────────────────────────┐   │
│ │ 8. 银行费用                             [待询价]  [▼]  │   │
│ └────────────────────────────────────────────────────────┘   │
│                                                              │
│ 📊 询价进度：8项中 2项已完成，6项待询价                     │
│ ┌────────────────────────────────────────────────┐   │
│ │ ████████░░░░░░░ 25%                 │   │
│ └────────────────────────────────────────────────┘   │
│                                                              │
│        [批量发送询价] [保存草稿] [完成询价，进入下一步→]    │
└──────────────────────────────────────────────────────┘
```

## 9. 实施计划与里程碑

### 9.1 阶段规划
- **阶段1（3天）：数据模型与种子**
  - 新建模型：User.role、ServiceProvider、ServiceProviderContact、HSCodeTaxRate、QuotationTemplate、QuotationItem、QuotationRequest、QuotationCommunication、DomesticCostTemplate
  - 初始化种子：常用服务商与联系人、HS 编码退税率、国内费用模板、示例港口与运输方式

- **阶段2（3天）：询价中心（单人版）**
  - 费用项面板、供应商推荐卡片、一键动作（复制模板、mailto、WhatsApp、微信指引）、报价录入/采纳、附件上传、进度条与提醒

- **阶段3（2天）：计算与价格**
  - 汇总费用 → 目标利润率反推 → 产品分摊；多条款对比；实时利润变化

- **阶段4（2天）：PDF 报价单与发送**
  - 中英文模板；发送邮件；发送记录

- **阶段5（可选 2天）：优化与报表**
  - 历史复用、审批阈值（如需要）、智能推荐优化、导出分析

## 10. 风险与控制

- **供应商响应慢**：SLA 提醒，多供应商并行询价
- **口径不一致**：询价模板标准化，字段结构化录入
- **人工录入易错**：必填校验、模板与历史复用、附件存档
- **条款差异遗漏**：工作流基于条款自动裁剪费用项与阶段

## 11. 核心计算逻辑

### 11.1 产品成本计算
```typescript
interface ProductCostDetail {
  products: {
    productId: string;
    productName: string;
    hsCode: string;
    quantity: number;
    
    // 成本分析
    unitCostPrice: number;      // 单位成本价
    costPriceType: 'INCLUDE_TAX' | 'EXCLUDE_TAX';
    packagingCost: number;      // 包装成本
    
    // 计算后
    excludeTaxPrice: number;    // 不含税单价
    totalExcludeTaxCost: number; // 总不含税成本
    totalWeight: number;        // 总重量
    totalVolume: number;        // 总体积
  }[];
  
  summary: {
    totalProductCost: number;   // 总产品成本（含税）
    totalExcludeTaxCost: number; // 总产品成本（不含税）
    totalWeight: number;         // 总重量
    totalVolume: number;         // 总体积
    chargeableWeight: number;    // 计费重量（考虑体积重）
  };
}

function calculateProductCosts(products: ProductInput[]): ProductCostDetail {
  const details = products.map(p => {
    // 1. 含税/不含税转换
    const excludeTaxPrice = p.costPriceType === 'INCLUDE_TAX' 
      ? p.unitCostPrice / 1.13 
      : p.unitCostPrice;
    
    // 2. 加上包装成本
    const totalUnitCost = excludeTaxPrice + (p.packagingCost || 0);
    
    // 3. 计算总成本
    const totalExcludeTaxCost = totalUnitCost * p.quantity;
    
    // 4. 计算重量和体积
    const totalWeight = p.weight * p.quantity;
    const totalVolume = p.volume * p.quantity;
    
    return {
      productId: p.productId,
      productName: p.productName,
      hsCode: p.hsCode,
      quantity: p.quantity,
      unitCostPrice: p.unitCostPrice,
      costPriceType: p.costPriceType,
      packagingCost: p.packagingCost || 0,
      excludeTaxPrice,
      totalExcludeTaxCost,
      totalWeight,
      totalVolume
    };
  });
  
  // 计算体积重（空运：体积m³ × 167，海运：体积m³ × 1000）
  const totalVolume = details.reduce((sum, d) => sum + d.totalVolume, 0);
  const totalWeight = details.reduce((sum, d) => sum + d.totalWeight, 0);
  const volumeWeight = totalVolume * 167; // 假设空运
  const chargeableWeight = Math.max(totalWeight, volumeWeight);
  
  return {
    products: details,
    summary: {
      totalProductCost: details.reduce((sum, d) => sum + (d.unitCostPrice + d.packagingCost) * d.quantity, 0),
      totalExcludeTaxCost: details.reduce((sum, d) => sum + d.totalExcludeTaxCost, 0),
      totalWeight,
      totalVolume,
      chargeableWeight
    }
  };
}
```

### 11.2 税费计算（含退税）
```typescript
interface TaxCalculationResult {
  products: {
    productId: string;
    hsCode: string;
    vatRate: number;           // 增值税率
    taxRefundRate: number;     // 退税率
    taxAmount: number;         // 应缴税额
    refundAmount: number;      // 可退税额
    netTaxCost: number;        // 净税费成本
 }[];
  
  summary: {
    totalVAT: number;          // 总增值税
    totalRefund: number;       // 总退税额
    netTaxCost: number;        // 净税费成本
 };
}

async function calculateTaxes(
  productCosts: ProductCostDetail, 
  hsCodeLookup: (hsCode: string) => Promise<HSCodeTaxRate>
): Promise<TaxCalculationResult> {
  
  const productTaxes = await Promise.all(
    productCosts.products.map(async (p) => {
      // 1. 查询HS编码对应的税率
      const taxRate = await hsCodeLookup(p.hsCode);
      const vatRate = taxRate?.vatRate || 0.13;
      const refundRate = taxRate?.exportTaxRefundRate || 0.13;
      
      // 2. 计算税额
      let taxAmount = 0;
      if (p.costPriceType === 'INCLUDE_TAX') {
        // 含税价，提取税额
        taxAmount = p.unitCostPrice * p.quantity - p.totalExcludeTaxCost;
      } else {
        // 不含税价，计算税额
        taxAmount = p.totalExcludeTaxCost * vatRate;
      }
      
      // 3. 计算退税额
      const refundAmount = p.totalExcludeTaxCost * refundRate;
      
      // 4. 净税费成本
      const netTaxCost = taxAmount - refundAmount;
      
      return {
        productId: p.productId,
        hsCode: p.hsCode,
        vatRate,
        taxRefundRate: refundRate,
        taxAmount,
        refundAmount,
        netTaxCost
      };
    })
  );
  
  return {
    products: productTaxes,
    summary: {
      totalVAT: productTaxes.reduce((sum, t) => sum + t.taxAmount, 0),
      totalRefund: productTaxes.reduce((sum, t) => sum + t.refundAmount, 0),
      netTaxCost: productTaxes.reduce((sum, t) => sum + t.netTaxCost, 0)
    }
  };
}
```

## 12. 成本分解示例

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
│ ─────────────────────────  │
│ FOB 报价：$xxx                      │
│ 单价：$xx.xx/件                     │
└─────────────────────────────────────┘
```

## 13. 总结

该外贸出口报价系统通过工作流驱动的方式，实现了真实供应商询价与成本计算的有机结合。系统强调"真实费用优先、自动估算为辅"，并支持不同贸易条款的差异化工作流与成本项。通过供应商管理、询价中心、成本汇总与价格计算等功能模块，实现了完整的报价流程管理，提高了报价效率和准确性。