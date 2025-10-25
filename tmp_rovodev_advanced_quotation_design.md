# 外贸出口报价系统 - 完整设计方案

## 一、核心需求分析

### 1.1 输入要素
- ✅ **客户信息**：国家、地址、偏好货币
- ✅ **产品信息**：SKU、数量、重量、体积、HS编码
- ✅ **贸易条款**：FOB / CIF / CFR / EXW / DDP / DDU
- ✅ **港口信息**：装运港、目的港（用于计算距离和运费）
- ✅ **运输方式**：海运（整柜/拼箱）、空运
- ✅ **期望利润率**：用户设定的目标利润率

### 1.2 计算要素
1. **产品成本计算**
   - 含税价 / 不含税价转换
   - 包装费用
   - 总重量、总体积

2. **税费计算**（基于HS编码）
   - 增值税（VAT）：默认13%
   - 出口退税率：根据HS编码查询（9%-13%）
   - 净税费成本

3. **国内段费用**
   - 国内运费（工厂到港口）
   - 报关费用
   - 港杂费（装卸、堆存）
   - 单证费（原产地证、熏蒸证等）
   - 商检费
   - 银行费用

4. **国际段费用**（FOB不含，CIF包含）
   - 国际运费：根据重量/体积、起运港、目的港、运输方式计算
   - 保险费：(FOB + 运费) × 110% × 保险费率
   - 目的港费用（DDP需要）

5. **利润计算**
   - 反推售价 = 总成本 / (1 - 目标利润率)
   - 或：售价 = 总成本 × (1 + 利润率)

### 1.3 输出结果
- ✅ **每个产品的建议售价**（可单独修改）
- ✅ **详细的成本分解表**
- ✅ **利润分析**
- ✅ **多贸易条款对比**（FOB vs CIF vs DDP）
- ✅ **专业报价单PDF**（中英文）

---

## 二、数据模型设计

### 2.1 核心模型扩展

#### A. Product 模型（已有，需确保）
```prisma
model Product {
  id            String      @id @default(cuid())
  sku           String      @unique
  name          String
  name_en       String
  hsCode        String?     // ✅ 已有：HS编码（用于退税率查询）
  weight        Float?      // ✅ 已有：单位重量(kg)
  volume        Float?      // ✅ 已有：单位体积(m³)
  costPrice     Float       // ✅ 已有：成本价
  costPriceType CostPriceType // ✅ 已有：含税/不含税
  packagingCost Float?      // 新增：包装成本
  // ... 其他字段
}
```

#### B. HSCodeTaxRate 模型（新增）
**用途**：存储HS编码对应的退税率
```prisma
model HSCodeTaxRate {
  id            String   @id @default(cuid())
  hsCode        String   @unique
  description   String?          // 商品描述
  description_en String?
  vatRate       Float    @default(0.13)  // 增值税率
  exportTaxRefundRate Float @default(0.13) // 出口退税率
  importDutyRate Float?   // 进口关税率（用于DDP）
  isActive      Boolean  @default(true)
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  
  @@index([hsCode])
}
```

#### C. QuotationTemplate 模型（新增）
**用途**：保存报价草稿和历史
```prisma
model QuotationTemplate {
  id                String   @id @default(cuid())
  quotationNumber   String   @unique     // Q20240001
  customerId        String
  customer          Customer @relation(fields: [customerId], references: [id])
  
  // 贸易信息
  tradeTerms        TradeTerms
  originPortId      String
  destinationPortId String
  shippingMethodId  String
  originPort        OriginPort      @relation(fields: [originPortId], references: [id])
  destinationPort   DestinationPort @relation(fields: [destinationPortId], references: [id])
  shippingMethod    ShippingMethod  @relation(fields: [shippingMethodId], references: [id])
  
  // 基本信息
  currency          String   @default("USD")
  quotationDate     DateTime @default(now())
  expiryDate        DateTime
  
  // 计算参数
  targetProfitRate  Float    @default(0.15)    // 目标利润率
  domesticFreight   Float?   // 国内运费
  customsClearance  Float?   // 报关费
  portCharges       Float?   // 港杂费
  documentation     Float?   // 单证费
  inspection        Float?   // 商检费
  bankFees          Float?   // 银行费用
  
  // 计算结果（JSON格式存储）
  costBreakdown     String?  // 详细成本分解
  calculationResult String?  // 计算结果
  
  // 状态
  status            QuotationStatus @default(DRAFT)
  
  // 产品明细
  items             QuotationItem[]
  
  // 转换
  convertedOrderId  String?  // 转为订单的ID
  
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
  createdBy         String?
}

enum QuotationStatus {
  DRAFT       // 草稿
  CALCULATED  // 已计算
  SENT        // 已发送
  ACCEPTED    // 客户接受
  REJECTED    // 客户拒绝
  EXPIRED     // 已过期
  CONVERTED   // 已转订单
}
```

#### D. QuotationItem 模型（新增）
```prisma
model QuotationItem {
  id              String    @id @default(cuid())
  quotationId     String
  quotation       QuotationTemplate @relation(fields: [quotationId], references: [id], onDelete: Cascade)
  
  productId       String
  product         Product   @relation(fields: [productId], references: [id])
  
  quantity        Int
  
  // 成本信息
  unitCostPrice   Float     // 单位成本
  packagingCost   Float     // 包装成本
  
  // 计算出的建议售价
  suggestedPrice  Float     // 系统计算的建议售价
  
  // 用户可修改的最终售价
  finalPrice      Float     // 最终售价（用户可修改）
  
  // 产品维度的费用分摊
  allocatedCosts  String?   // JSON: 分摊的各项费用
  
  totalAmount     Float     // 小计
  profit          Float     // 利润额
  profitRate      Float     // 利润率
  
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
}
```

#### E. ShippingRate 模型（已有，确认字段）
```prisma
model ShippingRate {
  id                String          @id @default(cuid())
  originPortId      String
  destinationPortId String
  shippingMethodId  String
  containerType     ContainerType   // LCL/FCL_20FT/FCL_40FT/AIR_CARGO
  
  // 运费计算
  baseRate          Float           // 基础运价
  fuelSurcharge     Float           // 燃油附加费
  handlingFee       Float           // 操作费
  weightLimit       Float           // 重量限制(kg)
  volumeLimit       Float           // 体积限制(m³)
  
  currency          String          @default("USD")
  validFrom         DateTime
  validTo           DateTime
  isActive          Boolean         @default(true)
  
  // ... 关系字段
}
```

#### F. DomesticCostTemplate 模型（新增）
**用途**：存储国内段费用模板
```prisma
model DomesticCostTemplate {
  id                String   @id @default(cuid())
  name              String
  description       String?
  
  // 默认费用（人民币）
  inlandFreight     Float    @default(0)   // 国内运费
  customsClearance  Float    @default(500) // 报关费
  portCharges       Float    @default(300) // 港杂费
  documentation     Float    @default(100) // 单证费
  inspection        Float    @default(200) // 商检费
  bankFees          Float    @default(200) // 银行费用
  
  isDefault         Boolean  @default(false)
  isActive          Boolean  @default(true)
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
}
```

---

## 三、核心计算引擎

### 3.1 QuotationCalculationService

**主要方法：**

```typescript
class QuotationCalculationService {
  
  /**
   * 主计算方法：根据目标利润率反推售价
   */
  async calculateQuotation(input: QuotationInput): Promise<QuotationResult>
  
  /**
   * 步骤1: 计算产品成本
   */
  calculateProductCosts(products: ProductInput[]): ProductCostDetail
  
  /**
   * 步骤2: 查询HS编码退税率
   */
  async getHSCodeTaxRate(hsCode: string): Promise<TaxRateInfo>
  
  /**
   * 步骤3: 计算税费（含税/不含税转换 + 退税）
   */
  calculateTaxes(productCosts: ProductCostDetail, taxRates: TaxRateInfo[]): TaxCalculationResult
  
  /**
   * 步骤4: 计算国内段费用
   */
  calculateDomesticCosts(params: DomesticCostParams): DomesticCostResult
  
  /**
   * 步骤5: 计算国际运费（基于重量/体积和距离）
   */
  async calculateInternationalFreight(params: FreightParams): Promise<FreightResult>
  
  /**
   * 步骤6: 计算保险费（仅CIF）
   */
  calculateInsurance(fobValue: number, freight: number, insuranceRate: number): number
  
  /**
   * 步骤7: 根据不同贸易条款计算总成本
   */
  calculateTotalCost(breakdown: CostBreakdown, tradeTerms: TradeTerms): number
  
  /**
   * 步骤8: 根据目标利润率反推售价
   */
  calculateSellingPrice(totalCost: number, targetProfitRate: number): SellingPriceResult
  
  /**
   * 步骤9: 将费用分摊到每个产品
   */
  allocateCostsToProducts(products: ProductInput[], totalCosts: CostBreakdown): ProductPricing[]
  
  /**
   * 重新计算（用户修改价格后）
   */
  recalculateWithCustomPrices(quotationId: string, customPrices: CustomPrice[]): QuotationResult
}
```

### 3.2 详细计算逻辑

#### A. 产品成本计算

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

#### B. 税费计算（含退税）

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

#### C. 国际运费计算（考虑重量、体积、距离）

```typescript
interface FreightResult {
  baseFreight: number;       // 基础运费
  fuelSurcharge: number;     // 燃油附加费
  handlingFee: number;       // 操作费
  totalFreight: number;      // 总运费
  currency: string;
  shippingMethod: string;
  containerType?: string;
  
  // 计算依据
  chargeableWeight: number;  // 计费重量
  actualWeight: number;      // 实际重量
  volumeWeight: number;      // 体积重
  distance: number;          // 运输距离(km)
}

async function calculateInternationalFreight(params: {
  originPortId: string;
  destinationPortId: string;
  shippingMethodId: string;
  totalWeight: number;
  totalVolume: number;
  containerType?: ContainerType;
}): Promise<FreightResult> {
  
  // 1. 查询运价
  const shippingRate = await prisma.shippingRate.findFirst({
    where: {
      originPortId: params.originPortId,
      destinationPortId: params.destinationPortId,
      shippingMethodId: params.shippingMethodId,
      containerType: params.containerType || 'LCL',
      isActive: true,
      validFrom: { lte: new Date() },
      validTo: { gte: new Date() }
    },
    include: {
      originPort: true,
      destinationPort: true,
      shippingMethod: true
    }
  });
  
  if (!shippingRate) {
    throw new Error('未找到适用的运价');
  }
  
  // 2. 计算体积重（海运 1m³=1000kg，空运 1m³=167kg）
  const isAir = shippingRate.shippingMethod.name.includes('空运');
  const volumeWeight = params.totalVolume * (isAir ? 167 : 1000);
  const chargeableWeight = Math.max(params.totalWeight, volumeWeight);
  
  // 3. 计算距离（使用港口经纬度）
  const distance = calculateDistance(
    shippingRate.originPort.latitude!,
    shippingRate.originPort.longitude!,
    shippingRate.destinationPort.latitude!,
    shippingRate.destinationPort.longitude!
  );
  
  // 4. 计算运费
  // 整柜：固定价格
  // 拼箱/空运：按重量或体积计费
  let baseFreight = 0;
  if (params.containerType?.startsWith('FCL')) {
    baseFreight = shippingRate.baseRate;
  } else {
    // 拼箱/空运按重量计费
    baseFreight = shippingRate.baseRate * chargeableWeight;
  }
  
  const fuelSurcharge = shippingRate.fuelSurcharge;
  const handlingFee = shippingRate.handlingFee;
  const totalFreight = baseFreight + fuelSurcharge + handlingFee;
  
  return {
    baseFreight,
    fuelSurcharge,
    handlingFee,
    totalFreight,
    currency: shippingRate.currency,
    shippingMethod: shippingRate.shippingMethod.name,
    containerType: params.containerType,
    chargeableWeight,
    actualWeight: params.totalWeight,
    volumeWeight,
    distance
  };
}

// 计算两点之间的距离（Haversine公式）
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // 地球半径(km)
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

function toRad(degrees: number): number {
  return degrees * Math.PI / 180;
}
```

#### D. 不同贸易条款的成本计算

```typescript
interface CostBreakdown {
  // 产品成本
  productCost: number;           // 产品成本（不含税）
  packagingCost: number;         // 包装成本
  
  // 税费
  vatAmount: number;             // 增值税
  taxRefund: number;             // 退税
  netTaxCost: number;            // 净税费
  
  // 国内段
  domesticFreight: number;       // 国内运费
  customsClearance: number;      // 报关费
  portCharges: number;           // 港杂费
  documentation: number;         // 单证费
  inspection: number;            // 商检费
  bankFees: number;              // 银行费用
  domesticTotal: number;         // 国内段小计
  
  // 国际段
  internationalFreight: number;  // 国际运费
  insurance: number;             // 保险费
  internationalTotal: number;    // 国际段小计
  
  // 目的港费用（DDP需要）
  destinationCharges: number;    // 目的港费用
  importDuty: number;            // 进口关税
  destinationTotal: number;      // 目的港小计
  
  // 汇率
  exchangeRate: number;
  currency: string;
}

function calculateTotalCostByTradeTerms(
  breakdown: CostBreakdown, 
  tradeTerms: TradeTerms
): number {
  
  // 基础成本（所有贸易条款都包含）
  let totalCost = 
    breakdown.productCost + 
    breakdown.packagingCost + 
    breakdown.netTaxCost + 
    breakdown.domesticTotal;
  
  switch (tradeTerms) {
    case 'EXW':
      // EXW：仅产品成本（不含国内运输）
      totalCost = breakdown.productCost + breakdown.packagingCost + breakdown.netTaxCost;
      break;
      
    case 'FOB':
      // FOB：产品 + 税费 + 国内段（到装运港）
      // 已经是totalCost
      break;
      
    case 'CFR':
      // CFR = FOB + 国际运费
      totalCost += breakdown.internationalFreight;
      break;
      
    case 'CIF':
      // CIF = FOB + 国际运费 + 保险
      totalCost += breakdown.internationalFreight + breakdown.insurance;
      break;
      
    case 'DDP':
      // DDP = CIF + 目的港费用 + 进口关税
      totalCost += breakdown.internationalTotal + breakdown.destinationTotal;
      break;
  }
  
  // 转换为目标货币
  return totalCost / breakdown.exchangeRate;
}
```

#### E. 根据目标利润率反推售价

```typescript
interface SellingPriceResult {
  totalCost: number;             // 总成本
  targetProfitRate: number;      // 目标利润率
  profitAmount: number;          // 利润金额
  sellingPrice: number;          // 售价
  
  // 按产品分解
  productPricing: {
    productId: string;
    productName: string;
    quantity: number;
    allocatedCost: number;      // 分摊到该产品的总成本
    suggestedUnitPrice: number; // 建议单价
    suggestedTotalPrice: number; // 建议总价
    unitProfit: number;         // 单位利润
    profitRate: number;         // 利润率
  }[];
}

function calculateSellingPrice(
  totalCost: number,
  targetProfitRate: number,
  products: ProductCostDetail['products'],
  breakdown: CostBreakdown
): SellingPriceResult {
  
  // 1. 计算总售价
  const sellingPrice = totalCost / (1 - targetProfitRate);
  const profitAmount = sellingPrice - totalCost;
  
  // 2. 按产品成本比例分摊总成本
  const totalProductCost = products.reduce((sum, p) => sum + p.totalExcludeTaxCost, 0);
  
  const productPricing = products.map(p => {
    // 该产品占总产品成本的比例
    const costRatio = p.totalExcludeTaxCost / totalProductCost;
    
    // 分摊到该产品的总成本
    const allocatedCost = totalCost * costRatio;
    
    // 分摊到该产品的售价
    const allocatedPrice = sellingPrice * costRatio;
    
    // 单位价格
    const suggestedUnitPrice = allocatedPrice / p.quantity;
    
    // 单位利润
    const unitProfit = suggestedUnitPrice - (allocatedCost / p.quantity);
    
    return {
      productId: p.productId,
      productName: p.productName,
      quantity: p.quantity,
      allocatedCost,
      suggestedUnitPrice,
      suggestedTotalPrice: allocatedPrice,
      unitProfit,
      profitRate: (unitProfit / suggestedUnitPrice) * 100
    };
  });
  
  return {
    totalCost,
    targetProfitRate,
    profitAmount,
    sellingPrice,
    productPricing
  };
}
```

#### F. 用户修改价格后重新计算

```typescript
interface CustomPrice {
  productId: string;
  customUnitPrice: number;  // 用户修改的单价
}

async function recalculateWithCustomPrices(
  quotationId: string,
  customPrices: CustomPrice[]
): Promise<QuotationResult> {
  
  // 1. 获取原始报价数据
  const quotation = await prisma.quotationTemplate.findUnique({
    where: { id: quotationId },
    include: { items: true }
  });
  
  if (!quotation) throw new Error('报价不存在');
  
  const breakdown = JSON.parse(quotation.costBreakdown!);
  const totalCost = calculateTotalCostByTradeTerms(breakdown, quotation.tradeTerms);
  
  // 2. 计算新的总售价
  let newTotalSellingPrice = 0;
  const updatedItems = quotation.items.map(item => {
    const customPrice = customPrices.find(cp => cp.productId === item.productId);
    const finalPrice = customPrice?.customUnitPrice || item.finalPrice;
    const totalPrice = finalPrice * item.quantity;
    
    newTotalSellingPrice += totalPrice;
    
    return {
      ...item,
      finalPrice,
      totalAmount: totalPrice
    };
  });
  
  // 3. 计算新的利润和利润率
  const newProfit = newTotalSellingPrice - totalCost;
  const newProfitRate = (newProfit / newTotalSellingPrice) * 100;
  
  // 4. 更新数据库
  await prisma.quotationTemplate.update({
    where: { id: quotationId },
    data: {
      calculationResult: JSON.stringify({
        totalCost,
        totalSellingPrice: newTotalSellingPrice,
        profit: newProfit,
        profitRate: newProfitRate
      })
    }
  });
  
  // 5. 更新每个产品项
  for (const item of updatedItems) {
    await prisma.quotationItem.update({
      where: { id: item.id },
      data: {
        finalPrice: item.finalPrice,
        totalAmount: item.totalAmount,
        profit: item.totalAmount - (item.allocatedCosts ? JSON.parse(item.allocatedCosts).total : 0),
        profitRate: ((item.finalPrice - item.unitCostPrice) / item.finalPrice) * 100
      }
    });
  }
  
  return {
    success: true,
    data: {
      totalCost,
      totalSellingPrice: newTotalSellingPrice,
      profit: newProfit,
      profitRate: newProfitRate,
      items: updatedItems
    }
  };
}
```

---

## 四、完整计算流程示例

### 4.1 输入数据示例

```typescript
const quotationInput: QuotationInput = {
  customerId: "customer_001",
  
  products: [
    {
      productId: "prod_001",
      productName: "T恤",
      hsCode: "61091000",        // T恤的HS编码
      quantity: 5000,
      unitCostPrice: 25,         // ¥25/件
      costPriceType: "INCLUDE_TAX",
      packagingCost: 1.5,        // ¥1.5/件
      weight: 0.2,               // 0.2kg/件
      volume: 0.001              // 0.001m³/件
    },
    {
      productId: "prod_002",
      productName: "牛仔裤",
      hsCode: "62034200",
      quantity: 2000,
      unitCostPrice: 80,
      costPriceType: "EXCLUDE_TAX",
      packagingCost: 2,
      weight: 0.5,
      volume: 0.002
    }
  ],
  
  tradeTerms: "FOB",
  originPortId: "port_shanghai",
  destinationPortId: "port_losangeles",
  shippingMethodId: "shipping_sea",
  
  targetProfitRate: 0.15,       // 15%利润率
  
  currency: "USD",
  expiryDate: new Date("2024-12-31"),
  
  domesticCosts: {
    inlandFreight: 1000,        // ¥1000
    customsClearance: 500,
    portCharges: 300,
    documentation: 100,
    inspection: 200,
    bankFees: 200
  }
};
```

### 4.2 计算过程和结果

```typescript
// 执行计算
const result = await QuotationCalculationService.calculate(quotationInput);

// 计算结果示例
{
  success: true,
  quotationNumber: "Q20240001",
  
  // 成本分解
  costBreakdown: {
    // 产品成本明细
    products: [
      {
        productId: "prod_001",
        productName: "T恤",
        hsCode: "61091000",
        quantity: 5000,
        
        // 成本
        unitCostPrice: 25,                    // ¥25/件（含税）
        packagingCost: 1.5,                   // ¥1.5/件
        excludeTaxPrice: 22.12,               // ¥22.12/件（不含税）
        totalExcludeTaxCost: 110619.47,       // ¥110,619.47
        totalWeight: 1000,                    // 1000kg
        totalVolume: 5,                       // 5m³
        
        // 税费
        vatRate: 0.13,
        taxRefundRate: 0.13,
        taxAmount: 14380.53,                  // ¥14,380.53
        refundAmount: 14380.53,               // ¥14,380.53
        netTaxCost: 0                         // ¥0
      },
      {
        productId: "prod_002",
        productName: "牛仔裤",
        hsCode: "62034200",
        quantity: 2000,
        
        unitCostPrice: 80,                    // ¥80/件（不含税）
        packagingCost: 2,                     // ¥2/件
        excludeTaxPrice: 80,
        totalExcludeTaxCost: 164000,          // ¥164,000
        totalWeight: 1000,                    // 1000kg
        totalVolume: 4,                       // 4m³
        
        vatRate: 0.13,
        taxRefundRate: 0.09,                  // 牛仔裤退税率可能不同
        taxAmount: 21320,                     // ¥21,320
        refundAmount: 14760,                  // ¥14,760
        netTaxCost: 6560                      // ¥6,560
      }
    ],
    
    // 汇总
    summary: {
      // 产品成本
      totalProductCost: 274619.47,            // ¥274,619.47（不含税）
      totalWeight: 2000,                      // 2000kg
      totalVolume: 9,                         // 9m³
      chargeableWeight: 2000,                 // 计费重量2000kg（海运取实重）
      
      // 税费
      totalVAT: 35700.53,                     // ¥35,700.53
      totalRefund: 29140.53,                  // ¥29,140.53
      netTaxCost: 6560,                       // ¥6,560
      
      // 国内段费用
      domesticFreight: 1000,
      customsClearance: 500,
      portCharges: 300,
      documentation: 100,
      inspection: 200,
      bankFees: 200,
      domesticTotal: 2300,                    // ¥2,300
      
      // FOB总成本（人民币）
      totalCostCNY: 283479.47,                // ¥283,479.47
      
      // 汇率转换
      exchangeRate: 7.2,
      
      // FOB总成本（美元）
      totalCostUSD: 39372.15,                 // $39,372.15
      
      // 目标利润率15%
      targetProfitRate: 0.15,
      
      // 反推售价
      sellingPriceUSD: 46320.18,              // $46,320.18
      profitAmountUSD: 6948.03,               // $6,948.03
      actualProfitRate: 0.15                  // 15%
    }
  },
  
  // 产品定价明细
  productPricing: [
    {
      productId: "prod_001",
      productName: "T恤",
      quantity: 5000,
      
      // 成本分摊
      allocatedCost: 15833.66,                // $15,833.66（占总成本40.2%）
      allocatedCostPerUnit: 3.17,             // $3.17/件
      
      // 建议售价
      suggestedUnitPrice: 3.73,               // $3.73/件
      suggestedTotalPrice: 18620.09,          // $18,620.09
      
      // 利润
      unitProfit: 0.56,                       // $0.56/件
      profitRate: 15.0                        // 15%
    },
    {
      productId: "prod_002",
      productName: "牛仔裤",
      quantity: 2000,
      
      allocatedCost: 23538.49,                // $23,538.49（占总成本59.8%）
      allocatedCostPerUnit: 11.77,            // $11.77/件
      
      suggestedUnitPrice: 13.85,              // $13.85/件
      suggestedTotalPrice: 27700.09,          // $27,700.09
      
      unitProfit: 2.08,                       // $2.08/件
      profitRate: 15.0                        // 15%
    }
  ],
  
  // 不同贸易条款对比
  tradeTermsComparison: {
    EXW: {
      totalCost: 38816.87,                    // $38,816.87
      sellingPrice: 45666.91,                 // $45,666.91
      profitRate: 0.15
    },
    FOB: {
      totalCost: 39372.15,                    // $39,372.15
      sellingPrice: 46320.18,
      profitRate: 0.15
    },
    CFR: {
      totalCost: 44372.15,                    // 假设国际运费$5000
      sellingPrice: 52202.53,
      profitRate: 0.15
    },
    CIF: {
      totalCost: 44927.56,                    // CFR + 保险$555.41
      sellingPrice: 52855.95,
      profitRate: 0.15
    },
    DDP: {
      totalCost: 52927.56,                    // CIF + 目的港$8000
      sellingPrice: 62267.72,
      profitRate: 0.15
    }
  }
}
```

---

## 五、前端UI设计

### 5.1 页面路由结构

```
/quotations
├── /                    - 报价列表页
├── /create              - 创建报价页（多步骤向导）
├── /[id]                - 查看报价详情
├── /[id]/edit           - 编辑报价
└── /[id]/compare        - 多贸易条款对比
```

### 5.2 创建报价页面（分步向导）

#### 步骤1: 基本信息

```
┌────────────────────────────────────────────────────────────┐
│ 创建报价 - 步骤 1/4：基本信息          [保存草稿] [下一步] │
├────────────────────────────────────────────────────────────┤
│                                                            │
│ 📋 基本信息                                                │
│ ┌────────────────────────────────────────────────────────┐ │
│ │ 客户选择 *                                             │ │
│ │ ┌────────────────────────────────────────────────────┐ │ │
│ │ │ 🔍 搜索客户...                      [+ 新建客户]   │ │ │
│ │ └────────────────────────────────────────────────────┘ │ │
│ │                                                        │ │
│ │ 已选择：                                               │ │
│ │ ┌────────────────────────────────────────────────────┐ │ │
│ │ │ 🏢 ABC Trading Company                             │ │ │
│ │ │ 📍 美国洛杉矶                                      │ │ │
│ │ │ 💰 偏好货币：USD                                   │ │ │
│ │ └────────────────────────────────────────────────────┘ │ │
│ │                                                        │ │
│ │ 贸易条款 *          [FOB ▼]                           │ │
│ │ 报价货币 *          [USD ▼]                           │ │
│ │ 报价有效期 *        [📅 2024-12-31]                   │ │
│ │ 目标利润率 *        [15] %                            │ │
│ └────────────────────────────────────────────────────────┘ │
│                                                            │
│                                    [下一步：选择产品 →]    │
└────────────────────────────────────────────────────────────┘
```

#### 步骤2: 选择产品

```
┌────────────────────────────────────────────────────────────┐
│ 创建报价 - 步骤 2/4：选择产品          [保存草稿] [下一步] │
├────────────────────────────────────────────────────────────┤
│                                                            │
│ 🛍️ 产品选择                                               │
│ ┌────────────────────────────────────────────────────────┐ │
│ │ 🔍 搜索产品...  分类：[全部 ▼]         [+ 添加产品]   │ │
│ └────────────────────────────────────────────────────────┘ │
│                                                            │
│ 已选产品：                                                 │
│                                                            │
│ ┌────────────────────────────────────────────────────────┐ │
│ │ 1. T恤 (SKU-001)                              [删除]   │ │
│ │    HS编码: 61091000 | 成本: ¥25.00/件(含税)           │ │
│ │    重量: 0.2kg | 体积: 0.001m³                         │ │
│ │                                                        │ │
│ │    数量：[5000] 件                                     │ │
│ │    包装成本：[1.5] 元/件                               │ │
│ │    ───────────────────────────────────────────        │ │
│ │    小计成本：¥132,500  重量：1000kg  体积：5m³        │ │
│ └────────────────────────────────────────────────────────┘ │
│                                                            │
│ ┌────────────────────────────────────────────────────────┐ │
│ │ 2. 牛仔裤 (SKU-002)                           [删除]   │ │
│ │    HS编码: 62034200 | 成本: ¥80.00/件(不含税)         │ │
│ │    重量: 0.5kg | 体积: 0.002m³                         │ │
│ │                                                        │ │
│ │    数量：[2000] 件                                     │ │
│ │    包装成本：[2.0] 元/件                               │ │
│ │    ───────────────────────────────────────────        │ │
│ │    小计成本：¥164,000  重量：1000kg  体积：4m³        │ │
│ └────────────────────────────────────────────────────────┘ │
│                                                            │
│ 汇总统计：                                                 │
│ • 总产品成本：¥296,500                                     │
│ • 总重量：2,000 kg                                         │
│ • 总体积：9 m³                                             │
│ • 计费重量：2,000 kg（海运取实重）                        │
│                                                            │
│              [← 上一步]          [下一步：运输信息 →]     │
└────────────────────────────────────────────────────────────┘
```

#### 步骤3: 运输和费用

```
┌────────────────────────────────────────────────────────────┐
│ 创建报价 - 步骤 3/4：运输与费用        [保存草稿] [下一步] │
├────────────────────────────────────────────────────────────┤
│                                                            │
│ 🚢 运输信息                                                │
│ ┌────────────────────────────────────────────────────────┐ │
│ │ 装运港 *         [上海港 ▼]                            │ │
│ │ 目的港 *         [洛杉矶港 ▼]                          │ │
│ │ 运输方式 *       [海运-拼箱(LCL) ▼]                    │ │
│ │ 集装箱类型       [LCL ▼]                               │ │
│ │                                                        │ │
│ │ 💡 预估信息：                                          │ │
│ │    • 运输距离：~9,800 km                              │ │
│ │    • 预估运费：$5,000（基于当前运价）                 │ │
│ │    • 运输时效：15-20天                                │ │
│ └────────────────────────────────────────────────────────┘ │
│                                                            │
│ 💰 国内段费用（人民币）                  [使用默认值]     │
│ ┌────────────────────────────────────────────────────────┐ │
│ │ 国内运费         [1000] 元   （工厂→港口）            │ │
│ │ 报关费用         [500]  元                             │ │
│ │ 港杂费           [300]  元                             │ │
│ │ 单证费           [100]  元                             │ │
│ │ 商检费           [200]  元                             │ │
│ │ 银行费用         [200]  元                             │ │
│ │ ─────────────────────────────────────────────         │ │
│ │ 小计：           ¥2,300                                │ │
│ └────────────────────────────────────────────────────────┘ │
│                                                            │
│ 💡 提示：系统将根据HS编码自动查询退税率                   │
│                                                            │
│              [← 上一步]          [计算报价 →]             │
└────────────────────────────────────────────────────────────┘
```

#### 步骤4: 查看结果并调整

```
┌────────────────────────────────────────────────────────────┐
│ 报价计算结果              [PDF] [邮件] [保存] [转为订单]  │
├────────────────────────────────────────────────────────────┤
│                                                            │
│ 📊 成本分解详情                         [展开全部] [折叠] │
│                                                            │
│ ┌────────────────────────────────────────────────────────┐ │
│ │ 💵 总览                                                │ │
│ │ ┌──────────────────────────────────────────────────┐   │ │
│ │ │ FOB上海 总报价：$46,320.18                       │   │ │
│ │ │ 总成本：$39,372.15  |  利润：$6,948.03 (15%)    │   │ │
│ │ └──────────────────────────────────────────────────┘   │ │
│ └────────────────────────────────────────────────────────┘ │
│                                                            │
│ ┌────────────────────────────────────────────────────────┐ │
│ │ 📦 产品成本明细                                        │ │
│ │                                                        │ │
│ │ T恤 × 5000件                                           │ │
│ │ • 成本价：¥25.00/件 (含税)                            │ │
│ │ • 不含税：¥22.12/件                                   │ │
│ │ • 包装费：¥1.50/件                                    │ │
│ │ • HS编码：61091000（退税率13%）                       │ │
│ │ • 小计：¥132,500 → $18,402.78                         │ │
│ │                                                        │ │
│ │ 牛仔裤 × 2000件                                        │ │
│ │ • 成本价：¥80.00/件 (不含税)                          │ │
│ │ • 包装费：¥2.00/件                                    │ │
│ │ • HS编码：62034200（退税率9%）                        │ │
│ │ • 小计：¥164,000 → $22,777.78                         │ │
│ │                                                        │ │
│ │ 产品成本总计：$41,180.56                              │ │
│ └────────────────────────────────────────────────────────┘ │
│                                                            │
│ ┌────────────────────────────────────────────────────────┐ │
│ │ 🧾 税费处理                                            │ │
│ │ • 增值税总额：¥35,700.53                              │ │
│ │ • 退税总额：¥29,140.53                                │ │
│ │ • 净税费成本：¥6,560 → $911.11                        │ │
│ └────────────────────────────────────────────────────────┘ │
│                                                            │
│ ┌────────────────────────────────────────────────────────┐ │
│ │ 🚚 国内段费用                                          │ │
│ │ • 国内运费：¥1,000                                    │ │
│ │ • 报关费用：¥500                                      │ │
│ │ • 港杂费：¥300                                        │ │
│ │ • 单证费：¥100                                        │ │
│ │ • 商检费：¥200                                        │ │
│ │ • 银行费用：¥200                                      │ │
│ │ ──────────────────                                    │ │
│ │ • 小计：¥2,300 → $319.44                              │ │
│ └────────────────────────────────────────────────────────┘ │
│                                                            │
│ 📝 产品定价（可调整）                                      │
│                                                            │
│ ┌────────────────────────────────────────────────────────┐ │
│ │ 产品    数量   建议售价   实际售价   利润率   操作      │ │
│ │ ──────────────────────────────────────────────────   │ │
│ │ T恤     5000   $3.73     [$3.73]    15.0%    [修改]   │ │
│ │ 牛仔裤  2000   $13.85    [$13.85]   15.0%    [修改]   │ │
│ │                                                        │ │
│ │                                      [批量调整] [重算] │ │
│ └────────────────────────────────────────────────────────┘ │
│                                                            │
│ 🔄 贸易条款对比                        [查看详细对比 →]   │
│ ┌────────────────────────────────────────────────────────┐ │
│ │ EXW: $45,666.91  |  FOB: $46,320.18  |  CIF: $52,855  │ │
│ └────────────────────────────────────────────────────────┘ │
│                                                            │
│         [← 修改参数]  [保存报价]  [生成PDF]  [发送邮件]   │
└────────────────────────────────────────────────────────────┘
```

---

## 六、API 设计

### 6.1 API 路由列表

```
POST   /api/quotations/calculate          - 计算报价
POST   /api/quotations                    - 创建/保存报价
GET    /api/quotations                    - 获取报价列表
GET    /api/quotations/[id]               - 获取报价详情
PUT    /api/quotations/[id]               - 更新报价
DELETE /api/quotations/[id]               - 删除报价
POST   /api/quotations/[id]/recalculate   - 重新计算（用户修改价格后）
POST   /api/quotations/[id]/convert       - 转为订单
GET    /api/quotations/[id]/pdf           - 生成PDF
POST   /api/quotations/[id]/email         - 发送邮件
GET    /api/quotations/[id]/compare       - 多贸易条款对比

// HS编码退税率管理
GET    /api/hs-codes                      - 获取HS编码列表
GET    /api/hs-codes/[code]               - 查询HS编码退税率
POST   /api/hs-codes                      - 添加HS编码
PUT    /api/hs-codes/[code]               - 更新HS编码
DELETE /api/hs-codes/[code]               - 删除HS编码

// 国内费用模板
GET    /api/domestic-cost-templates       - 获取费用模板列表
POST   /api/domestic-cost-templates       - 创建费用模板
PUT    /api/domestic-cost-templates/[id]  - 更新费用模板
```

### 6.2 核心API详细设计

#### API 1: 计算报价

```typescript
POST /api/quotations/calculate

Request Body:
{
  customerId: "customer_001",
  products: [
    {
      productId: "prod_001",
      quantity: 5000,
      packagingCost: 1.5  // 可选，如果不填使用产品默认值
    }
  ],
  tradeTerms: "FOB",
  originPortId: "port_shanghai",
  destinationPortId: "port_losangeles",
  shippingMethodId: "shipping_sea",
  containerType: "LCL",
  currency: "USD",
  targetProfitRate: 0.15,
  domesticCosts: {
    inlandFreight: 1000,
    customsClearance: 500,
    portCharges: 300,
    documentation: 100,
    inspection: 200,
    bankFees: 200
  }
}

Response:
{
  success: true,
  data: {
    costBreakdown: { /* 详细成本分解 */ },
    productPricing: [ /* 产品定价 */ ],
    tradeTermsComparison: { /* 贸易条款对比 */ },
    summary: {
      totalCost: 39372.15,
      sellingPrice: 46320.18,
      profit: 6948.03,
      profitRate: 0.15
    }
  }
}
```

#### API 2: 保存报价

```typescript
POST /api/quotations

Request Body:
{
  customerId: "customer_001",
  quotationDate: "2024-01-15",
  expiryDate: "2024-12-31",
  tradeTerms: "FOB",
  currency: "USD",
  targetProfitRate: 0.15,
  
  // 港口和运输
  originPortId: "port_shanghai",
  destinationPortId: "port_losangeles",
  shippingMethodId: "shipping_sea",
  
  // 成本明细（JSON字符串）
  costBreakdown: "{ /* ... */ }",
  calculationResult: "{ /* ... */ }",
  
  // 产品项
  items: [
    {
      productId: "prod_001",
      quantity: 5000,
      unitCostPrice: 25,
      packagingCost: 1.5,
      suggestedPrice: 3.73,
      finalPrice: 3.73,      // 用户可修改
      totalAmount: 18650,
      profit: 2800,
      profitRate: 15.0
    }
  ],
  
  notes: "备注信息",
  status: "DRAFT"  // DRAFT | CALCULATED | SENT
}

Response:
{
  success: true,
  data: {
    id: "quotation_xxx",
    quotationNumber: "Q20240001"
  }
}
```

#### API 3: 重新计算（用户修改价格后）

```typescript
POST /api/quotations/[id]/recalculate

Request Body:
{
  customPrices: [
    {
      productId: "prod_001",
      customUnitPrice: 4.00  // 用户修改为$4.00
    },
    {
      productId: "prod_002",
      customUnitPrice: 14.50
    }
  ]
}

Response:
{
  success: true,
  data: {
    totalCost: 39372.15,
    totalSellingPrice: 49150.00,  // 新的总售价
    profit: 9777.85,              // 新的利润
    profitRate: 19.9,             // 新的利润率
    items: [
      {
        productId: "prod_001",
        finalPrice: 4.00,
        totalAmount: 20000,
        profit: 4166.34,
        profitRate: 20.8
      },
      {
        productId: "prod_002",
        finalPrice: 14.50,
        totalAmount: 29000,
        profit: 5611.51,
        profitRate: 19.4
      }
    ]
  }
}
```

#### API 4: 多贸易条款对比

```typescript
GET /api/quotations/[id]/compare

Response:
{
  success: true,
  data: {
    quotationId: "quotation_001",
    baseCost: 39372.15,  // FOB成本
    
    comparison: [
      {
        tradeTerms: "EXW",
        totalCost: 38816.87,
        sellingPrice: 45666.91,
        profit: 6850.04,
        profitRate: 15.0,
        breakdown: {
          productCost: 38816.87,
          domesticCost: 0,
          internationalCost: 0
        }
      },
      {
        tradeTerms: "FOB",
        totalCost: 39372.15,
        sellingPrice: 46320.18,
        profit: 6948.03,
        profitRate: 15.0,
        breakdown: {
          productCost: 38816.87,
          domesticCost: 555.28,
          internationalCost: 0
        }
      },
      {
        tradeTerms: "CIF",
        totalCost: 44927.56,
        sellingPrice: 52855.95,
        profit: 7928.39,
        profitRate: 15.0,
        breakdown: {
          productCost: 38816.87,
          domesticCost: 555.28,
          internationalCost: 5555.41  // 运费+保险
        }
      },
      {
        tradeTerms: "DDP",
        totalCost: 52927.56,
        sellingPrice: 62267.72,
        profit: 9340.16,
        profitRate: 15.0,
        breakdown: {
          productCost: 38816.87,
          domesticCost: 555.28,
          internationalCost: 5555.41,
          destinationCost: 8000.00  // 目的港费用+关税
        }
      }
    ]
  }
}
```

---

## 七、实施计划

### 7.1 开发阶段（分5个阶段，预计12天）

#### 阶段1：数据库模型和HS编码管理（2天）
**任务：**
- [ ] 创建 `HSCodeTaxRate` 模型
- [ ] 创建 `QuotationTemplate` 模型
- [ ] 创建 `QuotationItem` 模型
- [ ] 创建 `DomesticCostTemplate` 模型
- [ ] 添加 `Product.packagingCost` 字段
- [ ] 运行数据库迁移
- [ ] 导入常用HS编码和退税率数据
- [ ] 实现HS编码CRUD API

**交付物：**
- 数据库迁移文件
- HS编码管理API
- 种子数据（常用HS编码）

#### 阶段2：核心计算服务（3天）
**任务：**
- [ ] 实现 `QuotationCalculationService`
  - [ ] `calculateProductCosts()` - 产品成本计算
  - [ ] `calculateTaxes()` - 税费和退税计算
  - [ ] `calculateDomesticCosts()` - 国内段费用
  - [ ] `calculateInternationalFreight()` - 国际运费（含距离计算）
  - [ ] `calculateInsurance()` - 保险费
  - [ ] `calculateTotalCostByTradeTerms()` - 按贸易条款计算
  - [ ] `calculateSellingPrice()` - 反推售价
  - [ ] `allocateCostsToProducts()` - 费用分摊
- [ ] 编写单元测试（覆盖率>80%）
- [ ] 性能测试和优化

**交付物：**
- `QuotationCalculationService.ts`
- 单元测试文件
- 计算逻辑文档

#### 阶段3：API开发（2天）
**任务：**
- [ ] POST /api/quotations/calculate
- [ ] POST /api/quotations
- [ ] GET /api/quotations
- [ ] GET /api/quotations/[id]
- [ ] PUT /api/quotations/[id]
- [ ] DELETE /api/quotations/[id]
- [ ] POST /api/quotations/[id]/recalculate
- [ ] GET /api/quotations/[id]/compare
- [ ] API集成测试

**交付物：**
- 所有API路由
- API测试用例
- Postman集合

#### 阶段4：前端页面开发（4天）
**任务：**
- [ ] 报价列表页（/quotations）
- [ ] 创建报价向导（/quotations/create）
  - [ ] 步骤1：基本信息
  - [ ] 步骤2：选择产品
  - [ ] 步骤3：运输和费用
  - [ ] 步骤4：查看结果和调整
- [ ] 报价详情页（/quotations/[id]）
- [ ] 报价编辑页（/quotations/[id]/edit）
- [ ] 贸易条款对比页（/quotations/[id]/compare）
- [ ] 响应式布局适配

**交付物：**
- 所有前端页面
- UI组件
- 前端测试

#### 阶段5：PDF和高级功能（1天）
**任务：**
- [ ] PDF报价单生成（中英文模板）
- [ ] 邮件发送功能
- [ ] 报价转订单
- [ ] 导出Excel
- [ ] 报价历史对比

**交付物：**
- PDF生成服务
- 邮件模板
- 导出功能

### 7.2 测试计划

#### 单元测试
- QuotationCalculationService 各个方法
- 税费计算准确性
- 汇率转换准确性
- 费用分摊算法

#### 集成测试
- API端到端测试
- 数据库事务测试
- 并发请求测试

#### 业务场景测试
- FOB报价流程完整测试
- CIF报价流程完整测试
- 价格修改后重新计算
- 多贸易条款对比
- 报价转订单

#### 性能测试
- 计算性能（1000个产品）
- 并发用户（100个）
- API响应时间（<500ms）

### 7.3 部署清单

- [ ] 数据库迁移
- [ ] 导入HS编码数据
- [ ] 配置环境变量
- [ ] 更新API文档
- [ ] 用户培训文档
- [ ] 上线公告

---

## 八、关键配置和数据

### 8.1 HS编码退税率数据（示例）

```sql
INSERT INTO HSCodeTaxRate (hsCode, description, description_en, vatRate, exportTaxRefundRate) VALUES
('61091000', 'T恤衫，针织或钩编，棉制', 'T-shirts, knitted or crocheted, of cotton', 0.13, 0.13),
('62034200', '棉制男式长裤', 'Men''s trousers of cotton', 0.13, 0.09),
('85171230', '智能手机', 'Smartphones', 0.13, 0.13),
('84713010', '便携式电脑', 'Portable computers', 0.13, 0.13),
('69111000', '陶瓷餐具', 'Tableware of ceramic', 0.13, 0.09);
```

### 8.2 国内费用默认模板

```sql
INSERT INTO DomesticCostTemplate (name, description, inlandFreight, customsClearance, portCharges, documentation, inspection, bankFees, isDefault) VALUES
('标准模板', '适用于大多数出口业务', 1000, 500, 300, 100, 200, 200, true),
('小批量模板', '适用于小批量货物', 500, 300, 200, 50, 100, 100, false),
('大批量模板', '适用于整柜货物', 2000, 800, 500, 200, 300, 300, false);
```

### 8.3 系统配置

```typescript
// config/quotation.ts
export const QUOTATION_CONFIG = {
  // 默认税率
  DEFAULT_VAT_RATE: 0.13,              // 13%
  DEFAULT_TAX_REFUND_RATE: 0.13,       // 13%
  
  // 保险费率
  INSURANCE_RATE: 0.003,               // 0.3%
  INSURANCE_MULTIPLIER: 1.1,           // 110%
  
  // 体积重系数
  VOLUME_WEIGHT_RATIO_AIR: 167,        // 空运 1m³=167kg
  VOLUME_WEIGHT_RATIO_SEA: 1000,       // 海运 1m³=1000kg
  
  // 报价编号前缀
  QUOTATION_NUMBER_PREFIX: 'Q',
  
  // 报价有效期默认天数
  DEFAULT_VALIDITY_DAYS: 30,
  
  // 默认利润率（按贸易条款）
  DEFAULT_PROFIT_RATES: {
    EXW: 0.12,
    FOB: 0.15,
    CFR: 0.16,
    CIF: 0.18,
    DDP: 0.20
  }
};
```

---

## 九、总结

### 9.1 核心优势

1. ✅ **专业计算**：基于真实FOB计算逻辑，考虑税费、退税、运费
2. ✅ **智能反推**：根据目标利润率自动计算产品售价
3. ✅ **灵活调整**：用户可修改单个产品价格后重新计算
4. ✅ **HS编码支持**：自动查询退税率，精确计算税费
5. ✅ **多条款对比**：一键对比EXW/FOB/CIF/DDP价格
6. ✅ **距离计算**：基于港口经纬度计算运输距离
7. ✅ **重量体积**：自动计算计费重量（考虑体积重）
8. ✅ **成本透明**：详细的成本分解，帮助决策

### 9.2 技术亮点

- 复杂的多层成本计算引擎
- HS编码税率自动查询
- 港口距离自动计算（Haversine公式）
- 费用智能分摊算法
- 多贸易条款实时对比
- 分步向导式用户体验

### 9.3 下一步

请确认此方案是否符合需求，我可以立即开始实施：
1. 阶段1：数据库模型
2. 阶段2：核心计算服务
3. 阶段3：API开发
4. 阶段4：前端页面
5. 阶段5：PDF和高级功能

---

**完整设计方案已完成！等待您的确认和反馈。**