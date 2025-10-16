// 测试Prisma连接
async function testPrismaConnection() {
  try {
    console.log('开始测试Prisma连接...');
    
    // 动态导入Prisma客户端
    const { PrismaClient } = await import('@prisma/client');
    const prisma = new PrismaClient();
    
    // 测试数据库连接
    const customerCount = await prisma.customer.count();
    console.log('数据库连接成功!');
    console.log('客户数量:', customerCount);
    
    // 测试查询报价
    const quotationCount = await prisma.quotation.count();
    console.log('报价数量:', quotationCount);
    
    // 测试查询第一个报价
    const firstQuotation = await prisma.quotation.findFirst({
      include: {
        quotationItems: true,
        costBreakdowns: true,
      }
    });
    
    if (firstQuotation) {
      console.log('第一个报价ID:', firstQuotation.id);
      console.log('报价项目数量:', firstQuotation.quotationItems.length);
      console.log('成本分解数量:', firstQuotation.costBreakdowns.length);
    } else {
      console.log('没有找到报价');
    }
    
    await prisma.$disconnect();
    console.log('Prisma连接测试完成');
    
  } catch (error) {
    console.error('Prisma连接测试失败:', error);
  }
}

// 执行测试
testPrismaConnection();