// 调试报价更新问题
async function debugQuotationUpdate() {
  try {
    console.log('开始调试报价更新问题...');
    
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
    
    // 3. 准备有问题的更新数据（模拟前端可能发送的数据）
    console.log('\n3. 准备可能有问题的更新数据...');
    const problematicData = {
      customerId: quotation.customer.id,
      expiryDate: quotation.expiryDate, // 这里可能是字符串而不是Date对象
      quotationDate: quotation.quotationDate, // 这里可能是字符串而不是Date对象
      tradeTerms: quotation.tradeTerms,
      currency: quotation.currency,
      notes: quotation.notes ? quotation.notes + ' - 调试更新' : '调试更新',
      paymentTermId: quotation.paymentTermId,
      items: quotation.items ? quotation.items.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalAmount: item.totalAmount,
        notes: item.notes || ''
      })) : [],
      costBreakdowns: quotation.costBreakdowns ? quotation.costBreakdowns.map(item => ({
        costType: item.costType,
        description: item.description,
        amount: item.amount,
        currency: item.currency,
        percentage: item.percentage
      })) : []
    };
    
    console.log('准备的更新数据:');
    console.log('- expiryDate类型:', typeof problematicData.expiryDate, ', 值:', problematicData.expiryDate);
    console.log('- quotationDate类型:', typeof problematicData.quotationDate, ', 值:', problematicData.quotationDate);
    
    // 4. 尝试更新报价
    console.log('\n4. 尝试更新报价...');
    const updateResponse = await fetch(`http://localhost:3000/api/quotations?id=${quotationId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(problematicData),
    });
    
    console.log('更新响应状态:', updateResponse.status);
    
    if (updateResponse.ok) {
      const updatedQuotation = await updateResponse.json();
      console.log('报价更新成功!');
      console.log('更新后的报价号:', updatedQuotation.quotationNumber);
      console.log('更新后的备注:', updatedQuotation.notes);
    } else {
      const errorText = await updateResponse.text();
      console.error('报价更新失败，响应文本:', errorText);
      
      // 尝试解析JSON错误
      try {
        const errorData = JSON.parse(errorText);
        console.error('错误详情:', errorData);
      } catch (e) {
        console.error('无法解析错误响应');
      }
    }
    
  } catch (error) {
    console.error('调试过程中出错:', error);
  }
}

// 执行调试
debugQuotationUpdate();