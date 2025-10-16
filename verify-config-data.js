const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function verifyConfigData() {
  console.log('=== 验证系统配置数据 ===\n');

  try {
    // 验证运输方式
    console.log('1. 运输方式:');
    const shippingMethods = await prisma.shippingMethod.findMany({
      orderBy: { createdAt: 'asc' }
    });
    shippingMethods.forEach((method, index) => {
      console.log(`   ${index + 1}. ${method.name} - ${method.description} (${method.isActive ? '启用' : '禁用'})`);
    });
    console.log(`   总计: ${shippingMethods.length} 个运输方式\n`);

    // 验证交货条件
    console.log('2. 交货条件:');
    const deliveryTerms = await prisma.deliveryTerm.findMany({
      orderBy: { createdAt: 'asc' }
    });
    deliveryTerms.forEach((term, index) => {
      console.log(`   ${index + 1}. ${term.name} - ${term.description} (${term.isActive ? '启用' : '禁用'})`);
    });
    console.log(`   总计: ${deliveryTerms.length} 个交货条件\n`);

    // 验证付款条件
    console.log('3. 付款条件:');
    const paymentTerms = await prisma.paymentTerm.findMany({
      orderBy: { createdAt: 'asc' }
    });
    paymentTerms.forEach((term, index) => {
      console.log(`   ${index + 1}. ${term.name} (${term.abbreviation}) - ${term.description} (${term.isActive ? '启用' : '禁用'})`);
    });
    console.log(`   总计: ${paymentTerms.length} 个付款条件\n`);

    // 验证银行信息
    console.log('4. 银行信息:');
    const bankInfoList = await prisma.bankInfo.findMany({
      orderBy: { createdAt: 'asc' }
    });
    bankInfoList.forEach((bank, index) => {
      console.log(`   ${index + 1}. ${bank.name} - ${bank.beneficiaryName} (${bank.accountNumber}) (${bank.isActive ? '启用' : '禁用'})`);
    });
    console.log(`   总计: ${bankInfoList.length} 个银行信息\n`);

    // 验证装运港
    console.log('5. 装运港:');
    const originPorts = await prisma.originPort.findMany({
      orderBy: [
        { isCommon: 'desc' },
        { name: 'asc' }
      ]
    });
    originPorts.forEach((port, index) => {
      console.log(`   ${index + 1}. ${port.name} (${port.code}) - ${port.city}, ${port.province} (${port.isCommon ? '常用' : '非常用'})`);
    });
    console.log(`   总计: ${originPorts.length} 个装运港\n`);

    // 验证目的港
    console.log('6. 目的港:');
    const destinationPorts = await prisma.destinationPort.findMany({
      orderBy: [
        { isCommon: 'desc' },
        { name: 'asc' }
      ]
    });
    destinationPorts.forEach((port, index) => {
      console.log(`   ${index + 1}. ${port.name} (${port.code}) - ${port.city}, ${port.country} (${port.isCommon ? '常用' : '非常用'})`);
    });
    console.log(`   总计: ${destinationPorts.length} 个目的港\n`);

    console.log('=== 验证完成 ===');
  } catch (error) {
    console.error('验证配置数据时出错:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

verifyConfigData();