const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function initChinaPorts() {
  const chinaPorts = [
    {
      name: '上海港',
      name_en: 'Shanghai Port',
      code: 'CNSHA',
      city: '上海',
      province: '上海',
      isCommon: true
    },
    {
      name: '宁波港',
      name_en: 'Ningbo Port',
      code: 'CNNGB',
      city: '宁波',
      province: '浙江',
      isCommon: true
    },
    {
      name: '深圳港',
      name_en: 'Shenzhen Port',
      code: 'CNSZX',
      city: '深圳',
      province: '广东',
      isCommon: true
    },
    {
      name: '重庆港',
      name_en: 'Chongqing Port',
      code: 'CNCQG',
      city: '重庆',
      province: '重庆',
      isCommon: true
    }
  ];

  console.log('开始初始化中国主要港口...');

  for (const port of chinaPorts) {
    try {
      // 检查港口是否已存在（使用code字段查询）
      const existingPort = await prisma.originPort.findUnique({
        where: { code: port.code }
      });

      if (existingPort) {
        // 如果港口已存在，更新其信息确保是常用港口
        await prisma.originPort.update({
          where: { id: existingPort.id },
          data: {
            name: port.name,
            name_en: port.name_en,
            city: port.city,
            province: port.province,
            isCommon: true
          }
        });
        console.log(`港口 "${port.name}" 已存在，已更新为常用港口`);
      } else {
        // 如果港口不存在，则创建新港口
        await prisma.originPort.create({
          data: port
        });
        console.log(`港口 "${port.name}" 创建成功`);
      }
    } catch (error) {
      console.error(`处理港口 "${port.name}" 时出错:`, error.message);
    }
  }

  console.log('中国主要港口初始化完成');
}

initChinaPorts()
  .catch(e => {
    console.error('初始化过程中发生错误:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });