// 测试报价货币转换功能
async function testQuotationConversion() {
  try {
    console.log('开始测试报价货币转换功能...');
    
    // 首先获取一个现有的报价ID用于测试
    console.log('\n1. 获取报价列表...');
    const quotationsResponse = await fetch('http://localhost:3000/api/quotations');
    if (!quotationsResponse.ok) {
      console.error('获取报价列表失败');
      return;
    }
    
    const quotationsData = await quotationsResponse.json();
    const quotationId = quotationsData.quotations[0]?.id;
    if (!quotationId) {
      console.error('没有找到报价');
      return;
    }
    console.log('使用报价:', quotationsData.quotations[0].quotationNumber);
    console.log('当前货币:', quotationsData.quotations[0].currency);
    
    // 测试货币转换功能（从当前货币转换为CNY）
    console.log('\n2. 测试货币转换功能...');
    const convertResponse = await fetch(`http://localhost:3000/api/quotations/${quotationId}/convert-currency`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        targetCurrency: 'CNY'
      }),
    });
    
    console.log('转换响应状态:', convertResponse.status);
    
    if (!convertResponse.ok) {
      const errorText = await convertResponse.text();
      console.error('货币转换失败:', errorText);
      return;
    }
    
    const convertedQuotation = await convertResponse.json();
    console.log('货币转换成功!');
    console.log('转换后的货币:', convertedQuotation.currency);
    console.log('转换后的总金额:', convertedQuotation.totalAmount);
    
    console.log('\n测试完成!');
    
  } catch (error) {
    console.error('测试过程中出错:', error);
  }
}

// 执行测试
testQuotationConversion();