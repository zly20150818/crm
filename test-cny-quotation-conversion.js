// 测试CNY报价创建和多种货币转换功能
async function testCNYQuotationConversion() {
  try {
    console.log('开始测试CNY报价创建和多种货币转换功能...');
    
    // 1. 获取产品和客户数据
    console.log('\n1. 获取产品和客户数据...');
    const productsResponse = await fetch('http://localhost:3000/api/quotations/data?type=products');
    if (!productsResponse.ok) {
      console.error('获取产品列表失败');
      return;
    }
    
    const productsData = await productsResponse.json();
    // 查找一个CNY定价的产品
    const cnyProduct = productsData.products.find(p => p.name_cn.includes('LED灯泡') || p.name_en.includes('LED'));
    const product = cnyProduct || productsData.products[0];
    const productPrice = product?.unitPrice || 100;
    const productId = product?.id;
    
    if (!productId) {
      console.error('没有找到产品');
      return;
    }
    console.log('使用产品:', product.name_cn || product.name_en, '- 价格:', productPrice, 'CNY');
    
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
    
    // 2. 创建一个CNY报价
    console.log('\n2. 创建CNY报价...');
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
          productId: productId,
          quantity: 50,
          unitPrice: productPrice,
          totalAmount: productPrice * 50,
          notes: ''
        }
      ],
      costBreakdowns: [
        {
          costType: 'PRODUCT_COST',
          description: '产品成本',
          amount: productPrice * 50,
          currency: 'CNY'
        }
      ]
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
    console.log('报价创建成功:', quotation.quotationNumber, '- 总金额:', quotation.totalAmount, quotation.currency);
    
    // 3. 测试多种货币转换
    console.log('\n3. 测试多种货币转换...');
    
    // 测试转换为USD
    console.log('\n测试转换为USD...');
    const usdConvertResponse = await fetch(`http://localhost:3000/api/quotations/${quotation.id}/convert-currency`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ targetCurrency: 'USD' }),
    });
    
    if (usdConvertResponse.ok) {
      const usdQuotation = await usdConvertResponse.json();
      console.log('USD转换成功:', usdQuotation.totalAmount.toFixed(2), usdQuotation.currency);
    } else {
      console.error('USD转换失败:', await usdConvertResponse.text());
    }
    
    // 重新获取原始报价以进行下一次转换
    const originalQuotationResponse = await fetch(`http://localhost:3000/api/quotations/${quotation.id}/convert-currency`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ targetCurrency: 'CNY' }), // 转换回CNY
    });
    
    if (!originalQuotationResponse.ok) {
      console.error('恢复CNY失败');
      return;
    }
    
    // 测试转换为EUR
    console.log('\n测试转换为EUR...');
    const eurConvertResponse = await fetch(`http://localhost:3000/api/quotations/${quotation.id}/convert-currency`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ targetCurrency: 'EUR' }),
    });
    
    if (eurConvertResponse.ok) {
      const eurQuotation = await eurConvertResponse.json();
      console.log('EUR转换成功:', eurQuotation.totalAmount.toFixed(2), eurQuotation.currency);
    } else {
      console.error('EUR转换失败:', await eurConvertResponse.text());
    }
    
    // 4. 验证汇率管理页面的数据
    console.log('\n4. 验证汇率管理页面数据...');
    const exchangeRatesResponse = await fetch('http://localhost:3000/api/exchange-rates');
    if (exchangeRatesResponse.ok) {
      const exchangeRatesData = await exchangeRatesResponse.json();
      // 检查数据结构
      const rates = Array.isArray(exchangeRatesData) ? exchangeRatesData : 
                   (exchangeRatesData.data || exchangeRatesData.rates || []);
      console.log('汇率记录数量:', rates.length);
      
      // 显示涉及CNY的汇率
      const cnyRates = rates.filter(rate => 
        rate.fromCurrency === 'CNY' || rate.toCurrency === 'CNY'
      );
      console.log('涉及CNY的汇率记录:');
      cnyRates.forEach(rate => {
        console.log(`  ${rate.fromCurrency} -> ${rate.toCurrency}: ${rate.rate}`);
      });
    } else {
      console.error('获取汇率数据失败');
    }
    
    console.log('\n测试完成!');
    
  } catch (error) {
    console.error('测试过程中出错:', error);
  }
}

// 执行测试
testCNYQuotationConversion();