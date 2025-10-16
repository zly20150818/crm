// 测试客户是否能通过报价信息推算利润率
async function testProfitMarginCalculation() {
  try {
    console.log('测试客户是否能通过报价信息推算利润率...');
    
    // 1. 获取报价计算示例数据
    console.log('\n1. 获取报价计算示例数据...');
    const response = await fetch('http://localhost:3000/api/quotations/calculate');
    
    if (!response.ok) {
      console.error('获取报价计算示例数据失败');
      return;
    }
    
    const result = await response.json();
    console.log('示例报价计算成功!');
    
    // 2. 显示客户可见的信息
    console.log('\n2. 客户可见的信息:');
    console.log('  总产品成本:', result.exampleParams.totalProductCost.toFixed(2), result.exampleParams.currency);
    console.log('  总报价金额:', result.data.totalAmount.toFixed(2), result.exampleParams.currency);
    
    // 3. 显示详细的成本分解（客户不可见，仅内部参考）
    console.log('\n3. 详细的成本分解（仅内部参考）:');
    result.data.costBreakdown.forEach(item => {
      console.log(`  ${item.description}: ${item.amount.toFixed(2)} ${item.currency}`);
    });
    
    // 4. 计算客户可能的推算
    console.log('\n4. 客户可能的推算:');
    const totalProductCost = result.exampleParams.totalProductCost;
    const totalAmount = result.data.totalAmount;
    const otherCosts = result.data.costBreakdown
      .filter(item => item.description !== '产品成本')
      .reduce((sum, item) => sum + item.amount, 0);
    
    console.log('  客户可能认为的其他费用总和:', otherCosts.toFixed(2));
    console.log('  客户可能推算的利润:', (totalAmount - totalProductCost - otherCosts).toFixed(2));
    console.log('  客户可能推算的利润率:', (((totalAmount - totalProductCost - otherCosts) / (totalProductCost + otherCosts)) * 100).toFixed(2) + '%');
    
    // 5. 实际的利润率计算
    console.log('\n5. 实际的利润率计算:');
    console.log('  实际利润率:', (result.data.profitMargin * 100).toFixed(2) + '%');
    console.log('  实际利润金额:', result.data.profitAmount.toFixed(2), result.exampleParams.currency);
    
    // 6. 分析结论
    console.log('\n6. 分析结论:');
    console.log('  客户确实可以通过总报价和产品成本大致推算出利润率');
    console.log('  但精确计算较为困难，因为我们使用了复杂的成本计算模型');
    console.log('  包括多种费用类型、贸易条件调整、客户信用等级等因素');
    
    // 7. 改进建议
    console.log('\n7. 改进建议:');
    console.log('  a. 可以在报价中使用更复杂的定价策略，使推算更加困难');
    console.log('  b. 强调报价的有效期，避免客户有过多时间分析');
    console.log('  c. 提供打包价格而非详细分解，仅在必要时提供细节');
    console.log('  d. 在商务谈判中强调服务价值而非仅仅价格');
    
  } catch (error) {
    console.error('测试过程中出错:', error);
  }
}

// 执行测试
testProfitMarginCalculation();