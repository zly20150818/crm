const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function test() {
  try {
    // 创建一个测试港口
    const port = await prisma.originPort.create({
      data: {
        name: '测试港口',
        name_en: 'Test Port',
        code: 'TP001',
        city: '测试城市',
        province: '测试省份',
        isActive: true,
        isCommon: false
      }
    });
    
    console.log('Created port:', port);
    
    // 查询港口
    const ports = await prisma.originPort.findMany();
    console.log('All ports:', ports);
    
    // 删除测试港口
    await prisma.originPort.delete({
      where: { id: port.id }
    });
    
    console.log('Test completed successfully');
  } catch (error) {
    console.error('Test failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

test();