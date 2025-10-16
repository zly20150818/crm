// 测试报价编辑功能
async function testQuotationEdit() {
  try {
    console.log('开始测试报价编辑功能...');
    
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
    
    // 3. 准备更新数据
    console.log('\n3. 准备更新数据...');
    const updateData = {
      expiryDate: quotation.expiryDate,
      tradeTerms: quotation.tradeTerms,
      currency: quotation.currency,
      notes: quotation.notes || '更新测试',
      paymentTermId: quotation.paymentTermId,
      items: quotation.items ? quotation.items.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalAmount: item.totalAmount,
        notes: item.notes || ''
      })) : [],
    };
    
    console.log('更新数据准备完成');
    console.log('更新数据:', JSON.stringify(updateData, null, 2));
    
    // 4. 尝试更新报价
    console.log('\n4. 尝试更新报价...');
    const updateResponse = await fetch(`http://localhost:3000/api/quotations?id=${quotationId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updateData),
    });
    
    console.log('更新响应状态:', updateResponse.status);
    
    if (updateResponse.ok) {
      const updatedQuotation = await updateResponse.json();
      console.log('报价更新成功!');
      console.log('更新后的报价号:', updatedQuotation.quotationNumber);
    } else {
      const errorText = await updateResponse.text();
      console.error('报价更新失败，响应文本:', errorText);
    }
    
  } catch (error) {
    console.error('测试过程中出错:', error);
  }
}

// 执行测试
testQuotationEdit();