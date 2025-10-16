const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkPaymentTerms() {
  try {
    // 获取所有付款条件
    const paymentTerms = await prisma.paymentTerm.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });

    console.log('付款条件总数:', paymentTerms.length);
    console.log('付款条件列表:');
    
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
    
    // 显示所有付款条件
    paymentTerms.forEach(term => {
      console.log(`ID: ${term.id}, 名称: ${term.name}${term.name_en ? ` (${term.name_en})` : ''}`);
    });
  } catch (error) {
    console.error('检查付款条件时出错:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkPaymentTerms();