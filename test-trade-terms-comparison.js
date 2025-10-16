// 测试不同贸易条件下的报价计算对比
async function testTradeTermsComparison() {
  try {
    console.log('开始测试不同贸易条件下的报价计算对比...');
    
    // 1. 获取一个实际的客户和产品
    console.log('\n1. 获取客户和产品数据...');
    const customersResponse = await fetch('http://localhost:3000/api/quotations/data?type=customers');
    if (!customersResponse.ok) {
      console.error('获取客户列表失败');
      return;
    }
    
    const customersData = await customersResponse.json();
    const customer = customersData.customers[0];
    if (!customer) {
      console.error('没有找到客户');
      return;
    }
    console.log('使用客户:', customer.name);
    
    const productsResponse = await fetch('http://localhost:3000/api/quotations/data?type=products');
    if (!productsResponse.ok) {
      console.error('获取产品列表失败');
      return;
    }
    
    const productsData = await productsResponse.json();
    const product = productsData.products[0];
    if (!product) {
      console.error('没有找到产品');
      return;
    }
    console.log('使用产品:', product.name_cn || product.name_en);
    
    // 2. 定义不同的贸易条件
    const tradeTermsList = ['FOB', 'CIF', 'EXW', 'DDP'];
    
    // 3. 为每种贸易条件计算报价
    console.log('\n2. 为不同贸易条件计算报价...');
    const results = [];
    
    for (const tradeTerm of tradeTermsList) {
      console.log(`\n计算 ${tradeTerm} 条件下的报价...`);
      
      const calculationParams = {
        productCost: product.unitPrice,        // 产品单价
        quantity: 1000,                        // 数量
        unitPrice: product.unitPrice,          // 单价
        totalProductCost: product.unitPrice * 1000,  // 总产品成本
        
        // 物流参数
        weight: 500,                           // 总重量(kg)
        volume: 10,                            // 总体积(m³)
        distance: 12000,                       // 运输距离(km) - 上海到纽约
        origin: "上海",                        // 起运地
        destination: "纽约",                   // 目的地
        
        // 贸易参数
        tradeTerms: tradeTerm,                 // 贸易条件
        destinationCountry: "美国",            // 目的国
        productType: "LED Products",           // 产品类型
        
        // 客户参数
        customerCreditLevel: customer.creditLevel || "A",  // 客户信用等级
        
        // 其他参数
        currency: customer.currency || "USD"   // 货币
      };
      
      try {
        const calculationResponse = await fetch('http://localhost:3000/api/quotations/calculate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(calculationParams),
        });
        
        if (calculationResponse.ok) {
          const calculationResult = await calculationResponse.json();
          results.push({
            tradeTerm,
            totalAmount: calculationResult.data.totalAmount,
            profitMargin: calculationResult.data.profitMargin,
            profitAmount: calculationResult.data.profitAmount,
            costBreakdown: calculationResult.data.costBreakdown,
            suggestions: calculationResult.suggestions
          });
          
          console.log(`  ${tradeTerm} 报价: ${calculationResult.data.totalAmount.toFixed(2)} USD`);
          console.log(`  利润率: ${(calculationResult.data.profitMargin * 100).toFixed(2)}%`);
        } else {
          console.error(`  ${tradeTerm} 计算失败:`, await calculationResponse.text());
        }
      } catch (error) {
        console.error(`  ${tradeTerm} 计算出错:`, error);
      }
    }
    
    // 4. 显示对比结果
    console.log('\n3. 不同贸易条件报价对比:');
    console.log('--------------------------------------------------');
    console.log('贸易条件 |   总金额   | 利润率 |  利润金额  | 责任范围');
    console.log('--------------------------------------------------');
    
    const responsibilityMap = {
      'EXW': '卖方责任最小，买方承担所有费用和风险',
      'FOB': '卖方负责国内运输和出口清关，买方负责国际运输和进口清关',
      'CIF': '卖方负责国内运输、出口清关和国际运输及保险，买方负责进口清关',
      'DDP': '卖方责任最大，承担所有费用和风险直至目的地交货'
    };
    
    results.forEach(result => {
      console.log(
        `${result.tradeTerm.padEnd(8)} | ` +
        `${result.totalAmount.toFixed(2).padEnd(9)} | ` +
        `${(result.profitMargin * 100).toFixed(2).padEnd(5)}% | ` +
        `${result.profitAmount.toFixed(2).padEnd(9)} | ` +
        `${responsibilityMap[result.tradeTerm]}`
      );
    });
    
    console.log('--------------------------------------------------');
    
    // 5. 显示成本构成对比
    console.log('\n4. 成本构成对比:');
    results.forEach(result => {
      console.log(`\n${result.tradeTerm} 条件下的成本构成:`);
      result.costBreakdown.forEach(item => {
        if (item.amount > 0) {
          console.log(`  ${item.description}: ${item.amount.toFixed(2)} USD (${item.percentage?.toFixed(2)}%)`);
        }
      });
    });
    
    // 6. 显示优化建议
    console.log('\n5. 针对不同贸易条件的优化建议:');
    results.forEach(result => {
      if (result.suggestions && result.suggestions.length > 0) {
        console.log(`\n${result.tradeTerm} 条件下的建议:`);
        result.suggestions.forEach((suggestion, index) => {
          console.log(`  ${index + 1}. ${suggestion}`);
        });
      }
    });
    
    console.log('\n测试完成!');
    
  } catch (error) {
    console.error('测试过程中出错:', error);
  }
}

// 执行测试
testTradeTermsComparison();