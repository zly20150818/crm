import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function resetDatabase() {
  console.log('🗑️  开始清空数据库...\n');

  // 按依赖关系顺序删除数据
  console.log('删除 AIMessage...');
  await prisma.aIMessage.deleteMany({});
  
  console.log('删除 AIConversation...');
  await prisma.aIConversation.deleteMany({});
  
  console.log('删除 Document...');
  await prisma.document.deleteMany({});
  
  console.log('删除 Task...');
  await prisma.task.deleteMany({});
  
  console.log('删除 WorkflowExecution...');
  await prisma.workflowExecution.deleteMany({});
  
  console.log('删除 WorkflowInstance...');
  await prisma.workflowInstance.deleteMany({});
  
  console.log('删除 WorkflowTemplateStep...');
  await prisma.workflowTemplateStep.deleteMany({});
  
  console.log('删除 WorkflowTemplate...');
  await prisma.workflowTemplate.deleteMany({});
  
  console.log('删除 QuotationCostBreakdown...');
  await prisma.quotationCostBreakdown.deleteMany({});
  
  console.log('删除 QuotationItem...');
  await prisma.quotationItem.deleteMany({});
  
  console.log('删除 OrderPayment...');
  await prisma.orderPayment.deleteMany({});
  
  console.log('删除 OrderItem...');
  await prisma.orderItem.deleteMany({});
  
  console.log('删除 Order...');
  await prisma.order.deleteMany({});
  
  console.log('删除 Quotation...');
  await prisma.quotation.deleteMany({});
  
  console.log('删除 CustomerContact...');
  await prisma.customerContact.deleteMany({});
  
  console.log('删除 Customer...');
  await prisma.customer.deleteMany({});
  
  console.log('删除 Product...');
  await prisma.product.deleteMany({});
  
  console.log('删除 ProductCategory...');
  await prisma.productCategory.deleteMany({});
  
  console.log('删除 ShippingRate...');
  await prisma.shippingRate.deleteMany({});
  
  console.log('删除 ShippingMethod...');
  await prisma.shippingMethod.deleteMany({});
  
  console.log('删除 DeliveryTerm...');
  await prisma.deliveryTerm.deleteMany({});
  
  console.log('删除 PaymentTerm...');
  await prisma.paymentTerm.deleteMany({});
  
  console.log('删除 BankInfo...');
  await prisma.bankInfo.deleteMany({});
  
  console.log('删除 PaypalConfig...');
  await prisma.paypalConfig.deleteMany({});
  
  console.log('删除 ExporterInfo...');
  await prisma.exporterInfo.deleteMany({});
  
  console.log('删除 OriginPort...');
  await prisma.originPort.deleteMany({});
  
  console.log('删除 DestinationPort...');
  await prisma.destinationPort.deleteMany({});
  
  console.log('删除 ExchangeRate...');
  await prisma.exchangeRate.deleteMany({});
  
  console.log('删除 ProfitRateConfig...');
  await prisma.profitRateConfig.deleteMany({});
  
  console.log('删除 User...');
  await prisma.user.deleteMany({});

  console.log('\n✅ 数据库已清空！');
  console.log('💡 现在可以运行 npm run seed 来初始化完整数据。\n');

  await prisma.$disconnect();
}

resetDatabase().catch((e) => {
  console.error('❌ 重置数据库时出错:', e);
  process.exit(1);
});
