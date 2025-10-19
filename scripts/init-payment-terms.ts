import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('开始初始化付款条件...');

  // 常见的付款方式
  const paymentTerms = [
    {
      name: '电汇',
      name_en: 'T/T (Telegraphic Transfer)',
      abbreviation: 'T/T',
      description: '电汇付款',
      description_en: 'Payment by Telegraphic Transfer',
      isActive: true,
    },
    {
      name: '信用证',
      name_en: 'L/C (Letter of Credit)',
      abbreviation: 'L/C',
      description: '信用证付款',
      description_en: 'Payment by Letter of Credit',
      isActive: true,
    },
    {
      name: '付款交单',
      name_en: 'D/P (Documents against Payment)',
      abbreviation: 'D/P',
      description: '付款交单',
      description_en: 'Documents against Payment',
      isActive: true,
    },
    {
      name: '承兑交单',
      name_en: 'D/A (Documents against Acceptance)',
      abbreviation: 'D/A',
      description: '承兑交单',
      description_en: 'Documents against Acceptance',
      isActive: true,
    },
    {
      name: '西联汇款',
      name_en: 'Western Union',
      abbreviation: 'W/U',
      description: '西联汇款',
      description_en: 'Western Union Money Transfer',
      isActive: true,
    },
    {
      name: '贝宝',
      name_en: 'PayPal',
      abbreviation: 'PayPal',
      description: '贝宝付款',
      description_en: 'Payment via PayPal',
      isActive: true,
    },
    {
      name: '现金',
      name_en: 'Cash',
      abbreviation: 'Cash',
      description: '现金付款',
      description_en: 'Payment by Cash',
      isActive: true,
    },
  ];

  // 检查是否已存在数据
  const existingTerms = await prisma.paymentTerm.count();
  if (existingTerms > 0) {
    console.log('数据库中已存在付款条件数据');
    // 检查是否已存在这些付款方式
    for (const term of paymentTerms) {
      const existing = await prisma.paymentTerm.findFirst({
        where: {
          abbreviation: term.abbreviation,
        },
      });
      
      if (!existing) {
        const createdTerm = await prisma.paymentTerm.create({
          data: term,
        });
        console.log(`创建付款条件: ${createdTerm.name} (${createdTerm.abbreviation})`);
      } else {
        console.log(`付款条件已存在: ${existing.name} (${existing.abbreviation})`);
      }
    }
  } else {
    // 创建所有付款条件
    for (const term of paymentTerms) {
      const createdTerm = await prisma.paymentTerm.create({
        data: term,
      });
      console.log(`创建付款条件: ${createdTerm.name} (${createdTerm.abbreviation})`);
    }
    console.log('付款条件初始化完成！');
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });