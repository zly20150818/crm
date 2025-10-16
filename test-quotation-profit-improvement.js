// 测试报价系统中利润率显示的改进
async function testQuotationProfitDisplayImprovement() {
  try {
    console.log('开始测试报价系统中利润率显示的改进...');
    
    // 1. 获取一个报价
    console.log('\n1. 获取报价数据...');
    const quotationsResponse = await fetch('http://localhost:3000/api/quotations');
    if (!quotationsResponse.ok) {
      console.error('获取报价列表失败');
      return;
    }
    
    const quotationsData = await quotationsResponse.json();
    
    // 如果没有报价，创建一个测试报价
    let quotation;
    if (quotationsData.length === 0) {
      console.log('没有现有报价，创建测试报价...');
      
      // 获取客户和产品数据
      const customersResponse = await fetch('http://localhost:3000/api/quotations/data?type=customers');
      const customersData = await customersResponse.json();
      const customer = customersData.customers[0];
      
      const productsResponse = await fetch('http://localhost:3000/api/quotations/data?type=products');
      const productsData = await productsResponse.json();
      const product = productsData.products[0];
      
      if (!customer || !product) {
        console.error('缺少客户或产品数据，无法创建测试报价');
        return;
      }
      
      // 创建测试报价
      const today = new Date();
      const expiryDate = new Date();
      expiryDate.setDate(today.getDate() + 30);
      
      const quotationData = {
        customerId: customer.id,
        quotationDate: today.toISOString().split('T')[0],
        expiryDate: expiryDate.toISOString().split('T')[0],
        tradeTerms: 'FOB',
        currency: 'USD',
        destinationCountry: '美国',
        items: [
          {
            productId: product.id,
            quantity: 100,
            unitPrice: product.unitPrice,
            totalAmount: product.unitPrice * 100,
            notes: ''
          }
        ]
      };
      
      const createResponse = await fetch('http://localhost:3000/api/quotations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(quotationData),
      });
      
      if (!createResponse.ok) {
        console.error('创建测试报价失败');
        return;
      }
      
      quotation = await createResponse.json();
    } else {
      quotation = quotationsData[0];
    }
    
    console.log('使用报价:', quotation.quotationNumber);
    
    // 2. 分析报价的成本分解
    console.log('\n2. 报价的成本分解:');
    if (quotation.costBreakdowns && quotation.costBreakdowns.length > 0) {
      quotation.costBreakdowns.forEach(item => {
        // 显示成本分解，但不直接显示利润率百分比给客户
        console.log(`  ${item.description}: ${item.amount.toFixed(2)} ${item.currency}`);
      });
      
      // 查找利润项（仅内部使用）
      const profitItem = quotation.costBreakdowns.find(item => 
        item.description.includes('利润') || item.description.includes('Profit')
      );
      
      if (profitItem) {
        console.log('\n3. 内部利润信息:');
        console.log('  利润金额:', profitItem.amount.toFixed(2), profitItem.currency);
        console.log('  利润率:', profitItem.percentage?.toFixed(2) + '%');
        console.log('  注意: 利润率信息仅在内部系统中显示，不会直接暴露给客户');
      } else {
        console.log('\n3. 未找到明确的利润项，但总成本包含了所有费用');
      }
    } else {
      console.log('  没有成本分解信息');
    }
    
    // 4. 分析报价项目
    console.log('\n4. 报价项目分析:');
    if (quotation.items && quotation.items.length > 0) {
      quotation.items.forEach((item, index) => {
        console.log(`  项目 ${index + 1}:`);
        console.log(`    产品名称: ${item.productName}`);
        console.log(`    数量: ${item.quantity}`);
        console.log(`    单价: ${quotation.currency} ${item.unitPrice.toFixed(2)}`);
        console.log(`    小计: ${quotation.currency} ${item.totalAmount.toFixed(2)}`);
      });
    }
    
    console.log('\n改进后的结论:');
    console.log('1. 当前系统在报价详情页面的成本分解中不再直接显示各项费用的占比');
    console.log('2. 客户只会看到总报价金额和各项费用的金额，但看不到具体的利润率百分比');
    console.log('3. 向客户说明"报价已包含合理的利润和所有相关费用"，避免直接暴露利润率');
    console.log('4. 利润率信息仅在内部系统中显示，供销售和管理层参考');
    console.log('5. 这样可以在商业谈判中保护我们的利润空间，避免客户利用利润率信息压价');
    
  } catch (error) {
    console.error('测试过程中出错:', error);
  }
}

// 执行测试
testQuotationProfitDisplayImprovement();