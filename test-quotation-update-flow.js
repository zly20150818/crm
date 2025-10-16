// 测试报价更新流程
async function testQuotationUpdateFlow() {
  try {
    console.log('开始测试报价更新流程...');
    
    // 1. 获取现有报价
    console.log('\n1. 获取现有报价...');
    const quotationsResponse = await fetch('http://localhost:3001/api/quotations');
    if (!quotationsResponse.ok) {
      const errorText = await quotationsResponse.text();
      console.error('获取报价列表失败:', errorText);
      return;
    }
    
    const quotationsData = await quotationsResponse.json();
    console.log('获取到', quotationsData.quotations.length, '个报价');
    
    if (quotationsData.quotations.length === 0) {
      console.log('没有现有报价');
      return;
    }
    
    // 2. 获取第一个报价的详细信息
    const quotationId = quotationsData.quotations[0].id;
    console.log('\n2. 获取报价详情:', quotationId);
    
    const quotationResponse = await fetch(`http://localhost:3001/api/quotations/${quotationId}`);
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
    console.log('成本分解数量:', quotation.costBreakdowns?.length);
    
    // 3. 准备更新数据（确保至少有一个项目）
    console.log('\n3. 准备更新数据...');
    
    // 确保有项目数据
    let itemsToUpdate = [];
    if (quotation.items && quotation.items.length > 0) {
      itemsToUpdate = quotation.items.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalAmount: item.totalAmount,
        notes: item.notes || ''
      }));
    } else {
      // 如果没有项目，获取一个产品来创建测试项目
      console.log('报价没有项目，添加测试项目...');
      const productsResponse = await fetch('http://localhost:3001/api/quotations/data?type=products');
      if (productsResponse.ok) {
        const productsData = await productsResponse.json();
        if (productsData.products.length > 0) {
          const testProduct = productsData.products[0];
          itemsToUpdate = [{
            productId: testProduct.id,
            quantity: 10,
            unitPrice: testProduct.unitPrice || 100,
            totalAmount: (testProduct.unitPrice || 100) * 10,
            notes: '测试项目'
          }];
        }
      }
    }
    
    // 确保有成本分解数据
    let costBreakdownsToUpdate = [];
    if (quotation.costBreakdowns && quotation.costBreakdowns.length > 0) {
      costBreakdownsToUpdate = quotation.costBreakdowns.map(item => ({
        costType: item.costType,
        description: item.description,
        amount: item.amount,
        currency: item.currency,
        percentage: item.percentage
      }));
    }
    
    const updateData = {
      customerId: quotation.customer.id,
      expiryDate: quotation.expiryDate,
      tradeTerms: quotation.tradeTerms,
      currency: quotation.currency,
      notes: quotation.notes ? quotation.notes + ' - 已更新' : '更新测试',
      paymentTermId: quotation.paymentTermId,
      items: itemsToUpdate,
      costBreakdowns: costBreakdownsToUpdate
    };
    
    console.log('更新数据准备完成');
    console.log('项目数量:', updateData.items.length);
    console.log('成本分解数量:', updateData.costBreakdowns.length);
    
    // 4. 尝试更新报价
    console.log('\n4. 尝试更新报价...');
    const updateResponse = await fetch(`http://localhost:3001/api/quotations/${quotationId}`, {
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
      console.log('更新后的备注:', updatedQuotation.notes);
      console.log('更新后的项目数量:', updatedQuotation.quotationItems?.length);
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
    console.error('测试过程中出错:', error);
  }
}

// 执行测试
testQuotationUpdateFlow();