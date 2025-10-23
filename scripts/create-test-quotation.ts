import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function createTestQuotation() {
  try {
    console.log('=== 创建测试报价 ===\n');
    
    // 获取第一个客户
    const customer = await prisma.customer.findFirst();
    if (!customer) {
      console.error('没有找到客户，请先运行种子数据初始化');
      return;
    }
    console.log(`使用客户: ${customer.name}`);
    
    // 获取产品
    const products = await prisma.product.findMany({ take: 3 });
    if (products.length === 0) {
      console.error('没有找到产品，请先运行种子数据初始化');
      return;
    }
    console.log(`找到 ${products.length} 个产品`);
    
    // 获取支付条款
    const paymentTerm = await prisma.paymentTerm.findFirst();
    const originPort = await prisma.originPort.findFirst();
    const destinationPort = await prisma.destinationPort.findFirst();
    const shippingMethod = await prisma.shippingMethod.findFirst();
    const deliveryTerm = await prisma.deliveryTerm.findFirst();
    
    // 计算报价项目
    const quotationItems = products.map((product, index) => ({
      productId: product.id,
      quantity: (index + 1) * 100, // 100, 200, 300
      unitPrice: product.costPrice * 1.3, // 成本价 * 1.3
      totalAmount: (index + 1) * 100 * product.costPrice * 1.3,
    }));
    
    const totalAmount = quotationItems.reduce((sum, item) => sum + item.totalAmount, 0);
    
    console.log(`\n报价项目总金额: ${customer.currency} ${totalAmount.toFixed(2)}`);
    
    // 创建报价
    const quotation = await prisma.quotation.create({
      data: {
        quotationNumber: `QP${new Date().getFullYear()}${String(Date.now()).slice(-6)}`,
        customerId: customer.id,
        quotationDate: new Date(),
        expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30天后
        status: 'DRAFT',
        tradeTerms: 'FOB',
        currency: customer.currency || 'USD',
        totalAmount,
        notes: '这是一个测试报价',
        paymentTermId: paymentTerm?.id,
        originPortId: originPort?.id,
        destinationPortId: destinationPort?.id,
        shippingMethodId: shippingMethod?.id,
        deliveryTermId: deliveryTerm?.id,
        quotationItems: {
          create: quotationItems,
        },
        costBreakdowns: {
          create: [
            {
              costType: 'PRODUCT_COST',
              description: '产品成本',
              amount: totalAmount * 0.7,
              currency: customer.currency || 'USD',
              percentage: 70,
            },
            {
              costType: 'INTERNATIONAL_FREIGHT',
              description: '国际运费',
              amount: totalAmount * 0.2,
              currency: customer.currency || 'USD',
              percentage: 20,
            },
            {
              costType: 'OTHER',
              description: '其他费用',
              amount: totalAmount * 0.1,
              currency: customer.currency || 'USD',
              percentage: 10,
            },
          ],
        },
      },
      include: {
        customer: true,
        quotationItems: {
          include: {
            product: true,
          },
        },
        costBreakdowns: true,
      },
    });
    
    console.log(`\n✅ 创建报价成功!`);
    console.log(`  报价号: ${quotation.quotationNumber}`);
    console.log(`  客户ID: ${quotation.customerId}`);
    console.log(`  总金额: ${quotation.currency} ${quotation.totalAmount.toFixed(2)}`);
    console.log(`\n访问链接: http://localhost:3001/quotations/${quotation.id}`);
    
  } catch (error) {
    console.error('创建测试报价时出错:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createTestQuotation();
