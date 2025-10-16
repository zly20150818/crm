const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function initPaymentTerms() {
  // 常用付款条件数据
  const paymentTerms = [
    {
      name: 'T/T 100%预付',
      name_en: 'T/T 100% in advance',
      abbreviation: 'T/T 100%',
      description: '电汇100%预付款',
      description_en: 'Telegraphic Transfer 100% in advance',
      isActive: true
    },
    {
      name: 'T/T 30%定金，70%尾款',
      name_en: 'T/T 30% deposit, 70% balance',
      abbreviation: 'T/T 30/70',
      description: '电汇30%定金，70%尾款',
      description_en: 'Telegraphic Transfer 30% deposit, 70% balance',
      isActive: true
    },
    {
      name: 'T/T 50%定金，50%尾款',
      name_en: 'T/T 50% deposit, 50% balance',
      abbreviation: 'T/T 50/50',
      description: '电汇50%定金，50%尾款',
      description_en: 'Telegraphic Transfer 50% deposit, 50% balance',
      isActive: true
    },
    {
      name: '信用证付款',
      name_en: 'Letter of Credit',
      abbreviation: 'L/C',
      description: '通过银行信用证付款',
      description_en: 'Payment by Letter of Credit',
      isActive: true
    },
    {
      name: '西联汇款',
      name_en: 'Western Union',
      abbreviation: 'WU',
      description: '通过西联汇款付款',
      description_en: 'Payment by Western Union',
      isActive: true
    },
    {
      name: 'PayPal付款',
      name_en: 'PayPal Payment',
      abbreviation: 'PayPal',
      description: '通过PayPal账户付款',
      description_en: 'Payment by PayPal account',
      isActive: true
    },
    {
      name: '货到付款',
      name_en: 'Cash on Delivery',
      abbreviation: 'COD',
      description: '货物到达后付款',
      description_en: 'Payment upon delivery of goods',
      isActive: true
    },
    {
      name: '月结30天',
      name_en: 'Net 30 days',
      abbreviation: 'Net 30',
      description: '货物交付后30天内付款',
      description_en: 'Payment within 30 days after delivery',
      isActive: true
    },
    {
      name: '月结60天',
      name_en: 'Net 60 days',
      abbreviation: 'Net 60',
      description: '货物交付后60天内付款',
      description_en: 'Payment within 60 days after delivery',
      isActive: true
    },
    {
      name: '月结90天',
      name_en: 'Net 90 days',
      abbreviation: 'Net 90',
      description: '货物交付后90天内付款',
      description_en: 'Payment within 90 days after delivery',
      isActive: true
    }
  ];

  console.log('开始初始化常用付款条件...');

  for (const term of paymentTerms) {
    try {
      // 检查付款条件是否已存在（使用findFirst而不是findUnique）
      const existingTerm = await prisma.paymentTerm.findFirst({
        where: { 
          OR: [
            { name: term.name },
            { abbreviation: term.abbreviation }
          ]
        }
      });

      if (existingTerm) {
        // 如果付款条件已存在，更新其信息
        await prisma.paymentTerm.update({
          where: { id: existingTerm.id },
          data: {
            name_en: term.name_en,
            abbreviation: term.abbreviation,
            description: term.description,
            description_en: term.description_en,
            isActive: term.isActive
          }
        });
        console.log(`付款条件 "${term.name}" 已存在，已更新`);
      } else {
        // 如果付款条件不存在，则创建新付款条件
        await prisma.paymentTerm.create({
          data: term
        });
        console.log(`付款条件 "${term.name}" 创建成功`);
      }
    } catch (error) {
      console.error(`处理付款条件 "${term.name}" 时出错:`, error.message);
    }
  }

  console.log('常用付款条件初始化完成');
  
  // 显示所有付款条件
  try {
    const allTerms = await prisma.paymentTerm.findMany({
      orderBy: {
        createdAt: 'asc'
      }
    });
    
    console.log('\n当前所有付款条件:');
    allTerms.forEach((term, index) => {
      console.log(`${index + 1}. ${term.name} (${term.abbreviation}) - ${term.description} (${term.isActive ? '启用' : '禁用'})`);
    });
  } catch (error) {
    console.error('查询付款条件时出错:', error.message);
  }
}

initPaymentTerms()
  .catch(e => {
    console.error('初始化过程中发生错误:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });