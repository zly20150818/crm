// 测试汇率服务功能
async function testExchangeRateService() {
  try {
    console.log('开始测试汇率服务...');
    
    // 测试获取CNY到USD的汇率
    console.log('\n1. 测试获取CNY到USD的汇率...');
    const response = await fetch('http://localhost:3000/api/exchange-rates/convert', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: 1000,
        fromCurrency: 'CNY',
        toCurrency: 'USD'
      }),
    });
    
    console.log('汇率转换响应状态:', response.status);
    
    if (response.ok) {
      const result = await response.json();
      console.log('转换结果:', result);
      console.log(`1000 CNY = ${result.amount.toFixed(2)} ${result.toCurrency} (汇率: ${result.rate})`);
    } else {
      const errorText = await response.text();
      console.error('汇率转换失败:', errorText);
    }
    
    console.log('\n测试完成!');
    
  } catch (error) {
    console.error('测试过程中出错:', error);
  }
}

// 执行测试
testExchangeRateService();