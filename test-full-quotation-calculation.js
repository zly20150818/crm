// 测试完整的报价计算功能，包括关税、利润率等
async function testFullQuotationCalculation() {
  try {
    console.log('开始测试完整的报价计算功能...');
    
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
    console.log('使用客户:', customer.name, '- 信用等级:', customer.creditLevel, '- 货币偏好:', customer.currency);
    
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
    console.log('使用产品:', product.name_cn || product.name_en, '- 单价:', product.unitPrice);
    
    // 2. 准备报价计算参数
    console.log('\n2. 准备报价计算参数...');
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
      tradeTerms: "FOB",                     // 贸易条件
      destinationCountry: "美国",            // 目的国
      productType: "LED Products",           // 产品类型
      
      // 客户参数
      customerCreditLevel: customer.creditLevel || "A",  // 客户信用等级
      
      // 其他参数
      currency: customer.currency || "USD"   // 货币
    };
    
    console.log('计算参数:', JSON.stringify(calculationParams, null, 2));
    
    // 3. 调用报价计算API
    console.log('\n3. 调用报价计算API...');
    const calculationResponse = await fetch('http://localhost:3000/api/quotations/calculate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(calculationParams),
    });
    
    if (!calculationResponse.ok) {
      const errorData = await calculationResponse.json();
      console.error('报价计算失败:', errorData.error);
      return;
    }
    
    const calculationResult = await calculationResponse.json();
    console.log('报价计算成功!');
    console.log('总报价金额:', calculationResult.data.totalAmount.toFixed(2), calculationResult.exampleParams?.currency || 'USD');
    console.log('利润率:', (calculationResult.data.profitMargin * 100).toFixed(2) + '%');
    console.log('利润金额:', calculationResult.data.profitAmount.toFixed(2), calculationResult.exampleParams?.currency || 'USD');
    
    // 4. 显示详细的成本分解
    console.log('\n4. 详细的成本分解:');
    calculationResult.data.costBreakdown.forEach(item => {
      console.log(`  ${item.description}: ${item.amount.toFixed(2)} ${item.currency || 'USD'} (${item.percentage?.toFixed(2)}%)`);
    });
    
    // 5. 显示优化建议
    console.log('\n5. 成本优化建议:');
    if (calculationResult.suggestions && calculationResult.suggestions.length > 0) {
      calculationResult.suggestions.forEach((suggestion, index) => {
        console.log(`  ${index + 1}. ${suggestion}`);
      });
    } else {
      console.log('  暂无优化建议');
    }
    
    // 6. 创建包含完整成本分解的报价
    console.log('\n6. 创建包含完整成本分解的报价...');
    
    const today = new Date();
    const expiryDate = new Date();
    expiryDate.setDate(today.getDate() + 30); // 30天后到期
    
    const quotationData = {
      customerId: customer.id,
      quotationDate: new Date(today.toISOString().split('T')[0]),
      expiryDate: new Date(expiryDate.toISOString().split('T')[0]),
      tradeTerms: 'FOB',
      currency: customer.currency || 'USD',
      destinationCountry: '美国',
      items: [
        {
          productId: product.id,
          quantity: 1000,
          unitPrice: product.unitPrice,
          totalAmount: product.unitPrice * 1000,
          notes: ''
        }
      ],
      costBreakdowns: calculationResult.data.costBreakdown.map(item => ({
        costType: item.costType,
        description: item.description,
        amount: item.amount,
        currency: item.currency || 'USD',
        percentage: item.percentage
      }))
    };
    
    console.log('发送报价数据...');
    
    const quotationResponse = await fetch('http://localhost:3000/api/quotations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(quotationData),
    });
    
    console.log('报价响应状态:', quotationResponse.status);
    
    if (!quotationResponse.ok) {
      const errorText = await quotationResponse.text();
      console.error('创建报价失败，响应文本:', errorText);
      return;
    }
    
    const quotation = await quotationResponse.json();
    console.log('报价创建成功:', quotation.quotationNumber);
    console.log('报价总金额:', quotation.totalAmount.toFixed(2), quotation.currency);
    
    console.log('\n测试完成!');
    
  } catch (error) {
    console.error('测试过程中出错:', error);
  }
}

// 执行测试
testFullQuotationCalculation();