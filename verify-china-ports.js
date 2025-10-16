const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function verifyChinaPorts() {
  const chinaPortsCodes = ['CNSHA', 'CNNGB', 'CNSZX', 'CNCQG'];
  
  console.log('验证中国主要港口初始化结果...');
  
  for (const code of chinaPortsCodes) {
    try {
      const port = await prisma.originPort.findUnique({
        where: { code: code }
      });
      
      if (port) {
        console.log(`港口: ${port.name} (${port.name_en})`);
        console.log(`  代码: ${port.code}`);
        console.log(`  城市: ${port.city}`);
        console.log(`  省份: ${port.province}`);
        console.log(`  是否常用: ${port.isCommon}`);
        console.log('------------------------');
      } else {
        console.log(`未找到代码为 ${code} 的港口`);
      }
    } catch (error) {
      console.error(`查询港口代码 ${code} 时出错:`, error.message);
    }
  }
  
  // 统计常用港口数量
  try {
    const commonPortsCount = await prisma.originPort.count({
      where: { isCommon: true }
    });
    console.log(`共有 ${commonPortsCount} 个常用港口`);
  } catch (error) {
    console.error('查询常用港口数量时出错:', error.message);
  }
}

verifyChinaPorts()
  .catch(e => {
    console.error('验证过程中发生错误:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });