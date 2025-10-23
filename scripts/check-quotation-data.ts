import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkQuotationData() {
  try {
    console.log('=== 检查报价数据 ===\n');
    
    const quotations = await prisma.quotation.findMany({
      include: {
        quotationItems: true,
        costBreakdowns: true,
        customer: true,
      },
      take: 5,
    });
    
    console.log(`找到 ${quotations.length} 个报价\n`);
    
    quotations.forEach((q, index) => {
      console.log(`\n报价 ${index + 1}:`);
      console.log(`  ID: ${q.id}`);
      console.log(`  编号: ${q.quotationNumber}`);
      console.log(`  客户: ${q.customer?.name || 'N/A'}`);
      console.log(`  总金额: ${q.currency} ${q.totalAmount}`);
      console.log(`  报价项目数: ${q.quotationItems.length}`);
      console.log(`  成本分解数: ${q.costBreakdowns.length}`);
      
      if (q.quotationItems.length > 0) {
        console.log('\n  报价项目明细:');
        q.quotationItems.forEach((item, i) => {
          console.log(`    ${i + 1}. 产品ID: ${item.productId}, 数量: ${item.quantity}, 单价: ${item.unitPrice}, 小计: ${item.totalAmount}`);
        });
      }
      
      if (q.costBreakdowns.length > 0) {
        console.log('\n  成本分解明细:');
        q.costBreakdowns.forEach((cost, i) => {
          console.log(`    ${i + 1}. ${cost.costType}: ${cost.currency} ${cost.amount}`);
        });
      }
      
      console.log('\n  ---');
    });
    
  } catch (error) {
    console.error('检查数据时出错:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkQuotationData();
