const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkPaymentTermsDetailed() {
  try {
    // 获取所有付款条件
    const paymentTerms = await prisma.paymentTerm.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });

    console.log('付款条件总数:', paymentTerms.length);
    console.log('付款条件详细列表:');
    
    // 检查是否有重复的ID
    const ids = paymentTerms.map(term => term.id);
    const uniqueIds = [...new Set(ids)];
    
    if (ids.length !== uniqueIds.length) {
      console.log('发现重复的ID!');
      const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
      console.log('重复的ID:', duplicates);
    } else {
      console.log('没有发现重复的ID');
    }
    
    // 显示所有付款条件的详细信息
    paymentTerms.forEach((term, index) => {
      console.log(`${index + 1}. ID: ${term.id}`);
      console.log(`   名称: ${term.name}`);
      console.log(`   英文名称: ${term.name_en || 'N/A'}`);
      console.log(`   描述: ${term.description}`);
      console.log(`   英文描述: ${term.description_en || 'N/A'}`);
      console.log(`   是否激活: ${term.isActive}`);
      console.log(`   创建时间: ${term.createdAt}`);
      console.log('---');
    });
    
    // 检查是否有重复的名称
    const names = paymentTerms.map(term => term.name);
    const uniqueNames = [...new Set(names)];
    
    if (names.length !== uniqueNames.length) {
      console.log('发现重复的名称!');
      const duplicates = names.filter((name, index) => names.indexOf(name) !== index);
      console.log('重复的名称:', [...new Set(duplicates)]);
    } else {
      console.log('没有发现重复的名称');
    }
  } catch (error) {
    console.error('检查付款条件时出错:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkPaymentTermsDetailed();