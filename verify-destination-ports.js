const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function verifyDestinationPorts() {
  // 美国主要港口代码
  const usPortCodes = ['USLAX', 'USLGB', 'USNYC', 'USSAV', 'USSEA'];
  
  // 欧盟主要港口代码
  const euPortCodes = ['NLRTM', 'DEHAM', 'BEANR', 'GBFXT', 'GBSOU'];
  
  console.log('验证美国主要目的港初始化结果...');
  
  for (const code of usPortCodes) {
    try {
      const port = await prisma.destinationPort.findUnique({
        where: { code: code }
      });
      
      if (port) {
        console.log(`目的港: ${port.name} (${port.name_en})`);
        console.log(`  代码: ${port.code}`);
        console.log(`  国家: ${port.country}`);
        console.log(`  城市: ${port.city}`);
        console.log(`  是否常用: ${port.isCommon}`);
        console.log('------------------------');
      } else {
        console.log(`未找到代码为 ${code} 的目的港`);
      }
    } catch (error) {
      console.error(`查询目的港代码 ${code} 时出错:`, error.message);
    }
  }
  
  console.log('\n验证欧盟主要目的港初始化结果...');
  
  for (const code of euPortCodes) {
    try {
      const port = await prisma.destinationPort.findUnique({
        where: { code: code }
      });
      
      if (port) {
        console.log(`目的港: ${port.name} (${port.name_en})`);
        console.log(`  代码: ${port.code}`);
        console.log(`  国家: ${port.country}`);
        console.log(`  城市: ${port.city}`);
        console.log(`  是否常用: ${port.isCommon}`);
        console.log('------------------------');
      } else {
        console.log(`未找到代码为 ${code} 的目的港`);
      }
    } catch (error) {
      console.error(`查询目的港代码 ${code} 时出错:`, error.message);
    }
  }
  
  // 统计常用目的港数量
  try {
    const commonPortsCount = await prisma.destinationPort.count({
      where: { isCommon: true }
    });
    console.log(`共有 ${commonPortsCount} 个常用目的港`);
  } catch (error) {
    console.error('查询常用目的港数量时出错:', error.message);
  }
}

verifyDestinationPorts()
  .catch(e => {
    console.error('验证过程中发生错误:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });