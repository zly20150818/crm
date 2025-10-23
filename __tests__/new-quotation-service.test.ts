// __tests__/new-quotation-service.test.ts
import { newQuotationService } from '../services/trade/NewQuotationService';
import { TradeTerms } from '../types/trade';

describe('NewQuotationService', () => {
  describe('calculateFOBQuotation', () => {
    it('should calculate FOB quotation correctly based on the provided example', () => {
      // 根据您提供的示例数据进行测试
      const params = {
        productCost: 25.00,        // 产品单价（含税）
        quantity: 5000,            // 数量
        packagingCost: 1.50,       // 包装费用（每件）
        inlandFreight: 1000,       // 内陆运费
        customsFee: 500,           // 报关费用
        portCharges: 300,          // 港杂费
        otherDomesticFees: 300,    // 其他国内费用
        vatRate: 0.13,             // 增值税率 13%
        exportTaxRefundRate: 0.13, // 出口退税率 13%
        profitRate: 0.10,          // 利润率 10%
        tradeTerms: TradeTerms.FOB,
        currency: 'USD'
      };

      const result = newQuotationService.calculateFOBQuotation(params);

      // 验证计算结果
      expect(result.totalAmount).toBeCloseTo(131292.30, 2);
      expect(result.unitPrice).toBeCloseTo(26.26, 2);
      expect(result.profitMargin).toBeCloseTo(0.10, 2);
      expect(result.profitAmount).toBeCloseTo(11935.66, 2);
      expect(result.totalCostWithoutProfit).toBeCloseTo(119356.64, 2);

      // 验证成本分解
      expect(result.costBreakdown).toHaveLength(3);
      
      // 产品成本（含退税）
      const productCostItem = result.costBreakdown.find(item => item.id === 'product_cost');
      expect(productCostItem).toBeDefined();
      expect(productCostItem?.amount).toBeCloseTo(117256.64, 2);
      expect(productCostItem?.percentage).toBeCloseTo(89.3, 1);
      
      // 国内段费用
      const domesticFeesItem = result.costBreakdown.find(item => item.id === 'domestic_fees');
      expect(domesticFeesItem).toBeDefined();
      expect(domesticFeesItem?.amount).toBeCloseTo(2100.00, 2);
      expect(domesticFeesItem?.percentage).toBeCloseTo(1.6, 1);
      
      // 利润
      const profitItem = result.costBreakdown.find(item => item.id === 'profit');
      expect(profitItem).toBeDefined();
      expect(profitItem?.amount).toBeCloseTo(11935.66, 2);
      expect(profitItem?.percentage).toBeCloseTo(9.1, 1);

      // 验证优化建议
      const suggestions = newQuotationService.getCostOptimizationSuggestions(result);
      expect(suggestions).toContain('产品成本占比过高，建议与供应商协商更好的价格或寻找替代供应商');
    });
  });
});