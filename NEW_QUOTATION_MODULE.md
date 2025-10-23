# 新报价模块设计文档

## 概述

本模块是基于FOB（Free On Board）国际贸易术语的全新报价计算系统，旨在提供更准确、透明的报价计算逻辑。该模块不依赖于现有报价系统的实现，采用独立的计算逻辑和数据结构。

## 核心功能

### 1. FOB报价计算
基于以下公式进行计算：
```
FOB价 = (产品不含税采购价 × (1 - 退税率) + 国内段费用) × (1 + 利润率) + 利润加项
```

### 2. 成本构成分析
- **产品成本**：含税采购价、包装费用、增值税、出口退税
- **国内段费用**：内陆运费、报关费用、港杂费、其他国内费用
- **利润计算**：基于成本的利润率或固定利润金额

### 3. 多贸易术语支持
- FOB (Free On Board)
- CIF (Cost, Insurance and Freight)
- EXW (Ex Works)
- DDP (Delivered Duty Paid)

## 技术实现

### 服务层
文件：`services/trade/NewQuotationService.ts`

核心方法：
1. `calculateFOBQuotation()` - 计算FOB价格
2. `calculateOtherTermsQuotation()` - 计算其他贸易术语价格
3. `getCostOptimizationSuggestions()` - 提供成本优化建议

### API接口
文件：`app/api/new-quotations/route.ts`

支持：
- POST /api/new-quotations - 计算报价
- GET /api/new-quotations - 获取示例数据

### 前端界面
1. `app/quotations/new-calculate/page.tsx` - 基础报价计算器
2. `app/quotations/new-calculate/details/page.tsx` - 详细报价分析页面

## 使用方法

### 1. 基础计算
访问 `/quotations/new-calculate` 页面，输入相关参数后点击"计算报价"按钮。

### 2. 详细分析
访问 `/quotations/new-calculate/details` 页面，可查看详细的成本分解和优化建议。

### 3. API调用
发送POST请求到 `/api/new-quotations`，包含以下参数：
```json
{
  "productCost": 25.00,
  "quantity": 5000,
  "packagingCost": 1.50,
  "inlandFreight": 1000,
  "customsFee": 500,
  "portCharges": 300,
  "otherDomesticFees": 300,
  "vatRate": 0.13,
  "exportTaxRefundRate": 0.13,
  "profitRate": 0.10,
  "tradeTerms": "FOB",
  "currency": "USD"
}
```

## 优势特点

1. **精确计算**：严格按照FOB计算逻辑，考虑增值税和出口退税
2. **透明分解**：清晰展示各项成本构成和占比
3. **灵活配置**：支持固定利润金额或利润率两种方式
4. **智能建议**：根据成本结构提供优化建议
5. **多术语支持**：支持FOB、CIF、EXW、DDP等多种贸易术语

## 与旧系统的区别

1. **独立实现**：不依赖现有报价系统的代码和逻辑
2. **简化逻辑**：专注于FOB核心计算，避免复杂的状态管理
3. **易于维护**：模块化设计，便于后续扩展和修改
4. **准确计算**：修正了旧系统中可能存在的逻辑错误

## 后续优化方向

1. 添加更多贸易术语的详细计算逻辑
2. 集成汇率转换功能
3. 添加报价历史记录和版本管理
4. 实现报价导出为PDF或Excel功能
5. 添加客户特定的定价策略