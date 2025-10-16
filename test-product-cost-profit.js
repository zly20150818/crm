// 测试产品成本价与利润率的关系
async function testProductCostAndProfitMargin() {
  try {
    console.log('测试产品成本价与利润率的关系...');
    
    // 1. 获取报价计算示例数据
    console.log('\n1. 获取报价计算示例数据...');
    const response = await fetch('http://localhost:3000/api/quotations/calculate');
    
    if (!response.ok) {
      console.error('获取报价计算示例数据失败');
      return;
    }
    
    const result = await response.json();
    console.log('示例报价计算成功!');
    
    // 2. 显示当前的计算方式
    console.log('\n2. 当前的计算方式:');
    console.log('  总产品成本:', result.exampleParams.totalProductCost.toFixed(2), result.exampleParams.currency);
    console.log('  利润率:', (result.data.profitMargin * 100).toFixed(2) + '%');
    console.log('  利润金额:', result.data.profitAmount.toFixed(2), result.exampleParams.currency);
    console.log('  总报价金额:', result.data.totalAmount.toFixed(2), result.exampleParams.currency);
    
    // 3. 分析产品项目中的单价显示
    console.log('\n3. 报价项目中的单价显示:');
    console.log('  在报价项目中，我们显示的是产品的原始单价，而不是包含利润的单价');
    console.log('  这是为了保持透明度，让客户知道产品的基础成本');
    
    // 4. 讨论是否应该显示包含利润的单价
    console.log('\n4. 关于是否显示包含利润的单价的分析:');
    console.log('  方案一: 显示原始产品单价');
    console.log('    优点: 透明度高，客户清楚产品基础成本');
    console.log('    缺点: 客户可能据此推算利润率');
    
    console.log('  方案二: 显示包含利润的单价');
    console.log('    优点: 防止客户推算利润率，保护商业机密');
    console.log('    缺点: 可能显得不够透明，客户可能质疑价格构成');
    
    // 5. 计算两种方案的数值
    console.log('\n5. 两种方案的数值对比:');
    
    // 假设一个产品单价为100元，数量为100个
    const productUnitPrice = 100;
    const quantity = 100;
    const totalProductCost = productUnitPrice * quantity;
    
    // 使用示例中的利润率
    const profitMargin = result.data.profitMargin;
    const totalCost = totalProductCost; // 简化计算，只考虑产品成本
    const profitAmount = totalCost * profitMargin;
    const totalAmount = totalCost + profitAmount;
    
    // 方案一: 原始单价
    console.log('  方案一 (原始单价):');
    console.log('    单价:', productUnitPrice.toFixed(2));
    console.log('    数量:', quantity);
    console.log('    小计:', (productUnitPrice * quantity).toFixed(2));
    
    // 方案二: 包含利润的单价
    const unitPriceWithProfit = totalAmount / quantity;
    console.log('  方案二 (包含利润的单价):');
    console.log('    单价:', unitPriceWithProfit.toFixed(2));
    console.log('    数量:', quantity);
    console.log('    小计:', (unitPriceWithProfit * quantity).toFixed(2));
    
    // 6. 建议
    console.log('\n6. 建议:');
    console.log('  为了平衡透明度和商业机密保护，建议采用以下策略:');
    console.log('  a. 在客户视图中隐藏总产品成本和详细的成本分解');
    console.log('  b. 在报价项目中继续显示原始产品单价，保持透明度');
    console.log('  c. 在商务谈判中强调整体价值而非单项成本');
    console.log('  d. 通过服务、质量、交货时间等非价格因素提升竞争力');
    
  } catch (error) {
    console.error('测试过程中出错:', error);
  }
}

// 执行测试
testProductCostAndProfitMargin();