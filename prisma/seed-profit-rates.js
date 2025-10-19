// prisma/seed-profit-rates.js
const { PrismaClient, TradeTerms } = require('@prisma/client');

const prisma = new PrismaClient();

async function seedProfitRates() {
  console.log('开始插入默认利润率配置...');
  
  const profitRates = [
    {
      tradeTerms: TradeTerms.FOB,
      rate: 15.0,
      description: 'FOB贸易条件默认利润率',
      isActive: true,
    },
    {
      tradeTerms: TradeTerms.CIF,
      rate: 12.0,
      description: 'CIF贸易条件默认利润率',
      isActive: true,
    },
    {
      tradeTerms: TradeTerms.EXW,
      rate: 20.0,
      description: 'EXW贸易条件默认利润率',
      isActive: true,
    },
    {
      tradeTerms: TradeTerms.DDP,
      rate: 10.0,
      description: 'DDP贸易条件默认利润率',
      isActive: true,
    },
  ];

  for (const rateConfig of profitRates) {
    // 检查是否已存在该贸易条件的配置
    const existing = await prisma.profitRateConfig.findUnique({
      where: { tradeTerms: rateConfig.tradeTerms },
    });

    if (existing) {
      console.log(`利润率配置 ${rateConfig.tradeTerms} 已存在，跳过`);
      continue;
    }

    // 创建新的利润率配置
    await prisma.profitRateConfig.create({
      data: rateConfig,
    });
    
    console.log(`已创建利润率配置: ${rateConfig.tradeTerms} - ${rateConfig.rate}%`);
  }

  console.log('默认利润率配置插入完成');
}

seedProfitRates()
  .catch((e) => {
    console.error('插入默认利润率配置时出错:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });