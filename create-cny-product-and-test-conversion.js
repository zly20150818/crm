// 创建CNY产品并测试报价货币转换功能
async function createCNYProductAndTestConversion() {
  try {
    console.log('开始创建CNY产品并测试报价货币转换功能...');
    
    // 1. 创建一个CNY定价的产品
    console.log('\n1. 创建CNY定价的产品...');
    const productData = {
      name_en: "LED Light Bulb",
      name_cn: "LED灯泡",
      sku: "LED-BULB-CNY-" + Date.now(), // 使用唯一SKU
      description_en: "Energy efficient LED light bulb",
      description_cn: "节能LED灯泡",
      unitPrice: 15.50, // 单价15.50 CNY
      unit: "PCS",
      isActive: true,
      currency: "CNY" // 产品定价为CNY
    };
    
    console.log('发送产品数据:', JSON.stringify(productData, null, 2));
    
    const productResponse = await fetch('http://localhost:3000/api/products', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(productData),
    });
    
    console.log('产品创建响应状态:', productResponse.status);
    
    if (!productResponse.ok) {
      const errorText = await productResponse.text();
      console.error('创建产品失败，响应文本:', errorText);
      return;
    }
    
    const product = await productResponse.json();
    console.log('产品创建成功:', product.name_cn, '- 价格:', product.price, 'CNY');
    
    // 2. 获取一个客户用于创建报价
    console.log('\n2. 获取客户数据...');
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
    
    // 3. 创建一个包含该CNY产品的报价
    console.log('\n3. 创建包含CNY产品的报价...');
    const today = new Date();
    const expiryDate = new Date();
    expiryDate.setDate(today.getDate() + 30); // 30天后到期
    
    // 确保日期格式正确
    const quotationDateStr = today.toISOString().split('T')[0];
    const expiryDateStr = expiryDate.toISOString().split('T')[0];
    
    const quotationData = {
      customerId: customerId,
      quotationDate: new Date(quotationDateStr),
      expiryDate: new Date(expiryDateStr),
      tradeTerms: 'FOB',
      currency: 'CNY', // 报价货币为CNY
      items: [
        {
          productId: product.id,
          quantity: 100,
          unitPrice: product.price,
          totalAmount: product.price * 100,
          notes: ''
        }
      ],
      costBreakdowns: [
        {
          costType: 'PRODUCT_COST',
          description: '产品成本',
          amount: product.price * 100,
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
    
    // 4. 测试货币转换功能（从CNY转换为USD）
    console.log('\n4. 测试货币转换功能（CNY -> USD）...');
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
      
      // 如果转换失败，尝试手动添加CNY-USD汇率
      console.log('\n尝试手动添加CNY-USD汇率...');
      const exchangeRateResponse = await fetch('http://localhost:3000/api/exchange-rates', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fromCurrency: 'CNY',
          toCurrency: 'USD',
          rate: 0.14, // 1 CNY = 0.14 USD
          source: 'manual'
        }),
      });
      
      if (exchangeRateResponse.ok) {
        console.log('手动添加汇率成功，重新尝试转换...');
        // 重新尝试转换
        const retryConvertResponse = await fetch(`http://localhost:3000/api/quotations/${quotation.id}/convert-currency`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(convertData),
        });
        
        if (retryConvertResponse.ok) {
          const convertedQuotation = await retryConvertResponse.json();
          console.log('货币转换成功!');
          console.log('转换前:', quotation.totalAmount, 'CNY');
          console.log('转换后:', convertedQuotation.totalAmount, convertedQuotation.currency);
        } else {
          const retryErrorText = await retryConvertResponse.text();
          console.error('重新转换仍然失败:', retryErrorText);
        }
      } else {
        console.error('手动添加汇率失败');
      }
    } else {
      const convertedQuotation = await convertResponse.json();
      console.log('货币转换成功!');
      console.log('转换前:', quotation.totalAmount, 'CNY');
      console.log('转换后:', convertedQuotation.totalAmount, convertedQuotation.currency);
    }
    
    console.log('\n测试完成!');
    
  } catch (error) {
    console.error('测试过程中出错:', error);
  }
}

// 执行测试
createCNYProductAndTestConversion();