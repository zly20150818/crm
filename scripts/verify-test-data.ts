import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function verifyTestData() {
  try {
    // 验证客户数据
    const customers = await prisma.customer.findMany({
      where: {
        OR: [
          { name: "美国电子贸易公司" },
          { name: "德国工业设备有限公司" },
          { name: "日本综合商社" }
        ]
      }
    });
    
    console.log("=== 客户数据 ===");
    console.log(`找到 ${customers.length} 个测试客户:`);
    customers.forEach(customer => {
      console.log(`- ${customer.name} (${customer.company_en}) - ${customer.country}`);
    });
    
    // 验证产品数据
    const products = await prisma.product.findMany({
      where: {
        OR: [
          { sku: "LED-001" },
          { sku: "BAT-002" },
          { sku: "CHG-003" },
          { sku: "CBL-004" },
          { sku: "HUB-005" }
        ]
      }
    });
    
    console.log("\n=== 产品数据 ===");
    console.log(`找到 ${products.length} 个测试产品:`);
    products.forEach(product => {
      console.log(`- ${product.sku}: ${product.name_cn} (${product.name_en}) - ¥${product.unitPrice}`);
    });
    
    // 验证付款条件数据
    const paymentTerms = await prisma.paymentTerm.findMany({
      where: {
        OR: [
          { name: "30%预付，70%见提单副本" },
          { name: "50%预付，50%见提单副本" },
          { name: "100%预付" },
          { name: "信用证付款" }
        ]
      }
    });
    
    console.log("\n=== 付款条件数据 ===");
    console.log(`找到 ${paymentTerms.length} 个测试付款条件:`);
    paymentTerms.forEach((term: any) => {
      console.log(`- ${term.name} (${term.name_en || 'N/A'})`);
    });
    
    console.log("\n=== 验证完成 ===");
  } catch (error) {
    console.error("验证测试数据时出错:", error);
  } finally {
    await prisma.$disconnect();
  }
}

verifyTestData();