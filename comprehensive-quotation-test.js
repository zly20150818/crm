// 全面测试报价更新功能，包括各种边界情况
async function comprehensiveQuotationTest() {
  try {
    console.log('开始全面测试报价更新功能...');
    
    // 1. 获取现有报价列表
    console.log('\n1. 获取现有报价列表...');
    const quotationsResponse = await fetch('http://localhost:3000/api/quotations');
    if (!quotationsResponse.ok) {
      const errorText = await quotationsResponse.text();
      console.error('获取报价列表失败:', errorText);
      return;
    }
    
    const quotationsData = await quotationsResponse.json();
    console.log('获取到', quotationsData.quotations.length, '个报价');
    
    if (quotationsData.quotations.length === 0) {
      console.log('没有现有报价，无法测试编辑功能');
      return;
    }
    
    // 2. 选择第一个报价进行测试
    const quotationId = quotationsData.quotations[0].id;
    console.log('\n2. 获取报价详情:', quotationId);
    
    const quotationResponse = await fetch(`http://localhost:3000/api/quotations/${quotationId}`);
    if (!quotationResponse.ok) {
      const errorText = await quotationResponse.text();
      console.error('获取报价详情失败:', errorText);
      return;
    }
    
    const quotation = await quotationResponse.json();
    console.log('报价详情获取成功');
    console.log('报价号:', quotation.quotationNumber);
    console.log('客户:', quotation.customer?.name);
    console.log('项目数量:', quotation.items?.length);
    console.log('原始到期日期:', quotation.expiryDate);
    console.log('原始报价日期:', quotation.quotationDate);
    
    // 测试用例1: 正常更新（字符串日期）
    console.log('\n=== 测试用例1: 正常更新（字符串日期）===');
    const test1Data = {
      expiryDate: quotation.expiryDate, // 字符串格式
      tradeTerms: quotation.tradeTerms,
      currency: quotation.currency,
      notes: '测试1 - 字符串日期',
      paymentTermId: quotation.paymentTermId,
      items: quotation.items.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalAmount: item.totalAmount,
        notes: item.notes || ''
      })),
    };
    
    console.log('发送更新数据...');
    const response1 = await fetch(`http://localhost:3000/api/quotations?id=${quotationId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(test1Data),
    });
    
    console.log('响应状态:', response1.status);
    if (response1.ok) {
      const result = await response1.json();
      console.log('✓ 测试1通过');
    } else {
      const errorText = await response1.text();
      console.error('✗ 测试1失败:', errorText);
    }
    
    // 测试用例2: 正常更新（Date对象）
    console.log('\n=== 测试用例2: 正常更新（Date对象）===');
    const test2Data = {
      expiryDate: new Date(quotation.expiryDate), // Date对象
      tradeTerms: quotation.tradeTerms,
      currency: quotation.currency,
      notes: '测试2 - Date对象',
      paymentTermId: quotation.paymentTermId,
      items: quotation.items.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalAmount: item.totalAmount,
        notes: item.notes || ''
      })),
    };
    
    console.log('发送更新数据...');
    const response2 = await fetch(`http://localhost:3000/api/quotations?id=${quotationId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(test2Data),
    });
    
    console.log('响应状态:', response2.status);
    if (response2.ok) {
      const result = await response2.json();
      console.log('✓ 测试2通过');
    } else {
      const errorText = await response2.text();
      console.error('✗ 测试2失败:', errorText);
    }
    
    // 测试用例3: 无效日期格式
    console.log('\n=== 测试用例3: 无效日期格式 ===');
    const test3Data = {
      expiryDate: 'invalid-date', // 无效日期
      tradeTerms: quotation.tradeTerms,
      currency: quotation.currency,
      notes: '测试3 - 无效日期',
      paymentTermId: quotation.paymentTermId,
      items: quotation.items.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalAmount: item.totalAmount,
        notes: item.notes || ''
      })),
    };
    
    console.log('发送更新数据...');
    const response3 = await fetch(`http://localhost:3000/api/quotations?id=${quotationId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(test3Data),
    });
    
    console.log('响应状态:', response3.status);
    if (response3.ok) {
      const result = await response3.json();
      console.log('✗ 测试3应该失败但成功了');
    } else {
      const errorText = await response3.text();
      console.log('✓ 测试3正确失败:', errorText);
    }
    
    // 测试用例4: 空项目数组
    console.log('\n=== 测试用例4: 空项目数组 ===');
    const test4Data = {
      expiryDate: quotation.expiryDate,
      tradeTerms: quotation.tradeTerms,
      currency: quotation.currency,
      notes: '测试4 - 空项目',
      paymentTermId: quotation.paymentTermId,
      items: [], // 空项目数组
    };
    
    console.log('发送更新数据...');
    const response4 = await fetch(`http://localhost:3000/api/quotations?id=${quotationId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(test4Data),
    });
    
    console.log('响应状态:', response4.status);
    if (response4.ok) {
      const result = await response4.json();
      console.log('✗ 测试4应该失败但成功了');
    } else {
      const errorText = await response4.text();
      console.log('✓ 测试4正确失败:', errorText);
    }
    
    console.log('\n=== 测试完成 ===');
    
  } catch (error) {
    console.error('测试过程中出错:', error);
  }
}

// 执行测试
comprehensiveQuotationTest();