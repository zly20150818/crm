// scripts/multi-product-quotation-calc.ts
// 多产品报价计算示例

interface ProductQuotationParams {
  productName: string;
  productCost: number;        // 产品单价（含税）
  quantity: number;           // 数量
  packagingCost: number;      // 包装费用（每件）
  vatRate: number;            // 增值税率
  exportTaxRefundRate: number; // 出口退税率
}

interface DomesticFees {
  inlandFreight: number;      // 内陆运费总额
  customsFee: number;         // 报关费用
  portCharges: number;        // 港杂费
  otherDomesticFees: number;  // 其他国内费用
}

console.log('多产品报价计算示例\n');

// 示例：包含3个不同产品的报价
const products: ProductQuotationParams[] = [
  {
    productName: 'T恤',
    productCost: 25.00,
    quantity: 5000,
    packagingCost: 1.50,
    vatRate: 0.13,
    exportTaxRefundRate: 0.13
  },
  {
    productName: '牛仔裤',
    productCost: 35.00,
    quantity: 3000,
    packagingCost: 2.00,
    vatRate: 0.13,
    exportTaxRefundRate: 0.13
  },
  {
    productName: '夹克',
    productCost: 60.00,
    quantity: 1000,
    packagingCost: 3.00,
    vatRate: 0.13,
    exportTaxRefundRate: 0.13
  }
];

const domesticFees: DomesticFees = {
  inlandFreight: 2000,       // 内陆运费
  customsFee: 1000,          // 报关费用
  portCharges: 500,          // 港杂费
  otherDomesticFees: 500     // 其他国内费用
};

const overallProfitRate = 0.10;     // 整体利润率 10%

console.log('产品信息:');
products.forEach((product, index) => {
  console.log(`${index + 1}. ${product.productName}`);
  console.log(`   - 产品单价（含税）: ${product.productCost}`);
  console.log(`   - 数量: ${product.quantity}`);
  console.log(`   - 包装费用（每件）: ${product.packagingCost}`);
  console.log('');
});

console.log('国内段费用:');
console.log('- 内陆运费:', domesticFees.inlandFreight);
console.log('- 报关费用:', domesticFees.customsFee);
console.log('- 港杂费:', domesticFees.portCharges);
console.log('- 其他国内费用:', domesticFees.otherDomesticFees);
console.log('- 总国内段费用:', 
  domesticFees.inlandFreight + domesticFees.customsFee + 
  domesticFees.portCharges + domesticFees.otherDomesticFees);
console.log('');

console.log('整体利润率:', (overallProfitRate * 100).toFixed(1) + '%');
console.log('');

// 分别计算每个产品的成本
interface ProductCostBreakdown {
  productName: string;
  productCost: number;
  quantity: number;
  totalProductCost: number;      // 总采购成本（含税）
  totalPackagingCost: number;    // 总包装成本
  totalCostExcludingVAT: number; // 总不含税成本
  totalTaxRefund: number;        // 总退税金额
  actualProductCost: number;     // 实际采购成本（扣除退税后）
  unitCost: number;              // 单位成本
  totalCost: number;             // 该产品的总成本
}

const productCostBreakdowns: ProductCostBreakdown[] = [];

console.log('各产品成本计算:');
products.forEach((product, index) => {
  console.log(`\n${index + 1}. ${product.productName}:`);
  
  // 1. 计算总采购成本（含税）
  const totalProductCost = product.productCost * product.quantity;
  
  // 2. 计算总包装成本
  const totalPackagingCost = product.packagingCost * product.quantity;
  
  // 3. 计算总不含税成本
  const totalCostExcludingVAT = (totalProductCost + totalPackagingCost) / (1 + product.vatRate);
  
  // 4. 计算可获得的退税总额
  const totalTaxRefund = totalCostExcludingVAT * product.exportTaxRefundRate;
  
  // 5. 计算实际采购成本（扣除退税后）
  const actualProductCost = totalProductCost + totalPackagingCost - totalTaxRefund;
  
  // 6. 计算单位成本
  const unitCost = actualProductCost / product.quantity;
  
  // 7. 该产品的总成本
  const totalCost = actualProductCost;
  
  productCostBreakdowns.push({
    productName: product.productName,
    productCost: product.productCost,
    quantity: product.quantity,
    totalProductCost,
    totalPackagingCost,
    totalCostExcludingVAT,
    totalTaxRefund,
    actualProductCost,
    unitCost,
    totalCost
  });
  
  console.log(`   - 总采购成本（含税）: ${totalProductCost.toFixed(2)}`);
  console.log(`   - 总包装成本: ${totalPackagingCost.toFixed(2)}`);
  console.log(`   - 总不含税成本: ${totalCostExcludingVAT.toFixed(2)}`);
  console.log(`   - 可获得的退税总额: ${totalTaxRefund.toFixed(2)}`);
  console.log(`   - 实际采购成本（扣除退税后）: ${actualProductCost.toFixed(2)}`);
  console.log(`   - 单位成本: ${unitCost.toFixed(2)}`);
});

// 计算所有产品的总成本
const totalProductsCost = productCostBreakdowns.reduce((sum, product) => sum + product.actualProductCost, 0);

// 计算国内段费用总和
const totalDomesticExpenses = domesticFees.inlandFreight + domesticFees.customsFee + 
                             domesticFees.portCharges + domesticFees.otherDomesticFees;

// 计算总成本（不含利润）
const totalCostExclProfit = totalProductsCost + totalDomesticExpenses;

// 计算利润
const totalProfitAmount = totalCostExclProfit * overallProfitRate;

// 计算总报价金额
const totalQuotationAmount = totalCostExclProfit + totalProfitAmount;

console.log('\n=== 总体成本汇总 ===');
console.log('所有产品实际采购成本总和:', totalProductsCost.toFixed(2));
console.log('国内段费用总和:', totalDomesticExpenses.toFixed(2));
console.log('总成本（不含利润）:', totalCostExclProfit.toFixed(2));
console.log('利润金额:', totalProfitAmount.toFixed(2));
console.log('总报价金额:', totalQuotationAmount.toFixed(2));
console.log('');

// 计算每个产品的单价和总价（包含分摊的国内费用和利润）
console.log('=== 各产品最终报价 ===');
productCostBreakdowns.forEach((product, index) => {
  // 计算该产品分摊的国内费用（按成本比例分摊）
  const domesticFeesAllocation = totalDomesticExpenses * (product.actualProductCost / totalProductsCost);
  
  // 计算该产品的总成本（含分摊的国内费用）
  const productTotalCostWithDomestic = product.actualProductCost + domesticFeesAllocation;
  
  // 计算该产品分摊的利润（按成本比例分摊）
  const profitAllocation = totalProfitAmount * (productTotalCostWithDomestic / totalCostExclProfit);
  
  // 计算该产品的总价
  const productTotalPrice = productTotalCostWithDomestic + profitAllocation;
  
  // 计算该产品的单价
  const productUnitPrice = productTotalPrice / product.quantity;
  
  console.log(`${index + 1}. ${product.productName}:`);
  console.log(`   - 数量: ${product.quantity}`);
  console.log(`   - 单位成本: ${product.unitCost.toFixed(2)}`);
  console.log(`   - 分摊的国内费用: ${domesticFeesAllocation.toFixed(2)}`);
  console.log(`   - 分摊的利润: ${profitAllocation.toFixed(2)}`);
  console.log(`   - 单价: ${productUnitPrice.toFixed(2)}`);
  console.log(`   - 总价: ${productTotalPrice.toFixed(2)}`);
  console.log('');
});

// 总结
console.log('=== 报价总结 ===');
console.log('报价总金额:', totalQuotationAmount.toFixed(2));

// 验证计算是否正确
const calculatedTotal = productCostBreakdowns.reduce((sum, product) => {
  const domesticFeesAllocation = totalDomesticExpenses * (product.actualProductCost / totalProductsCost);
  const productTotalCostWithDomestic = product.actualProductCost + domesticFeesAllocation;
  const profitAllocation = totalProfitAmount * (productTotalCostWithDomestic / totalCostExclProfit);
  return sum + productTotalCostWithDomestic + profitAllocation;
}, 0);

console.log('各产品总价之和:', calculatedTotal.toFixed(2));
console.log('计算一致性检查:', Math.abs(totalQuotationAmount - calculatedTotal) < 0.01 ? '通过' : '不一致');