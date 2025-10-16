// 测试CNY产品创建和报价货币转换功能
async function testCNYProductAndCurrencyConversion() {
  try {
    console.log('开始测试CNY产品创建和报价货币转换功能...');
    
    // 1. 获取一个实际的客户ID和产品ID
    console.log('\n1. 获取客户和产品数据...');
    const customersResponse = await fetch('http://localhost:3000/api/quotations/data?type=customers');
    if (!customersResponse.ok) {
      console.error('获取客户列表失败');
      return;
    }
    
    const customersData = await customersResponse.json();
    const customerId = customersData.customers[0]?.id;
    if (!customerId) {
      console.error('没有找到客户');
      return;
    }
    console.log('使用客户:', customersData.customers[0].name);
    
    const productsResponse = await fetch('http://localhost:3000/api/quotations/data?type=products');
    if (!productsResponse.ok) {
      console.error('获取产品列表失败');
      return;
    }
    
    const productsData = await productsResponse.json();
    const productId = productsData.products[0]?.id;
    const productPrice = productsData.products[0]?.unitPrice || 100;
    if (!productId) {
      console.error('没有找到产品');
      return;
    }
    console.log('使用产品:', productsData.products[0].name_cn, '- 价格:', productPrice);
    
    // 2. 创建一个包含该产品的报价
    console.log('\n2. 创建包含产品的报价...');
    const today = new Date();
    const expiryDate = new Date();
    expiryDate.setDate(today.getDate() + 30); // 30天后到期
    
    const quotationData = {
      customerId: customerId,
      quotationDate: today.toISOString().split('T')[0],
      expiryDate: expiryDate.toISOString().split('T')[0],
      tradeTerms: 'FOB',
      currency: 'CNY', // 报价货币为CNY
      items: [
        {
          productId: productId,
          quantity: 10,
          unitPrice: productPrice,
          totalAmount: productPrice * 10,
          notes: ''
        }
      ],
      costBreakdowns: [
        {
          costType: 'PRODUCT_COST',
          description: '产品成本',
          amount: productPrice * 10,
          currency: 'CNY'
        }
      ]
    };
    
    console.log('发送报价数据:', JSON.stringify(quotationData, null, 2));
    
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
    console.log('报价创建成功:', quotation.quotationNumber, '- 总金额:', quotation.totalAmount, 'CNY');
    
    // 3. 测试货币转换功能（从CNY转换为USD）
    console.log('\n3. 测试货币转换功能（CNY -> USD）...');
    const convertData = {
      targetCurrency: 'USD'
    };
    
    console.log('发送转换数据:', JSON.stringify(convertData, null, 2));
    
    const convertResponse = await fetch(`http://localhost:3000/api/quotations/${quotation.id}/convert-currency`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(convertData),
    });
    
    console.log('转换响应状态:', convertResponse.status);
    
    if (!convertResponse.ok) {
      const errorText = await convertResponse.text();
      console.error('货币转换失败，响应文本:', errorText);
      return;
    }
    
    const convertedQuotation = await convertResponse.json();
    console.log('货币转换成功!');
    console.log('转换前:', quotation.totalAmount, 'CNY');
    console.log('转换后:', convertedQuotation.totalAmount, convertedQuotation.currency);
    
    console.log('\n测试完成!');
    
  } catch (error) {
    console.error('测试过程中出错:', error);
  }
}

// 执行测试
testCNYProductAndCurrencyConversion();