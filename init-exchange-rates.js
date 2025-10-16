// init-exchange-rates.js
// 初始化常用汇率数据（只包含涉及人民币CNY的汇率）

const exchangeRates = [
  // 人民币对主要货币的汇率
  { fromCurrency: 'CNY', toCurrency: 'USD', rate: 0.14, source: 'manual' },
  { fromCurrency: 'CNY', toCurrency: 'EUR', rate: 0.12, source: 'manual' },
  { fromCurrency: 'CNY', toCurrency: 'GBP', rate: 0.11, source: 'manual' },
  { fromCurrency: 'CNY', toCurrency: 'JPY', rate: 15.5, source: 'manual' },
  { fromCurrency: 'CNY', toCurrency: 'HKD', rate: 1.08, source: 'manual' },
  { fromCurrency: 'CNY', toCurrency: 'AUD', rate: 0.21, source: 'manual' },
  { fromCurrency: 'CNY', toCurrency: 'CAD', rate: 0.19, source: 'manual' },
  { fromCurrency: 'CNY', toCurrency: 'CHF', rate: 0.13, source: 'manual' },
  
  // 主要货币对人民币的汇率
  { fromCurrency: 'USD', toCurrency: 'CNY', rate: 7.12, source: 'manual' },
  { fromCurrency: 'EUR', toCurrency: 'CNY', rate: 8.35, source: 'manual' },
  { fromCurrency: 'GBP', toCurrency: 'CNY', rate: 9.23, source: 'manual' },
  { fromCurrency: 'JPY', toCurrency: 'CNY', rate: 0.046, source: 'manual' },
  { fromCurrency: 'HKD', toCurrency: 'CNY', rate: 0.92, source: 'manual' },
  { fromCurrency: 'AUD', toCurrency: 'CNY', rate: 4.76, source: 'manual' },
  { fromCurrency: 'CAD', toCurrency: 'CNY', rate: 5.26, source: 'manual' },
  { fromCurrency: 'CHF', toCurrency: 'CNY', rate: 7.89, source: 'manual' },
];

async function initExchangeRates() {
  try {
    console.log('开始初始化汇率数据...');
    
    // 发送POST请求到API端点批量添加汇率
    const response = await fetch('http://localhost:3000/api/exchange-rates', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ rates: exchangeRates }),
    });
    
    if (response.ok) {
      const result = await response.json();
      console.log(`成功初始化 ${result.count || exchangeRates.length} 条汇率数据`);
    } else {
      const error = await response.json();
      console.error('初始化汇率数据失败:', error.error);
    }
  } catch (error) {
    console.error('初始化汇率数据时出错:', error);
  }
}

// 执行初始化
initExchangeRates();