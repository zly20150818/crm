import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedPaymentTerms() {
  console.log('开始添加默认付款条件...');
  
  const paymentTerms = [
    {
      name: '30%预付，70%见提单副本',
      description: '30%预付款，70%见提单副本付款'
    },
    {
      name: '50%预付，50%见提单副本',
      description: '50%预付款，50%见提单副本付款'
    },
    {
      name: '100%预付',
      description: '100%预付款'
    },
    {
      name: '见提单副本付款',
      description: '见提单副本付款'
    },
    {
      name: '信用证付款',
      description: '通过信用证(L/C)付款'
    },
    {
      name: '货到付款',
      description: '货物到达后付款'
    }
  ];

  for (const term of paymentTerms) {
    // 检查是否已存在
    const existing = await prisma.paymentTerm.findFirst({
      where: { name: term.name }
    });
    
    if (!existing) {
      await prisma.paymentTerm.create({
        data: term
      });
      console.log(`已添加付款条件: ${term.name}`);
    } else {
      console.log(`付款条件已存在: ${term.name}`);
    }
  }
  
  console.log('默认付款条件添加完成!');
}

seedPaymentTerms()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });