const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function test() {
  try {
    // 创建一个测试目的港（国外）
    const destinationPort = await prisma.destinationPort.create({
      data: {
        name: '洛杉矶港',
        name_en: 'Port of Los Angeles',
        code: 'USLAX',
        city: '洛杉矶',
        country: '美国',
        isActive: true,
        isCommon: true
      }
    });
    
    console.log('Created destination port:', destinationPort);
    
    // 创建一个测试装运港（国内）
    const originPort = await prisma.originPort.create({
      data: {
        name: '上海港',
        name_en: 'Port of Shanghai',
        code: 'CNSHA',
        city: '上海',
        province: '上海',
        isActive: true,
        isCommon: true
      }
    });
    
    console.log('Created origin port:', originPort);
    
    // 查询港口
    const destinationPorts = await prisma.destinationPort.findMany();
    console.log('All destination ports:', destinationPorts);
    
    const originPorts = await prisma.originPort.findMany();
    console.log('All origin ports:', originPorts);
    
    // 删除测试港口
    await prisma.destinationPort.delete({
      where: { id: destinationPort.id }
    });
    
    await prisma.originPort.delete({
      where: { id: originPort.id }
    });
    
    console.log('Test completed successfully');
  } catch (error) {
    console.error('Test failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

test();