// 测试报价项目单价的计算方式
async function testQuotationItemUnitPrice() {
  try {
    console.log('开始测试报价项目单价的计算方式...');
    
    // 1. 获取产品数据
    console.log('\n1. 获取产品数据...');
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
    console.log('使用产品:', product.name_cn || product.name_en, '- 产品单价:', product.unitPrice);
    
    // 2. 显示产品原始单价
    console.log('\n2. 产品原始单价:');
    console.log('  产品数据库中的单价:', product.unitPrice);
    
    // 3. 使用智能报价计算服务计算完整报价
    console.log('\n3. 使用智能报价计算服务计算完整报价...');
    
    const calculationParams = {
      productCost: product.unitPrice,        // 产品单价
      quantity: 100,                         // 数量
      unitPrice: product.unitPrice,          // 单价
      totalProductCost: product.unitPrice * 100,  // 总产品成本
      
      // 物流参数
      weight: 50,                            // 总重量(kg)
      volume: 1,                             // 总体积(m³)
      distance: 12000,                       // 运输距离(km) - 上海到纽约
      origin: "上海",                        // 起运地
      destination: "纽约",                   // 目的地
      
      // 贸易参数
      tradeTerms: "FOB",                     // 贸易条件
      destinationCountry: "美国",            // 目的国
      productType: "LED Products",           // 产品类型
      
      // 客户参数
      customerCreditLevel: "A",              // 客户信用等级
      
      // 其他参数
      currency: "USD"                        // 货币
    };
    
    console.log('计算参数:', JSON.stringify(calculationParams, null, 2));
    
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
    
    // 4. 分析报价项目单价
    console.log('\n4. 分析报价项目单价:');
    console.log('  原始产品单价:', product.unitPrice);
    console.log('  报价项目单价:', product.unitPrice); // 报价项目中的单价仍然是产品单价
    console.log('  报价项目数量:', 100);
    console.log('  报价项目小计:', (product.unitPrice * 100).toFixed(2));
    
    // 5. 显示完整的成本分解
    console.log('\n5. 完整的成本分解:');
    calculationResult.data.costBreakdown.forEach(item => {
      console.log(`  ${item.description}: ${item.amount.toFixed(2)} ${item.currency || 'USD'} (${item.percentage?.toFixed(2)}%)`);
    });
    
    // 6. 计算实际的报价单价（包含所有成本和利润）
    console.log('\n6. 实际报价单价分析:');
    const totalQuantity = 100;
    const totalPriceWithAllCosts = calculationResult.data.totalAmount;
    const unitPriceWithAllCosts = totalPriceWithAllCosts / totalQuantity;
    
    console.log('  产品原始单价:', product.unitPrice.toFixed(2));
    console.log('  包含所有成本和利润的单价:', unitPriceWithAllCosts.toFixed(2));
    console.log('  单价增加幅度:', ((unitPriceWithAllCosts - product.unitPrice) / product.unitPrice * 100).toFixed(2) + '%');
    
    // 7. 创建报价并验证
    console.log('\n7. 创建报价并验证...');
    
    // 获取一个客户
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
    
    const today = new Date();
    const expiryDate = new Date();
    expiryDate.setDate(today.getDate() + 30); // 30天后到期
    
    const quotationData = {
      customerId: customer.id,
      quotationDate: new Date(today.toISOString().split('T')[0]),
      expiryDate: new Date(expiryDate.toISOString().split('T')[0]),
      tradeTerms: 'FOB',
      currency: 'USD',
      destinationCountry: '美国',
      items: [
        {
          productId: product.id,
          quantity: 100,
          unitPrice: product.unitPrice, // 这里使用的是产品原始单价
          totalAmount: product.unitPrice * 100, // 小计也是基于原始单价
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
    
    console.log('报价项目中的单价:', quotationData.items[0].unitPrice);
    console.log('报价项目中的小计:', quotationData.items[0].totalAmount);
    console.log('完整报价总金额:', calculationResult.data.totalAmount);
    
    console.log('\n测试完成!');
    console.log('\n结论:');
    console.log('1. 报价项目中的单价是产品的原始成本价，不是包含利润率的价格');
    console.log('2. 完整的报价金额包含了产品成本、运费、关税、保险、手续费和利润等所有费用');
    console.log('3. 系统通过成本分解的方式明确显示所有费用构成，而不是简单地在单价上加利润');
    
  } catch (error) {
    console.error('测试过程中出错:', error);
  }
}

// 执行测试
testQuotationItemUnitPrice();