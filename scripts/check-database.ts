import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkDatabase() {
  console.log('=== 检查数据库内容 ===\n');

  const userCount = await prisma.user.count();
  const customerCount = await prisma.customer.count();
  const productCount = await prisma.product.count();
  const categoryCount = await prisma.productCategory.count();
  const quotationCount = await prisma.quotation.count();
  const orderCount = await prisma.order.count();
  const paymentTermCount = await prisma.paymentTerm.count();
  const shippingMethodCount = await prisma.shippingMethod.count();
  const deliveryTermCount = await prisma.deliveryTerm.count();
  const bankInfoCount = await prisma.bankInfo.count();
  const exporterInfoCount = await prisma.exporterInfo.count();
  const originPortCount = await prisma.originPort.count();
  const destinationPortCount = await prisma.destinationPort.count();
  const profitRateCount = await prisma.profitRateConfig.count();
  const contactCount = await prisma.customerContact.count();

  console.log(`用户 (User): ${userCount}`);
  console.log(`客户 (Customer): ${customerCount}`);
  console.log(`客户联系人 (CustomerContact): ${contactCount}`);
  console.log(`产品 (Product): ${productCount}`);
  console.log(`产品分类 (ProductCategory): ${categoryCount}`);
  console.log(`报价单 (Quotation): ${quotationCount}`);
  console.log(`订单 (Order): ${orderCount}`);
  console.log(`付款条款 (PaymentTerm): ${paymentTermCount}`);
  console.log(`运输方式 (ShippingMethod): ${shippingMethodCount}`);
  console.log(`交货条款 (DeliveryTerm): ${deliveryTermCount}`);
  console.log(`银行信息 (BankInfo): ${bankInfoCount}`);
  console.log(`出口商信息 (ExporterInfo): ${exporterInfoCount}`);
  console.log(`起运港 (OriginPort): ${originPortCount}`);
  console.log(`目的港 (DestinationPort): ${destinationPortCount}`);
  console.log(`利润率配置 (ProfitRateConfig): ${profitRateCount}`);

  console.log('\n=== 总结 ===');
  const totalRecords = userCount + customerCount + contactCount + productCount + categoryCount + 
                       quotationCount + orderCount + paymentTermCount + shippingMethodCount +
                       deliveryTermCount + bankInfoCount + exporterInfoCount + 
                       originPortCount + destinationPortCount + profitRateCount;
  console.log(`数据库总记录数: ${totalRecords}`);

  if (totalRecords === 0) {
    console.log('\n⚠️  数据库为空！需要运行种子数据。');
  } else {
    console.log('\n✅ 数据库已有数据。');
  }

  await prisma.$disconnect();
}

checkDatabase().catch((e) => {
  console.error('检查数据库时出错:', e);
  process.exit(1);
});
