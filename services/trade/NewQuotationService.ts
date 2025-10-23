// services/trade/NewQuotationService.ts
// 基于FOB计算逻辑的全新报价服务

import { TradeTerms, CostType } from '@/types/trade';
import { exchangeRateService } from './ExchangeRateService';

export interface FOBQuotationParams {
  // 产品成本相关
  productCost: number;           // 产品单价（含税）
  quantity: number;              // 数量
  packagingCost: number;         // 包装费用（每件）
  
  // 国内费用相关
  inlandFreight: number;         // 内陆运费总额
  customsFee: number;            // 报关费用
  portCharges: number;           // 港杂费
  otherDomesticFees: number;     // 其他国内费用
  
  // 税费相关
  vatRate: number;               // 增值税率（如0.13表示13%）
  exportTaxRefundRate: number;   // 出口退税率（如0.13表示13%）
  
  // 利润相关
  profitRate: number;            // 利润率（如0.1表示10%）
  profitAmount?: number;         // 固定利润金额（可选）
  
  // 贸易参数
  tradeTerms: TradeTerms;        // 贸易条件
  currency: string;              // 货币类型
}

// 多产品报价参数
export interface MultiProductQuotationItem {
  productName: string;
  productCost: number;           // 产品单价（含税）
  quantity: number;              // 数量
  packagingCost: number;         // 包装费用（每件）
  vatRate: number;               // 增值税率
  exportTaxRefundRate: number;   // 出口退税率
}

export interface MultiProductQuotationParams {
  // 产品列表
  products: MultiProductQuotationItem[];
  
  // 国内费用相关（所有产品共同分担）
  inlandFreight: number;         // 内陆运费总额
  customsFee: number;            // 报关费用
  portCharges: number;           // 港杂费
  otherDomesticFees: number;     // 其他国内费用
  
  // 利润相关
  profitRate: number;            // 整体利润率
  profitAmount?: number;         // 固定利润金额（可选）
  
  // 贸易参数
  tradeTerms: TradeTerms;        // 贸易条件
  currency: string;              // 货币类型
}

export interface CostBreakdownItem {
  id: string;
  costType: CostType;
  description: string;
  amount: number;
  currency: string;
  percentage?: number;
}

export interface FOBQuotationResult {
  totalAmount: number;           // 总金额
  unitPrice: number;             // 单价
  costBreakdown: CostBreakdownItem[];
  profitMargin: number;          // 利润率
  profitAmount: number;          // 利润金额
  totalCostWithoutProfit: number; // 不含利润的总成本
}

// 多产品报价结果
export interface MultiProductQuotationResult {
  totalAmount: number;                    // 总报价金额
  products: MultiProductQuotationItemResult[];  // 各产品报价详情
  costBreakdown: CostBreakdownItem[];
  profitMargin: number;                   // 整体利润率
  profitAmount: number;                   // 总利润金额
  totalCostWithoutProfit: number;         // 不含利润的总成本
}

export interface MultiProductQuotationItemResult {
  productName: string;
  quantity: number;
  unitPrice: number;             // 该产品的单价
  totalPrice: number;            // 该产品的总价
  unitCost: number;              // 该产品的单位成本
  totalCost: number;             // 该产品的总成本
  domesticFeesAllocation: number; // 分摊的国内费用
  profitAllocation: number;       // 分摊的利润
}

export class NewQuotationService {
  /**
   * 计算FOB报价（单产品）
   * 基于公式：FOB价 = (产品不含税采购价 × (1 - 退税率) + 国内段费用) × (1 + 利润率) + 利润加项
   */
  calculateFOBQuotation(params: FOBQuotationParams): FOBQuotationResult {
    const {
      productCost,
      quantity,
      packagingCost,
      inlandFreight,
      customsFee,
      portCharges,
      otherDomesticFees,
      vatRate,
      exportTaxRefundRate,
      profitRate,
      profitAmount: fixedProfitAmount,
      tradeTerms,
      currency
    } = params;

    // 1. 计算产品不含税价格
    const productCostExcludingVAT = productCost / (1 + vatRate);
    
    // 2. 计算总采购成本（含税）
    const totalProductCost = productCost * quantity;
    
    // 3. 计算总包装成本
    const totalPackagingCost = packagingCost * quantity;
    
    // 4. 计算总不含税成本（采购+包装）
    const totalCostExcludingVAT = (totalProductCost + totalPackagingCost) / (1 + vatRate);
    
    // 5. 计算可获得的退税总额
    const totalTaxRefund = totalCostExcludingVAT * exportTaxRefundRate;
    
    // 6. 计算实际采购成本（扣除退税后）
    const actualProductCost = totalProductCost + totalPackagingCost - totalTaxRefund;
    
    // 7. 计算国内段费用总和
    const totalDomesticFees = inlandFreight + customsFee + portCharges + otherDomesticFees;
    
    // 8. 计算总成本（不含利润）
    const totalCostWithoutProfit = actualProductCost + totalDomesticFees;
    
    // 9. 计算利润
    let profitAmount = 0;
    if (fixedProfitAmount !== undefined) {
      // 使用固定利润金额
      profitAmount = fixedProfitAmount;
    } else {
      // 使用利润率计算利润
      profitAmount = totalCostWithoutProfit * profitRate;
    }
    
    // 10. 计算总报价金额
    const totalAmount = totalCostWithoutProfit + profitAmount;
    
    // 11. 计算单价
    const unitPrice = totalAmount / quantity;
    
    // 12. 生成成本分解
    const costBreakdown: CostBreakdownItem[] = [
      {
        id: 'product_cost',
        costType: CostType.PRODUCT_COST,
        description: '产品成本（含退税）',
        amount: actualProductCost,
        currency,
        percentage: (actualProductCost / totalAmount) * 100
      },
      {
        id: 'domestic_fees',
        costType: CostType.DOMESTIC_FREIGHT,
        description: '国内段费用',
        amount: totalDomesticFees,
        currency,
        percentage: (totalDomesticFees / totalAmount) * 100
      },
      {
        id: 'profit',
        costType: CostType.OTHER,
        description: '利润',
        amount: profitAmount,
        currency,
        percentage: (profitAmount / totalAmount) * 100
      }
    ];
    
    return {
      totalAmount,
      unitPrice,
      costBreakdown,
      profitMargin: fixedProfitAmount !== undefined ? (profitAmount / totalCostWithoutProfit) : profitRate,
      profitAmount,
      totalCostWithoutProfit
    };
  }

  /**
   * 计算多产品FOB报价
   */
  calculateMultiProductFOBQuotation(params: MultiProductQuotationParams): MultiProductQuotationResult {
    const {
      products,
      inlandFreight,
      customsFee,
      portCharges,
      otherDomesticFees,
      profitRate,
      profitAmount: fixedProfitAmount,
      tradeTerms,
      currency
    } = params;

    // 1. 分别计算每个产品的成本
    const productResults: MultiProductQuotationItemResult[] = products.map(product => {
      // 1.1 计算总采购成本（含税）
      const totalProductCost = product.productCost * product.quantity;
      
      // 1.2 计算总包装成本
      const totalPackagingCost = product.packagingCost * product.quantity;
      
      // 1.3 计算总不含税成本
      const totalCostExcludingVAT = (totalProductCost + totalPackagingCost) / (1 + product.vatRate);
      
      // 1.4 计算可获得的退税总额
      const totalTaxRefund = totalCostExcludingVAT * product.exportTaxRefundRate;
      
      // 1.5 计算实际采购成本（扣除退税后）
      const actualProductCost = totalProductCost + totalPackagingCost - totalTaxRefund;
      
      // 1.6 计算单位成本
      const unitCost = actualProductCost / product.quantity;
      
      return {
        productName: product.productName,
        quantity: product.quantity,
        unitPrice: 0, // 将在后续步骤中计算
        totalPrice: 0, // 将在后续步骤中计算
        unitCost,
        totalCost: actualProductCost,
        domesticFeesAllocation: 0, // 将在后续步骤中计算
        profitAllocation: 0 // 将在后续步骤中计算
      };
    });

    // 2. 计算所有产品的总成本
    const totalProductsCost = productResults.reduce((sum, product) => sum + product.totalCost, 0);

    // 3. 计算国内段费用总和
    const totalDomesticFees = inlandFreight + customsFee + portCharges + otherDomesticFees;

    // 4. 计算总成本（不含利润）
    const totalCostWithoutProfit = totalProductsCost + totalDomesticFees;

    // 5. 计算利润
    let profitAmount = 0;
    if (fixedProfitAmount !== undefined) {
      // 使用固定利润金额
      profitAmount = fixedProfitAmount;
    } else {
      // 使用利润率计算利润
      profitAmount = totalCostWithoutProfit * profitRate;
    }

    // 6. 计算总报价金额
    const totalAmount = totalCostWithoutProfit + profitAmount;

    // 7. 计算每个产品的分摊费用和利润，并更新结果
    const updatedProductResults = productResults.map(product => {
      // 7.1 计算该产品分摊的国内费用（按成本比例分摊）
      const domesticFeesAllocation = totalDomesticFees * (product.totalCost / totalProductsCost);
      
      // 7.2 计算该产品的总成本（含分摊的国内费用）
      const productTotalCostWithDomestic = product.totalCost + domesticFeesAllocation;
      
      // 7.3 计算该产品分摊的利润（按成本比例分摊）
      const profitAllocation = profitAmount * (productTotalCostWithDomestic / totalCostWithoutProfit);
      
      // 7.4 计算该产品的总价
      const totalPrice = productTotalCostWithDomestic + profitAllocation;
      
      // 7.5 计算该产品的单价
      const unitPrice = totalPrice / product.quantity;
      
      return {
        ...product,
        unitPrice,
        totalPrice,
        domesticFeesAllocation,
        profitAllocation
      };
    });

    // 8. 生成成本分解
    const costBreakdown: CostBreakdownItem[] = [
      {
        id: 'product_cost',
        costType: CostType.PRODUCT_COST,
        description: '产品成本（含退税）',
        amount: totalProductsCost,
        currency,
        percentage: (totalProductsCost / totalAmount) * 100
      },
      {
        id: 'domestic_fees',
        costType: CostType.DOMESTIC_FREIGHT,
        description: '国内段费用',
        amount: totalDomesticFees,
        currency,
        percentage: (totalDomesticFees / totalAmount) * 100
      },
      {
        id: 'profit',
        costType: CostType.OTHER,
        description: '利润',
        amount: profitAmount,
        currency,
        percentage: (profitAmount / totalAmount) * 100
      }
    ];

    return {
      totalAmount,
      products: updatedProductResults,
      costBreakdown,
      profitMargin: fixedProfitAmount !== undefined ? (profitAmount / totalCostWithoutProfit) : profitRate,
      profitAmount,
      totalCostWithoutProfit
    };
  }

  /**
   * 计算其他贸易术语的报价（基于FOB价）
   */
  calculateOtherTermsQuotation(
    fobPrice: number,
    freight: number,
    insuranceRate: number = 0.0011, // 0.11% 保险费率
    tradeTerms: TradeTerms
  ): number {
    switch (tradeTerms) {
      case TradeTerms.CIF:
        // CIF = (FOB + 运费) / (1 - 保险费率)
        return (fobPrice + freight) / (1 - insuranceRate);
      case TradeTerms.EXW:
        // EXW = FOB - 国内费用
        return fobPrice;
      case TradeTerms.DDP:
        // DDP = CIF + 进口关税 + 其他费用
        const cifPrice = (fobPrice + freight) / (1 - insuranceRate);
        // 简化处理，实际应根据目的国计算进口关税
        return cifPrice * 1.1; 
      default:
        return fobPrice;
    }
  }

  /**
   * 获取成本优化建议
   */
  getCostOptimizationSuggestions(result: FOBQuotationResult): string[] {
    const suggestions: string[] = [];
    const costBreakdown = result.costBreakdown;

    // 分析各项成本占比
    costBreakdown.forEach(item => {
      if (item.percentage && item.percentage > 30) {
        switch (item.costType) {
          case CostType.PRODUCT_COST:
            suggestions.push('产品成本占比过高，建议与供应商协商更好的价格或寻找替代供应商');
            break;
          case CostType.DOMESTIC_FREIGHT:
            suggestions.push('国内运费占比过高，建议优化物流方案或与货代协商更优惠的价格');
            break;
          default:
            break;
        }
      }
    });

    // 利润率分析
    if (result.profitMargin < 0.05) {
      suggestions.push('利润率较低，建议适当提高售价或降低成本');
    } else if (result.profitMargin > 0.25) {
      suggestions.push('利润率较高，可考虑适当调整以提高市场竞争力');
    }

    return suggestions;
  }
}

// 导出默认实例
export const newQuotationService = new NewQuotationService();