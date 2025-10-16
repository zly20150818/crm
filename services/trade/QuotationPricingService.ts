// services/trade/QuotationPricingService.ts
// 专门处理报价定价逻辑的服务，确保向客户显示的价格包含利润率

import { TradeTerms as PrismaTradeTerms } from '@prisma/client';
import { TradeTerms } from '@/types/trade';
import { quotationCalculationService } from './QuotationCalculationService';

export interface PricingParams {
  // 基础商品参数
  productCost: number;           // 产品单价
  quantity: number;              // 数量
  unitPrice: number;             // 单价
  totalProductCost: number;      // 总产品成本
  
  // 物流参数
  weight: number;                // 总重量(kg)
  volume: number;                // 总体积(m³)
  distance: number;              // 运输距离(km)
  origin: string;                // 起运地
  destination: string;           // 目的地
  
  // 贸易参数
  tradeTerms: PrismaTradeTerms;  // 贸易条件
  destinationCountry: string;    // 目的国
  productType: string;           // 产品类型
  
  // 客户参数
  customerCreditLevel: string;   // 客户信用等级
  
  // 其他参数
  currency: string;              // 货币
}

export interface PricingResult {
  // 向客户显示的最终价格（包含利润率）
  finalPrice: number;
  
  // 内部成本明细（仅管理员可见）
  costBreakdown: {
    id: string;
    costType: any; // 使用 any 以避免类型冲突
    description: string;
    amount: number;
    currency: string;
    percentage?: number;
  }[];
  
  // 利润信息（仅管理员可见）
  profitMargin: number;
  profitAmount: number;
  
  // 总成本（不含利润）
  totalCost: number;
}

export class QuotationPricingService {
  /**
   * 计算向客户显示的最终价格
   * 这个价格包含了所有成本和利润，是客户实际支付的价格
   */
  calculateFinalPrice(params: PricingParams): PricingResult {
    // 使用现有的报价计算服务计算成本明细
    const calculationResult = quotationCalculationService.calculateQuotation({
      ...params,
      tradeTerms: params.tradeTerms as unknown as TradeTerms // 类型转换
    });
    
    // 返回定价结果
    // 注意：finalPrice 就是 calculationResult.totalAmount，它已经包含了利润
    return {
      finalPrice: calculationResult.totalAmount,
      costBreakdown: calculationResult.costBreakdown,
      profitMargin: calculationResult.profitMargin,
      profitAmount: calculationResult.profitAmount,
      totalCost: calculationResult.totalAmount - calculationResult.profitAmount
    };
  }

  /**
   * 计算单个产品的最终单价（包含利润）
   * 这是客户看到的单个产品价格
   */
  calculateProductUnitPrice(
    baseProductCost: number,
    quantity: number,
    tradeTerms: PrismaTradeTerms,
    customerCreditLevel: string
  ): number {
    // 计算利润率（根据贸易条件和客户信用等级）
    let profitMargin = 0.15; // 默认15%利润率
    switch (tradeTerms) {
      case PrismaTradeTerms.FOB: profitMargin = 0.15; break;
      case PrismaTradeTerms.CIF: profitMargin = 0.12; break;
      case PrismaTradeTerms.EXW: profitMargin = 0.18; break;
      case PrismaTradeTerms.DDP: profitMargin = 0.10; break;
      default: profitMargin = 0.15;
    }
    
    // 根据客户信用等级调整利润率
    switch (customerCreditLevel?.toUpperCase()) {
      case 'AA': profitMargin += 0.02; break; // AA级客户增加2%
      case 'A': profitMargin += 0.01; break; // A级客户增加1%
      case 'B': profitMargin -= 0.01; break; // B级客户减少1%
      case 'C': profitMargin -= 0.02; break; // C级客户减少2%
      default: break;
    }
    
    // 确保利润率不低于5%
    profitMargin = Math.max(profitMargin, 0.05);
    
    // 计算包含利润的单价
    const unitPriceWithProfit = baseProductCost * (1 + profitMargin);
    
    return unitPriceWithProfit;
  }

  /**
   * 为报价项目计算最终价格
   * 确保每个项目的价格都包含了合理的利润
   */
  calculateItemPrices(
    items: {
      productId: string;
      productName: string;
      sku: string;
      quantity: number;
      unitPrice: number; // 基础成本价
      totalAmount: number; // 基础总成本
      currency: string;
    }[],
    tradeTerms: PrismaTradeTerms,
    customerCreditLevel: string
  ) {
    return items.map(item => {
      // 计算包含利润的单价
      const unitPriceWithProfit = this.calculateProductUnitPrice(
        item.unitPrice,
        item.quantity,
        tradeTerms,
        customerCreditLevel
      );
      
      // 计算包含利润的总金额
      const totalAmountWithProfit = unitPriceWithProfit * item.quantity;
      
      return {
        ...item,
        unitPrice: unitPriceWithProfit,
        totalAmount: totalAmountWithProfit,
        // 保存原始成本信息（仅内部使用）
        originalUnitPrice: item.unitPrice,
        originalTotalAmount: item.totalAmount
      };
    });
  }

  /**
   * 生成客户友好的报价摘要
   * 只显示客户需要看到的信息
   */
  generateCustomerFriendlySummary(pricingResult: PricingResult, currency: string) {
    return {
      finalPrice: pricingResult.finalPrice,
      currency: currency,
      description: `此报价已包含所有相关费用和合理利润，有效期至报价到期日。`,
      benefits: [
        "专业的产品质量保证",
        "高效的物流配送服务",
        "完善的售后服务支持",
        "灵活的付款条件"
      ]
    };
  }

  /**
   * 生成内部管理用的详细成本分析
   * 包含所有成本明细和利润分析
   */
  generateInternalCostAnalysis(pricingResult: PricingResult, currency: string) {
    return {
      totalCost: pricingResult.totalCost,
      profitAmount: pricingResult.profitAmount,
      profitMargin: pricingResult.profitMargin,
      costBreakdown: pricingResult.costBreakdown,
      currency: currency,
      analysis: `总成本: ${currency} ${pricingResult.totalCost.toFixed(2)}, ` +
                `利润: ${currency} ${pricingResult.profitAmount.toFixed(2)}, ` +
                `利润率: ${(pricingResult.profitMargin * 100).toFixed(1)}%`
    };
  }
}

// 导出默认实例
export const quotationPricingService = new QuotationPricingService();