const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function initDestinationPorts() {
  // 美国主要港口
  const usPorts = [
    {
      name: '洛杉矶港',
      name_en: 'Port of Los Angeles',
      code: 'USLAX',
      country: '美国',
      city: '洛杉矶',
      isCommon: true
    },
    {
      name: '长滩港',
      name_en: 'Port of Long Beach',
      code: 'USLGB',
      country: '美国',
      city: '长滩',
      isCommon: true
    },
    {
      name: '纽约港',
      name_en: 'Port of New York',
      code: 'USNYC',
      country: '美国',
      city: '纽约',
      isCommon: true
    },
    {
      name: '萨凡纳港',
      name_en: 'Port of Savannah',
      code: 'USSAV',
      country: '美国',
      city: '萨凡纳',
      isCommon: true
    },
    {
      name: '西雅图港',
      name_en: 'Port of Seattle',
      code: 'USSEA',
      country: '美国',
      city: '西雅图',
      isCommon: true
    }
  ];

  // 欧盟主要港口
  const euPorts = [
    {
      name: '鹿特丹港',
      name_en: 'Port of Rotterdam',
      code: 'NLRTM',
      country: '荷兰',
      city: '鹿特丹',
      isCommon: true
    },
    {
      name: '汉堡港',
      name_en: 'Port of Hamburg',
      code: 'DEHAM',
      country: '德国',
      city: '汉堡',
      isCommon: true
    },
    {
      name: '安特卫普港',
      name_en: 'Port of Antwerp',
      code: 'BEANR',
      country: '比利时',
      city: '安特卫普',
      isCommon: true
    },
    {
      name: '费利克斯托港',
      name_en: 'Port of Felixstowe',
      code: 'GBFXT',
      country: '英国',
      city: '费利克斯托',
      isCommon: true
    },
    {
      name: '南安普顿港',
      name_en: 'Port of Southampton',
      code: 'GBSOU',
      country: '英国',
      city: '南安普顿',
      isCommon: true
    }
  ];

  const allPorts = [...usPorts, ...euPorts];
  
  console.log('开始初始化美国和欧盟主要目的港...');

  for (const port of allPorts) {
    try {
      // 检查港口是否已存在（使用code字段查询）
      const existingPort = await prisma.destinationPort.findUnique({
        where: { code: port.code }
      });

      if (existingPort) {
        // 如果港口已存在，更新其信息确保是常用港口
        await prisma.destinationPort.update({
          where: { id: existingPort.id },
          data: {
            name: port.name,
            name_en: port.name_en,
            country: port.country,
            city: port.city,
            isCommon: true
          }
        });
        console.log(`目的港 "${port.name}" 已存在，已更新为常用港口`);
      } else {
        // 如果港口不存在，则创建新港口
        await prisma.destinationPort.create({
          data: port
        });
        console.log(`目的港 "${port.name}" 创建成功`);
      }
    } catch (error) {
      console.error(`处理目的港 "${port.name}" 时出错:`, error.message);
    }
  }

  console.log('美国和欧盟主要目的港初始化完成');
}

initDestinationPorts()
  .catch(e => {
    console.error('初始化过程中发生错误:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });