// scripts/validate-new-quotation-service.ts
// 验证新报价服务的计算逻辑

import { newQuotationService } from '../services/trade/NewQuotationService';
import { TradeTerms } from '../types/trade';

console.log('验证新报价服务的计算逻辑...\n');

// 使用您提供的示例数据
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

console.log('输入参数:');
console.log('- 产品单价（含税）:', params.productCost);
console.log('- 数量:', params.quantity);
console.log('- 包装费用（每件）:', params.packagingCost);
console.log('- 内陆运费:', params.inlandFreight);
console.log('- 报关费用:', params.customsFee);
console.log('- 港杂费:', params.portCharges);
console.log('- 其他国内费用:', params.otherDomesticFees);
console.log('- 增值税率:', params.vatRate);
console.log('- 出口退税率:', params.exportTaxRefundRate);
console.log('- 利润率:', params.profitRate);
console.log('- 贸易术语:', params.tradeTerms);
console.log('- 货币:', params.currency);
console.log('');

const result = newQuotationService.calculateFOBQuotation(params);

console.log('计算结果:');
console.log('- 总金额:', result.totalAmount.toFixed(2));
console.log('- 单价:', result.unitPrice.toFixed(2));
console.log('- 利润率:', (result.profitMargin * 100).toFixed(1) + '%');
console.log('- 利润金额:', result.profitAmount.toFixed(2));
console.log('- 不含利润的总成本:', result.totalCostWithoutProfit.toFixed(2));
console.log('');

console.log('成本分解:');
result.costBreakdown.forEach(item => {
  console.log(`- ${item.description}: ${item.currency} ${item.amount.toFixed(2)} (${item.percentage?.toFixed(1)}%)`);
});
console.log('');

console.log('优化建议:');
const suggestions = newQuotationService.getCostOptimizationSuggestions(result);
if (suggestions.length > 0) {
  suggestions.forEach((suggestion, index) => {
    console.log(`${index + 1}. ${suggestion}`);
  });
} else {
  console.log('暂无优化建议');
}
console.log('');

// 验证结果是否与示例一致
console.log('验证结果:');
const expectedResults = {
  totalAmount: 131292.30,
  unitPrice: 26.26,
  profitMargin: 0.10,
  profitAmount: 11935.66,
  totalCostWithoutProfit: 119356.64
};

const tolerance = 0.01; // 容差范围

const isTotalAmountCorrect = Math.abs(result.totalAmount - expectedResults.totalAmount) < tolerance;
const isUnitPriceCorrect = Math.abs(result.unitPrice - expectedResults.unitPrice) < tolerance;
const isProfitMarginCorrect = Math.abs(result.profitMargin - expectedResults.profitMargin) < tolerance;
const isProfitAmountCorrect = Math.abs(result.profitAmount - expectedResults.profitAmount) < tolerance;
const isTotalCostWithoutProfitCorrect = Math.abs(result.totalCostWithoutProfit - expectedResults.totalCostWithoutProfit) < tolerance;

console.log(`总金额正确: ${isTotalAmountCorrect} (期望: ${expectedResults.totalAmount}, 实际: ${result.totalAmount.toFixed(2)})`);
console.log(`单价正确: ${isUnitPriceCorrect} (期望: ${expectedResults.unitPrice}, 实际: ${result.unitPrice.toFixed(2)})`);
console.log(`利润率正确: ${isProfitMarginCorrect} (期望: ${(expectedResults.profitMargin * 100).toFixed(1)}%, 实际: ${(result.profitMargin * 100).toFixed(1)}%)`);
console.log(`利润金额正确: ${isProfitAmountCorrect} (期望: ${expectedResults.profitAmount}, 实际: ${result.profitAmount.toFixed(2)})`);
console.log(`不含利润的总成本正确: ${isTotalCostWithoutProfitCorrect} (期望: ${expectedResults.totalCostWithoutProfit}, 实际: ${result.totalCostWithoutProfit.toFixed(2)})`);

const allCorrect = isTotalAmountCorrect && isUnitPriceCorrect && isProfitMarginCorrect && isProfitAmountCorrect && isTotalCostWithoutProfitCorrect;
console.log(`\n所有计算结果${allCorrect ? '正确' : '存在误差'}!`);