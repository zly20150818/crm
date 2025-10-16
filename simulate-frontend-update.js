// 模拟前端发送的报价更新请求，以复现可能的错误
async function simulateFrontendUpdate() {
  try {
    console.log('模拟前端报价更新请求...');
    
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
    
    // 3. 模拟前端可能发送的数据格式（与页面组件中handleSubmit函数一致）
    console.log('\n3. 准备模拟前端数据...');
    
    // 模拟前端表单数据
    const frontendData = {
      customerId: quotation.customer.id,
      expiryDate: quotation.expiryDate, // 这是字符串格式 "2025-11-14"
      tradeTerms: quotation.tradeTerms,
      currency: quotation.currency,
      notes: quotation.notes ? quotation.notes + ' - 前端模拟更新' : '前端模拟更新',
      paymentTermId: quotation.paymentTermId,
      items: quotation.items.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalAmount: item.totalAmount,
        notes: item.notes || ''
      })),
      // 注意：前端不直接发送costBreakdowns，而是在服务端重新计算
    };
    
    console.log('模拟的前端数据:');
    console.log('- expiryDate:', frontendData.expiryDate, '(类型:', typeof frontendData.expiryDate, ')');
    console.log('- quotationDate:', quotation.quotationDate, '(类型:', typeof quotation.quotationDate, ')');
    console.log('- items数量:', frontendData.items.length);
    
    // 4. 发送更新请求（模拟前端handleSubmit函数）
    console.log('\n4. 发送更新请求...');
    const updateResponse = await fetch(`http://localhost:3000/api/quotations?id=${quotationId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(frontendData),
    });
    
    console.log('更新响应状态:', updateResponse.status);
    
    if (updateResponse.ok) {
      const updatedQuotation = await updateResponse.json();
      console.log('✓ 报价更新成功!');
      console.log('  更新后的报价号:', updatedQuotation.quotationNumber);
      console.log('  更新后的备注:', updatedQuotation.notes);
      console.log('  更新后的项目数量:', updatedQuotation.quotationItems?.length);
    } else {
      const errorText = await updateResponse.text();
      console.error('✗ 报价更新失败，响应文本:', errorText);
      
      // 尝试解析JSON错误
      try {
        const errorData = JSON.parse(errorText);
        console.error('  错误详情:', errorData);
      } catch (e) {
        console.error('  无法解析错误响应');
      }
    }
    
    // 5. 测试另一种可能的日期格式问题
    console.log('\n5. 测试另一种日期格式...');
    const testDataWithDateObject = {
      customerId: quotation.customer.id,
      expiryDate: new Date(quotation.expiryDate), // 这是Date对象
      tradeTerms: quotation.tradeTerms,
      currency: quotation.currency,
      notes: quotation.notes ? quotation.notes + ' - Date对象测试' : 'Date对象测试',
      paymentTermId: quotation.paymentTermId,
      items: quotation.items.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalAmount: item.totalAmount,
        notes: item.notes || ''
      })),
    };
    
    console.log('测试数据中的expiryDate类型:', typeof testDataWithDateObject.expiryDate);
    
    const testResponse = await fetch(`http://localhost:3000/api/quotations?id=${quotationId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testDataWithDateObject),
    });
    
    console.log('测试响应状态:', testResponse.status);
    
    if (testResponse.ok) {
      const result = await testResponse.json();
      console.log('✓ Date对象测试通过');
    } else {
      const errorText = await testResponse.text();
      console.error('✗ Date对象测试失败:', errorText);
    }
    
  } catch (error) {
    console.error('模拟过程中出错:', error);
  }
}

// 执行模拟
simulateFrontendUpdate();