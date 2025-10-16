const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function testBankInfoInQuotation() {
  try {
    // 获取一个银行信息记录
    const bankInfo = await prisma.bankInfo.findFirst();
    
    if (!bankInfo) {
      console.log('没有找到银行信息记录');
      return;
    }
    
    console.log('选中的银行信息:');
    console.log(`银行名称: ${bankInfo.name}`);
    console.log(`受益人: ${bankInfo.beneficiaryName}`);
    console.log(`账户号码: ${bankInfo.accountNumber}`);
    
    // 创建一个测试报价，使用这个银行信息
    const testCustomer = await prisma.customer.findFirst();
    const testProduct = await prisma.product.findFirst();
    const testPaymentTerm = await prisma.paymentTerm.findFirst();
    
    if (!testCustomer || !testProduct || !testPaymentTerm) {
      console.log('缺少测试数据');
      return;
    }
    
    // 创建报价
    const quotation = await prisma.quotation.create({
      data: {
        quotationNumber: 'QT-' + Date.now(),
        customerId: testCustomer.id,
        quotationDate: new Date(),
        expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30天后到期
        tradeTerms: 'FOB',
        currency: 'USD',
        totalAmount: 1000,
        notes: '测试报价，包含银行信息',
        paymentTermId: testPaymentTerm.id,
        bankInfoId: bankInfo.id, // 使用银行信息ID
        shippingMethodId: null,
        deliveryTermId: null,
        modeOfShipment: null,
        deliveryTime: null,
        deliveryPlace: null,
        paypalEmail: null,
        originPortId: null,
        destinationPortId: null,
        exporterInfoId: null,
        costBreakdowns: {
          create: [
            {
              costType: 'PRODUCT_COST', // 修正为正确的枚举值
              description: '产品成本',
              amount: 800,
              currency: 'USD',
              percentage: 80
            },
            {
              costType: 'DOMESTIC_FREIGHT', // 修正为正确的枚举值
              description: '运费',
              amount: 200,
              currency: 'USD',
              percentage: 20
            }
          ]
        },
        quotationItems: {
          create: [
            {
              productId: testProduct.id,
              quantity: 10,
              unitPrice: 100,
              totalAmount: 1000
            }
          ]
        }
      }
    });
    
    console.log('\n创建的报价:');
    console.log(`报价编号: ${quotation.quotationNumber}`);
    console.log(`银行信息ID: ${quotation.bankInfoId}`);
    
    // 查询报价并包含银行信息
    const quotationWithBankInfo = await prisma.quotation.findUnique({
      where: { id: quotation.id },
      include: {
        bankInfo: true
      }
    });
    
    if (quotationWithBankInfo && quotationWithBankInfo.bankInfo) {
      console.log('\n报价中的银行信息:');
      console.log(`银行名称: ${quotationWithBankInfo.bankInfo.name}`);
      console.log(`受益人: ${quotationWithBankInfo.bankInfo.beneficiaryName}`);
      console.log(`账户号码: ${quotationWithBankInfo.bankInfo.accountNumber}`);
      console.log(`SWIFT代码: ${quotationWithBankInfo.bankInfo.swiftCode}`);
    } else {
      console.log('报价中没有银行信息');
    }
    
    // 清理测试数据
    await prisma.quotation.delete({
      where: { id: quotation.id }
    });
    
    console.log('\n测试完成，已清理测试数据');
  } catch (error) {
    console.error('测试过程中出错:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

testBankInfoInQuotation();