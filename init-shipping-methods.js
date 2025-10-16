const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function initShippingMethods() {
  // 常用运输方式数据
  const shippingMethods = [
    {
      name: '海运',
      description: '通过船舶进行的国际货物运输，适用于大宗货物和长距离运输',
      isActive: true
    },
    {
      name: '空运',
      description: '通过飞机进行的快速国际货物运输，适用于紧急货物和高价值商品',
      isActive: true
    },
    {
      name: '陆运',
      description: '通过卡车或火车进行的陆地货物运输，适用于邻近国家或地区',
      isActive: true
    },
    {
      name: '铁路运输',
      description: '通过火车进行的长距离货物运输，适用于大宗货物且成本较低',
      isActive: true
    },
    {
      name: '快递',
      description: '通过专业快递公司进行的小件货物快速运输',
      isActive: true
    },
    {
      name: '邮政小包',
      description: '通过邮政系统进行的小件货物运输，成本较低但速度较慢',
      isActive: true
    }
  ];

  console.log('开始初始化常用运输方式...');

  for (const method of shippingMethods) {
    try {
      // 检查运输方式是否已存在
      const existingMethod = await prisma.shippingMethod.findUnique({
        where: { name: method.name }
      });

      if (existingMethod) {
        // 如果运输方式已存在，更新其信息
        await prisma.shippingMethod.update({
          where: { id: existingMethod.id },
          data: {
            description: method.description,
            isActive: method.isActive
          }
        });
        console.log(`运输方式 "${method.name}" 已存在，已更新`);
      } else {
        // 如果运输方式不存在，则创建新运输方式
        await prisma.shippingMethod.create({
          data: method
        });
        console.log(`运输方式 "${method.name}" 创建成功`);
      }
    } catch (error) {
      console.error(`处理运输方式 "${method.name}" 时出错:`, error.message);
    }
  }

  console.log('常用运输方式初始化完成');
  
  // 显示所有运输方式
  try {
    const allMethods = await prisma.shippingMethod.findMany({
      orderBy: {
        createdAt: 'asc'
      }
    });
    
    console.log('\n当前所有运输方式:');
    allMethods.forEach((method, index) => {
      console.log(`${index + 1}. ${method.name} - ${method.description} (${method.isActive ? '启用' : '禁用'})`);
    });
  } catch (error) {
    console.error('查询运输方式时出错:', error.message);
  }
}

initShippingMethods()
  .catch(e => {
    console.error('初始化过程中发生错误:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });