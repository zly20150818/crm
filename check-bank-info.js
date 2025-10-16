const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkBankInfo() {
  try {
    const bankInfoList = await prisma.bankInfo.findMany({
      orderBy: {
        createdAt: 'asc'
      }
    });
    
    console.log('当前所有银行信息:');
    bankInfoList.forEach((bank, index) => {
      console.log(`${index + 1}. ${bank.name}`);
      console.log(`   地址: ${bank.address}`);
      console.log(`   SWIFT代码: ${bank.swiftCode}`);
      console.log(`   受益人姓名: ${bank.beneficiaryName}`);
      console.log(`   账户号码: ${bank.accountNumber}`);
      console.log(`   电话: ${bank.phoneNumber || 'N/A'}`);
      console.log(`   受益人地址: ${bank.beneficiaryAddress || 'N/A'}`);
      console.log(`   是否激活: ${bank.isActive ? '是' : '否'}`);
      console.log('---');
    });
    
    console.log(`总计: ${bankInfoList.length} 个银行信息`);
  } catch (error) {
    console.error('查询银行信息时出错:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

checkBankInfo();