// scripts/validate-fob-calculation.ts
// 验证FOB报价计算逻辑

console.log('验证FOB报价计算逻辑...\n');

// 使用您提供的示例数据
const productCost = 25.00;        // 产品单价（含税）
const quantity = 5000;            // 数量
const packagingCost = 1.50;       // 包装费用（每件）
const inlandFreight = 1000;       // 内陆运费
const customsFee = 500;           // 报关费用
const portCharges = 300;          // 港杂费
const otherDomesticFees = 300;    // 其他国内费用
const vatRate = 0.13;             // 增值税率 13%
const exportTaxRefundRate = 0.13; // 出口退税率 13%
const profitRate = 0.10;          // 利润率 10%

console.log('输入参数:');
console.log('- 产品单价（含税）:', productCost);
console.log('- 数量:', quantity);
console.log('- 包装费用（每件）:', packagingCost);
console.log('- 内陆运费:', inlandFreight);
console.log('- 报关费用:', customsFee);
console.log('- 港杂费:', portCharges);
console.log('- 其他国内费用:', otherDomesticFees);
console.log('- 增值税率:', vatRate);
console.log('- 出口退税率:', exportTaxRefundRate);
console.log('- 利润率:', profitRate);
console.log('');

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
const profitAmount = totalCostWithoutProfit * profitRate;

// 10. 计算总报价金额
const totalAmount = totalCostWithoutProfit + profitAmount;

// 11. 计算单价
const unitPrice = totalAmount / quantity;

console.log('计算过程:');
console.log('- 产品不含税价格:', productCostExcludingVAT.toFixed(2));
console.log('- 总采购成本（含税）:', totalProductCost.toFixed(2));
console.log('- 总包装成本:', totalPackagingCost.toFixed(2));
console.log('- 总不含税成本（采购+包装）:', totalCostExcludingVAT.toFixed(2));
console.log('- 可获得的退税总额:', totalTaxRefund.toFixed(2));
console.log('- 实际采购成本（扣除退税后）:', actualProductCost.toFixed(2));
console.log('- 国内段费用总和:', totalDomesticFees.toFixed(2));
console.log('- 总成本（不含利润）:', totalCostWithoutProfit.toFixed(2));
console.log('- 利润金额:', profitAmount.toFixed(2));
console.log('- 总报价金额:', totalAmount.toFixed(2));
console.log('- 单价:', unitPrice.toFixed(2));
console.log('');

console.log('计算结果:');
console.log('- 总金额:', totalAmount.toFixed(2));
console.log('- 单价:', unitPrice.toFixed(2));
console.log('- 利润率:', (profitRate * 100).toFixed(1) + '%');
console.log('- 利润金额:', profitAmount.toFixed(2));
console.log('- 不含利润的总成本:', totalCostWithoutProfit.toFixed(2));
console.log('');

console.log('成本分解:');
const productCostPercentage = (actualProductCost / totalAmount) * 100;
const domesticFeesPercentage = (totalDomesticFees / totalAmount) * 100;
const profitPercentage = (profitAmount / totalAmount) * 100;

console.log(`- 产品成本（含退税）: USD ${actualProductCost.toFixed(2)} (${productCostPercentage.toFixed(1)}%)`);
console.log(`- 国内段费用: USD ${totalDomesticFees.toFixed(2)} (${domesticFeesPercentage.toFixed(1)}%)`);
console.log(`- 利润: USD ${profitAmount.toFixed(2)} (${profitPercentage.toFixed(1)}%)`);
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

const isTotalAmountCorrect = Math.abs(totalAmount - expectedResults.totalAmount) < tolerance;
const isUnitPriceCorrect = Math.abs(unitPrice - expectedResults.unitPrice) < tolerance;
const isProfitMarginCorrect = Math.abs(profitRate - expectedResults.profitMargin) < tolerance;
const isProfitAmountCorrect = Math.abs(profitAmount - expectedResults.profitAmount) < tolerance;
const isTotalCostWithoutProfitCorrect = Math.abs(totalCostWithoutProfit - expectedResults.totalCostWithoutProfit) < tolerance;

console.log(`总金额正确: ${isTotalAmountCorrect} (期望: ${expectedResults.totalAmount}, 实际: ${totalAmount.toFixed(2)})`);
console.log(`单价正确: ${isUnitPriceCorrect} (期望: ${expectedResults.unitPrice}, 实际: ${unitPrice.toFixed(2)})`);
console.log(`利润率正确: ${isProfitMarginCorrect} (期望: ${(expectedResults.profitMargin * 100).toFixed(1)}%, 实际: ${(profitRate * 100).toFixed(1)}%)`);
console.log(`利润金额正确: ${isProfitAmountCorrect} (期望: ${expectedResults.profitAmount}, 实际: ${profitAmount.toFixed(2)})`);
console.log(`不含利润的总成本正确: ${isTotalCostWithoutProfitCorrect} (期望: ${expectedResults.totalCostWithoutProfit}, 实际: ${totalCostWithoutProfit.toFixed(2)})`);

const allCorrect = isTotalAmountCorrect && isUnitPriceCorrect && isProfitMarginCorrect && isProfitAmountCorrect && isTotalCostWithoutProfitCorrect;
console.log(`\n所有计算结果${allCorrect ? '正确' : '存在误差'}!`);

// 检查优化建议条件
console.log('\n优化建议分析:');
if (productCostPercentage > 30) {
  console.log('- 产品成本占比过高，建议与供应商协商更好的价格或寻找替代供应商');
} else {
  console.log('- 产品成本占比在合理范围内');
}