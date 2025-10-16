const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function test() {
  try {
    // 创建一个测试出口方信息
    const exporter = await prisma.exporterInfo.create({
      data: {
        companyName: '测试出口公司',
        companyAddress: '上海市浦东新区测试路123号',
        contactPerson: '张三',
        phoneNumber: '021-12345678',
        email: 'zhangsan@testexport.com',
        customsCode: '3101234567890',
        aeoCertification: 'AEO高级认证企业',
        isActive: true
      }
    });
    
    console.log('Created exporter info:', exporter);
    
    // 查询出口方信息
    const exporters = await prisma.exporterInfo.findMany();
    console.log('All exporters:', exporters);
    
    // 删除测试数据
    await prisma.exporterInfo.delete({
      where: { id: exporter.id }
    });
    
    console.log('Test completed successfully');
  } catch (error) {
    console.error('Test failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

test();