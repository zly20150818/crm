// 测试报价编辑功能修复
async function testQuotationEditFix() {
  try {
    console.log('开始测试报价编辑功能修复...');
    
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
    
    // 3. 如果没有项目，添加一个测试项目
    let itemsToUpdate = quotation.items || [];
    if (itemsToUpdate.length === 0) {
      console.log('\n3. 报价没有项目，添加一个测试项目...');
      
      // 获取一个产品用于测试
      const productsResponse = await fetch('http://localhost:3000/api/quotations/data?type=products');
      if (!productsResponse.ok) {
        console.error('获取产品列表失败');
        return;
      }
      
      const productsData = await productsResponse.json();
      if (productsData.products.length === 0) {
        console.error('没有可用的产品');
        return;
      }
      
      const testProduct = productsData.products[0];
      console.log('使用产品:', testProduct.name_cn || testProduct.name_en);
      
      itemsToUpdate = [{
        productId: testProduct.id,
        quantity: 10,
        unitPrice: testProduct.unitPrice || 100,
        totalAmount: (testProduct.unitPrice || 100) * 10,
        notes: '测试项目'
      }];
    }
    
    // 4. 准备更新数据
    console.log('\n4. 准备更新数据...');
    const updateData = {
      expiryDate: quotation.expiryDate,
      tradeTerms: quotation.tradeTerms,
      currency: quotation.currency,
      notes: quotation.notes ? quotation.notes + ' - 已更新' : '更新测试',
      paymentTermId: quotation.paymentTermId,
      items: itemsToUpdate,
    };
    
    console.log('更新数据准备完成');
    console.log('项目数量:', updateData.items.length);
    
    // 5. 尝试更新报价
    console.log('\n5. 尝试更新报价...');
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
      console.log('更新后的备注:', updatedQuotation.notes);
      console.log('更新后的项目数量:', updatedQuotation.quotationItems.length);
    } else {
      const errorData = await updateResponse.json();
      console.error('报价更新失败:', errorData.error);
    }
    
  } catch (error) {
    console.error('测试过程中出错:', error);
  }
}

// 执行测试
testQuotationEditFix();