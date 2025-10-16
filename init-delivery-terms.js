const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function initDeliveryTerms() {
  // 常用交货条件数据
  const deliveryTerms = [
    {
      name: '立即发货',
      description: '订单确认后立即安排发货',
      isActive: true
    },
    {
      name: '3天内发货',
      description: '订单确认后3个工作日内安排发货',
      isActive: true
    },
    {
      name: '7天内发货',
      description: '订单确认后7个工作日内安排发货',
      isActive: true
    },
    {
      name: '15天内发货',
      description: '订单确认后15个工作日内安排发货',
      isActive: true
    },
    {
      name: '30天内发货',
      description: '订单确认后30个工作日内安排发货',
      isActive: true
    },
    {
      name: '按库存情况',
      description: '根据当前库存情况安排发货时间',
      isActive: true
    },
    {
      name: '分批发货',
      description: '根据生产或库存情况分批发货',
      isActive: true
    }
  ];

  console.log('开始初始化常用交货条件...');

  for (const term of deliveryTerms) {
    try {
      // 检查交货条件是否已存在
      const existingTerm = await prisma.deliveryTerm.findUnique({
        where: { name: term.name }
      });

      if (existingTerm) {
        // 如果交货条件已存在，更新其信息
        await prisma.deliveryTerm.update({
          where: { id: existingTerm.id },
          data: {
            description: term.description,
            isActive: term.isActive
          }
        });
        console.log(`交货条件 "${term.name}" 已存在，已更新`);
      } else {
        // 如果交货条件不存在，则创建新交货条件
        await prisma.deliveryTerm.create({
          data: term
        });
        console.log(`交货条件 "${term.name}" 创建成功`);
      }
    } catch (error) {
      console.error(`处理交货条件 "${term.name}" 时出错:`, error.message);
    }
  }

  console.log('常用交货条件初始化完成');
  
  // 显示所有交货条件
  try {
    const allTerms = await prisma.deliveryTerm.findMany({
      orderBy: {
        createdAt: 'asc'
      }
    });
    
    console.log('\n当前所有交货条件:');
    allTerms.forEach((term, index) => {
      console.log(`${index + 1}. ${term.name} - ${term.description} (${term.isActive ? '启用' : '禁用'})`);
    });
  } catch (error) {
    console.error('查询交货条件时出错:', error.message);
  }
}

initDeliveryTerms()
  .catch(e => {
    console.error('初始化过程中发生错误:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });