// 检查数据库中的数据
async function checkDatabase() {
  try {
    console.log('开始检查数据库...');
    
    // 检查汇率数据
    console.log('\n1. 检查汇率数据...');
    const exchangeRatesResponse = await fetch('http://localhost:3000/api/exchange-rates');
    if (exchangeRatesResponse.ok) {
      const exchangeRatesData = await exchangeRatesResponse.json();
      console.log('汇率记录数量:', exchangeRatesData.rates?.length || 0);
      if (exchangeRatesData.rates && exchangeRatesData.rates.length > 0) {
        console.log('示例汇率:', exchangeRatesData.rates[0]);
      }
    } else {
      console.error('获取汇率数据失败');
    }
    
    // 检查客户数据
    console.log('\n2. 检查客户数据...');
    const customersResponse = await fetch('http://localhost:3000/api/quotations/data?type=customers');
    if (customersResponse.ok) {
      const customersData = await customersResponse.json();
      console.log('客户数量:', customersData.customers?.length || 0);
      if (customersData.customers && customersData.customers.length > 0) {
        console.log('示例客户:', customersData.customers[0]);
      }
    } else {
      console.error('获取客户数据失败');
    }
    
    // 检查产品数据
    console.log('\n3. 检查产品数据...');
    const productsResponse = await fetch('http://localhost:3000/api/quotations/data?type=products');
    if (productsResponse.ok) {
      const productsData = await productsResponse.json();
      console.log('产品数量:', productsData.products?.length || 0);
      if (productsData.products && productsData.products.length > 0) {
        console.log('示例产品:', productsData.products[0]);
      }
    } else {
      console.error('获取产品数据失败');
    }
    
    console.log('\n检查完成!');
    
  } catch (error) {
    console.error('检查过程中出错:', error);
  }
}

// 执行检查
checkDatabase();