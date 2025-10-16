// 测试报价系统中利润率显示的问题
async function testQuotationProfitDisplay() {
  try {
    console.log('开始测试报价系统中利润率显示的问题...');
    
    // 1. 获取一个报价
    console.log('\n1. 获取报价数据...');
    const quotationsResponse = await fetch('http://localhost:3000/api/quotations');
    if (!quotationsResponse.ok) {
      console.error('获取报价列表失败');
      return;
    }
    
    const quotationsData = await quotationsResponse.json();
    const quotation = quotationsData[0];
    if (!quotation) {
      console.error('没有找到报价');
      return;
    }
    console.log('使用报价:', quotation.quotationNumber);
    
    // 2. 分析报价的成本分解
    console.log('\n2. 报价的成本分解:');
    if (quotation.costBreakdowns && quotation.costBreakdowns.length > 0) {
      quotation.costBreakdowns.forEach(item => {
        console.log(`  ${item.description}: ${item.amount.toFixed(2)} ${item.currency} (${item.percentage?.toFixed(2)}%)`);
      });
      
      // 查找利润项
      const profitItem = quotation.costBreakdowns.find(item => 
        item.description.includes('利润') || item.description.includes('Profit')
      );
      
      if (profitItem) {
        console.log('\n3. 利润信息:');
        console.log('  利润金额:', profitItem.amount.toFixed(2), profitItem.currency);
        console.log('  利润率:', profitItem.percentage?.toFixed(2) + '%');
        console.log('  注意: 利润率信息在报价详情页面的成本分解中是可见的');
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
    
    console.log('\n结论:');
    console.log('1. 当前系统在报价详情页面的成本分解中显示了各项费用的占比，包括利润');
    console.log('2. 这可能在商业谈判中让客户了解我们的利润率，从而在价格谈判中占据优势');
    console.log('3. 建议改进方案:');
    console.log('   a. 在客户查看的报价中隐藏具体的利润率百分比');
    console.log('   b. 或者只显示总报价金额，不显示详细的成本分解');
    console.log('   c. 可以创建两个版本的报价: 内部版本(显示详细成本)和客户版本(只显示总价)');
    
  } catch (error) {
    console.error('测试过程中出错:', error);
  }
}

// 执行测试
testQuotationProfitDisplay();