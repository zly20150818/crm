const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function updatePaymentTerms() {
  try {
    // 定义付款条件的更新数据
    const paymentTermsToUpdate = [
      {
        name: "30%预付，70%见提单副本",
        name_en: "30% advance, 70% against copy of B/L",
        description: "签订合同后支付30%预付款，发货后凭提单副本支付剩余70%",
        description_en: "30% advance payment after contract signing, 70% against copy of B/L after shipment"
      },
      {
        name: "50%预付，50%见提单副本",
        name_en: "50% advance, 50% against copy of B/L",
        description: "签订合同后支付50%预付款，发货后凭提单副本支付剩余50%",
        description_en: "50% advance payment after contract signing, 50% against copy of B/L after shipment"
      },
      {
        name: "100%预付",
        name_en: "100% advance payment",
        description: "签订合同后一次性支付全部款项",
        description_en: "Full payment in advance after contract signing"
      },
      {
        name: "信用证付款",
        name_en: "Letter of Credit",
        description: "通过银行信用证方式付款",
        description_en: "Payment via Letter of Credit through bank"
      }
    ];

    console.log("正在更新付款条件的英文信息...");
    
    for (const termData of paymentTermsToUpdate) {
      const existingTerm = await prisma.paymentTerm.findFirst({
        where: { name: termData.name }
      });
      
      if (existingTerm) {
        // 更新付款条件的英文字段
        await prisma.paymentTerm.update({
          where: { id: existingTerm.id },
          data: {
            name_en: termData.name_en,
            description: termData.description,
            description_en: termData.description_en
          }
        });
        console.log(`更新付款条件: ${termData.name}`);
      } else {
        console.log(`未找到付款条件: ${termData.name}`);
      }
    }

    console.log("付款条件更新完成！");
    
    // 验证更新结果
    const updatedPaymentTerms = await prisma.paymentTerm.findMany({
      where: {
        OR: paymentTermsToUpdate.map(t => ({ name: t.name }))
      }
    });
    
    console.log(`\n更新后的付款条件:`);
    updatedPaymentTerms.forEach(term => {
      console.log(`- ${term.name} (${term.name_en || 'N/A'})`);
    });
    
  } catch (error) {
    console.error("更新付款条件时出错:", error);
  } finally {
    await prisma.$disconnect();
  }
}

updatePaymentTerms();