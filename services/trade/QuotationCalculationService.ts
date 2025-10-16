// services/trade/QuotationCalculationService.ts

import { TradeTerms, CostType, DocumentType } from '@/types/trade';
import { exchangeRateService } from './ExchangeRateService';

export interface CalculationParams {
  // 基础商品参数
  productCost: number;           // 产品单价
  quantity: number;              // 数量
  unitPrice: number;             // 单价
  totalProductCost: number;      // 总产品成本
  
  // 物流参数
  weight: number;                // 总重量(kg) - 500件 * 0.5kg/件
  volume: number;                // 总体积(m³) - 500件 * 0.01m³/件
  distance: number;              // 运输距离(km) - 上海到纽约
  origin: string;                // 起运地
  destination: string;           // 目的地
  
  // 贸易参数
  tradeTerms: TradeTerms;        // 贸易条件
  destinationCountry: string;    // 目的国
  productType: string;           // 产品类型
  
  // 客户参数
  customerCreditLevel: string;   // 客户信用等级
  
  // 其他参数
  currency: string;              // 货币
}

export interface CostBreakdownItem {
  id: string;
  costType: CostType;
  description: string;    // 成本说明
  amount: number;
  currency: string;
  percentage?: number;    // 占总成本的百分比
}

export interface QuotationCalculationResult {
  totalAmount: number;
  costBreakdown: CostBreakdownItem[];
  profitMargin: number;          // 利润率
  profitAmount: number;          // 利润金额
}

export class QuotationCalculationService {
  /**
   * 计算国内运费
   * 基于重量、体积和运输距离
   */
  calculateDomesticShipping(params: {
    weight: number,
    volume: number,
    distance: number,
    origin: string,
    destination: string
  }): number {
    // 根据体积计算体积重量（空运标准）
    const volumeWeight = params.volume * 167; // 1m³ = 167kg (空运标准)
    const chargeableWeight = Math.max(params.weight, volumeWeight);
    
    // 基础运费计算（根据距离和运输方式）
    let baseRate = 0.8; // 默认费率 0.8元/kg
    if (params.distance > 1000) baseRate = 3.0; // 长距离
    else if (params.distance > 500) baseRate = 2.0; // 中长距离
    else if (params.distance > 300) baseRate = 1.5; // 中距离
    else if (params.distance > 100) baseRate = 1.2; // 短距离
    
    const baseFreight = chargeableWeight * baseRate;
    const fuelSurcharge = baseFreight * 0.15; // 燃油附加费 15%
    const handlingFee = Math.max(50, chargeableWeight * 0.1); // 处理费，最低50元
    
    return baseFreight + fuelSurcharge + handlingFee;
  }

  /**
   * 计算出口关税
   * 基于产品类型和目的国
   */
  calculateExportDuty(
    amount: number, 
    productType: string, 
    destinationCountry: string
  ): number {
    // 简化的关税计算，实际应用中需要根据具体产品和国家的关税表
    // 这里使用默认税率，实际应从关税数据库查询
    let baseRate = 0.05; // 5% 基础关税率
    
    // 根据产品类型调整税率
    switch (productType.toLowerCase()) {
      case 'electronics':
      case 'led products':
        baseRate = 0.08; // 8% 电子产品税率
        break;
      case 'textiles':
        baseRate = 0.12; // 12% 纺织品税率
        break;
      case 'machinery':
        baseRate = 0.06; // 6% 机械产品税率
        break;
      case 'chemicals':
        baseRate = 0.10; // 10% 化学品税率
        break;
      case 'food':
        baseRate = 0.15; // 15% 食品税率
        break;
      default:
        baseRate = 0.05; // 默认税率
    }
    
    // 根据目的国调整税率（简化处理）
    switch (destinationCountry.toLowerCase()) {
      case 'usa':
      case 'united states':
        baseRate = baseRate * 1.1; // 美国税率上浮10%
        break;
      case 'germany':
      case 'deutschland':
        baseRate = baseRate * 0.95; // 德国税率下调5%
        break;
      case 'uk':
      case 'united kingdom':
        baseRate = baseRate * 1.05; // 英国税率上浮5%
        break;
      case 'france':
        baseRate = baseRate * 1.02; // 法国税率上浮2%
        break;
      case 'japan':
        baseRate = baseRate * 0.98; // 日本税率下调2%
        break;
      default:
        // 其他国家使用基础税率
        break;
    }
    
    return amount * baseRate;
  }

  /**
   * 计算保险费
   * 根据贸易条件
   */
  calculateInsurance(
    baseAmount: number, 
    tradeTerms: TradeTerms
  ): number {
    // CIF条件下保险费通常为基础金额的1.1%
    if (tradeTerms === TradeTerms.CIF) {
      return baseAmount * 0.011;
    }
    
    // DDP条件下保险费通常为基础金额的1.3%
    if (tradeTerms === TradeTerms.DDP) {
      return baseAmount * 0.013;
    }
    
    // FOB条件下客户通常自己购买保险，但我们可以提供作为参考
    // 或者对于其他条件，保险费为0
    return 0;
  }

  /**
   * 计算手续费
   * 基于客户信用等级
   */
  calculateHandlingFee(
    amount: number, 
    customerCreditLevel: string
  ): number {
    // 基础手续费率为3%
    let baseFeeRate = 0.03;
    
    // 根据客户信用等级计算折扣
    let discount = 1.0;
    switch (customerCreditLevel.toUpperCase()) {
      case 'AAA':
        discount = 0.90; // AAA级客户 - 10%折扣
        break;
      case 'AA':
        discount = 0.95; // AA级客户 - 5%折扣
        break;
      case 'A':
        discount = 0.98; // A级客户 - 2%折扣
        break;
      case 'B':
        discount = 1.0; // B级客户 - 无折扣
        break;
      case 'C':
        discount = 1.1; // C级客户 - 10%附加费
        break;
      default:
        discount = 1.0;
    }
    
    return amount * baseFeeRate * discount;
  }

  /**
   * 计算国际运费（仅CIF和DDP条件下）
   */
  calculateInternationalFreight(
    weight: number,
    volume: number,
    distance: number,
    tradeTerms: TradeTerms
  ): number {
    if (tradeTerms !== TradeTerms.CIF && tradeTerms !== TradeTerms.DDP) {
      return 0; // 非CIF和DDP条件下，国际运费由客户承担
    }
    
    // 计算计费重量（海运标准）
    const volumeWeight = volume / 1000; // 1m³ = 1000kg (海运标准)
    const chargeableWeight = Math.max(weight, volumeWeight);
    
    // 基础海运费率（美元/kg）
    let baseRate = 2.0; // 2美元/kg
    
    // 根据距离调整费率
    if (distance > 15000) baseRate = 3.0; // 超长距离
    else if (distance > 10000) baseRate = 2.5; // 长距离
    else if (distance > 5000) baseRate = 2.2; // 中长距离
    else if (distance > 2000) baseRate = 2.0; // 中距离
    else baseRate = 1.8; // 短距离
    
    const baseFreight = chargeableWeight * baseRate;
    const fuelSurcharge = baseFreight * 0.12; // 燃油附加费 12%
    const documentationFee = 50; // 文件费 50美元
    
    return baseFreight + fuelSurcharge + documentationFee;
  }

  /**
   * 计算进口关税（仅DDP条件下）
   */
  calculateImportDuty(
    amount: number,
    destinationCountry: string,
    tradeTerms: TradeTerms
  ): number {
    if (tradeTerms !== TradeTerms.DDP) {
      return 0; // 非DDP条件下，进口关税由客户承担
    }
    
    // DDP条件下，供应商需要支付进口关税
    // 简化的税率计算
    let baseRate = 0.08; // 默认8%进口关税
    
    // 根据目的国调整税率
    switch (destinationCountry.toLowerCase()) {
      case 'usa':
      case 'united states':
        baseRate = 0.09; // 美国9%
        break;
      case 'germany':
      case 'deutschland':
        baseRate = 0.07; // 德国7%
        break;
      case 'japan':
        baseRate = 0.06; // 日本6%
        break;
      default:
        baseRate = 0.08; // 默认税率
    }
    
    return amount * baseRate;
  }

  /**
   * 主要的报价计算方法
   */
  calculateQuotation(params: CalculationParams): QuotationCalculationResult {
    const {
      totalProductCost,
      weight,
      volume,
      distance,
      origin,
      destination,
      tradeTerms,
      destinationCountry,
      productType,
      customerCreditLevel,
      currency
    } = params;
    
    // 计算各项成本
    const domesticFreight = this.calculateDomesticShipping({
      weight,
      volume,
      distance,
      origin,
      destination
    });
    
    const exportDuty = this.calculateExportDuty(totalProductCost, productType, destinationCountry);
    
    const internationalFreight = this.calculateInternationalFreight(
      weight,
      volume,
      distance,
      tradeTerms
    );
    
    const insurance = this.calculateInsurance(
      totalProductCost + domesticFreight + internationalFreight,
      tradeTerms
    );
    
    const importDuty = this.calculateImportDuty(
      totalProductCost + domesticFreight + internationalFreight + insurance,
      destinationCountry,
      tradeTerms
    );
    
    // 计算手续费（根据客户信用等级）
    let handlingFeeRate = 0.02; // 默认2%
    switch (customerCreditLevel?.toUpperCase()) {
      case 'AA': handlingFeeRate = 0.01; break; // AA级客户1%
      case 'A': handlingFeeRate = 0.015; break; // A级客户1.5%
      case 'B': handlingFeeRate = 0.025; break; // B级客户2.5%
      case 'C': handlingFeeRate = 0.03; break; // C级客户3%
      default: handlingFeeRate = 0.02;
    }
    
    const handlingFee = (totalProductCost + domesticFreight + exportDuty + internationalFreight + insurance + importDuty) * handlingFeeRate;
    
    // 其他费用（固定值）
    const otherCosts = 100; // 固定其他费用100美元
    
    // 计算总成本
    const totalCost = totalProductCost + domesticFreight + exportDuty + internationalFreight + insurance + importDuty + handlingFee + otherCosts;
    
    // 计算利润率（根据贸易条件和客户信用等级）
    let profitMargin = 0.15; // 默认15%利润率
    switch (tradeTerms) {
      case TradeTerms.FOB: profitMargin = 0.15; break;
      case TradeTerms.CIF: profitMargin = 0.12; break;
      case TradeTerms.EXW: profitMargin = 0.18; break;
      case TradeTerms.DDP: profitMargin = 0.10; break;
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
    
    // 计算利润金额
    const profitAmount = totalCost * profitMargin;
    
    // 计算总报价金额
    const totalAmount = totalCost + profitAmount;
    
    // 成本分解项
    const costBreakdown = [
      {
        id: `cost_${Date.now()}_product`,
        costType: CostType.PRODUCT_COST,
        description: '产品成本',
        amount: totalProductCost,
        currency,
        percentage: (totalProductCost / totalAmount) * 100
      },
      {
        id: `cost_${Date.now()}_domestic_freight`,
        costType: CostType.DOMESTIC_FREIGHT,
        description: '国内运费',
        amount: domesticFreight,
        currency,
        percentage: (domesticFreight / totalAmount) * 100
      },
      {
        id: `cost_${Date.now()}_export_duty`,
        costType: CostType.EXPORT_DUTY,
        description: '出口关税',
        amount: exportDuty,
        currency,
        percentage: (exportDuty / totalAmount) * 100
      },
      {
        id: `cost_${Date.now()}_international_freight`,
        costType: CostType.INTERNATIONAL_FREIGHT,
        description: '国际运费',
        amount: internationalFreight,
        currency,
        percentage: (internationalFreight / totalAmount) * 100
      },
      {
        id: `cost_${Date.now()}_insurance`,
        costType: CostType.INSURANCE,
        description: '保险费',
        amount: insurance,
        currency,
        percentage: (insurance / totalAmount) * 100
      },
      {
        id: `cost_${Date.now()}_import_duty`,
        costType: CostType.IMPORT_DUTY,
        description: '进口关税',
        amount: importDuty,
        currency,
        percentage: (importDuty / totalAmount) * 100
      },
      {
        id: `cost_${Date.now()}_handling`,
        costType: CostType.HANDLING_FEE,
        description: '手续费',
        amount: handlingFee,
        currency,
        percentage: (handlingFee / totalAmount) * 100
      },
      {
        id: `cost_${Date.now()}_other`,
        costType: CostType.OTHER,
        description: '其他费用',
        amount: otherCosts,
        currency,
        percentage: (otherCosts / totalAmount) * 100
      }
    ];
    
    return {
      totalAmount,
      costBreakdown,
      profitMargin,
      profitAmount
    };
  }

  /**
   * 计算CIF价格（成本+保险+运费）
   * 公式：CIF = (FOB + F) / (1 - I)
   * 其中 F 是国际运费，I 是保险费率
   */
  calculateCIFPrice(FOBPrice: number, freight: number, insuranceRate: number = 0.011): number {
    return (FOBPrice + freight) / (1 - insuranceRate);
  }

  /**
   * 为客户提供建议
   */
  getCostOptimizationSuggestions(
    result: QuotationCalculationResult,
    params: CalculationParams
  ): string[] {
    const suggestions: string[] = [];
    
    // 检查各项成本占比是否过高
    const costBreakdown = result.costBreakdown;
    
    costBreakdown.forEach(item => {
      if (item.percentage && item.percentage > 25) { // 如果某项成本占比超过25%
        switch (item.costType) {
          case CostType.DOMESTIC_FREIGHT:
            suggestions.push('考虑优化包装方式以减少体积，从而降低运费');
            suggestions.push('寻找更便利的物流渠道或批量运输以获得折扣');
            break;
          case CostType.EXPORT_DUTY:
            suggestions.push('研究是否有贸易协定可降低关税');
            suggestions.push('考虑改变产品分类以适用更低的关税税率');
            break;
          case CostType.INSURANCE:
            suggestions.push('评估是否需要全额保险，或选择更经济的保险方案');
            break;
          case CostType.HANDLING_FEE:
            suggestions.push('提升客户信用等级可降低手续费');
            break;
          default:
            break;
        }
      }
    });
    
    // 根据运输距离提供优化建议
    if (params.distance > 10000) {
      suggestions.push('长距离运输建议考虑海运以降低成本');
      suggestions.push('可以考虑在目的国附近设立仓库以减少运输成本');
    } else if (params.distance < 500) {
      suggestions.push('短距离运输建议考虑陆运以提高效率');
    }
    
    // 根据贸易条款提供建议
    if (params.tradeTerms === TradeTerms.DDP) {
      suggestions.push('DDP条款成本较高，可考虑与客户协商改为CIF或FOB');
    }
    
    // 根据订单量提供批量折扣建议
    if (params.quantity > 1000) {
      suggestions.push('大订单可考虑提供批量折扣以增加竞争力');
    }
    
    return suggestions;
  }
}

// 导出默认实例
export const quotationCalculationService = new QuotationCalculationService();