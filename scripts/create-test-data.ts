import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function createTestData() {
  try {
    // 创建两个测试客户
    const customer1 = await prisma.customer.create({
      data: {
        name: "ABC国际贸易公司",
        company_cn: "ABC国际贸易公司",
        company_en: "ABC International Trading Co.",
        country: "US",
        creditLevel: "A",
        currency: "USD",
        email: "contact@abc-trading.com",
        phone: "+1-234-567-8900",
      },
    });

    const customer2 = await prisma.customer.create({
      data: {
        name: "XYZ全球采购集团",
        company_cn: "XYZ全球采购集团",
        company_en: "XYZ Global Procurement Group",
        country: "DE",
        creditLevel: "AA",
        currency: "EUR",
        email: "info@xyz-procurement.de",
        phone: "+49-123-456-7890",
      },
    });

    console.log("创建客户成功:", customer1.name, customer2.name);

    // 先查找或创建产品类别
    let electronicComponentsCategory = await prisma.productCategory.findFirst({
      where: { name_cn: "电子元件" }
    });

    if (!electronicComponentsCategory) {
      electronicComponentsCategory = await prisma.productCategory.create({
        data: {
          name_cn: "电子元件",
          name_en: "Electronic Components",
          description: "各种电子元件产品"
        }
      });
    }

    let electronicAccessoriesCategory = await prisma.productCategory.findFirst({
      where: { name_cn: "电子配件" }
    });

    if (!electronicAccessoriesCategory) {
      electronicAccessoriesCategory = await prisma.productCategory.create({
        data: {
          name_cn: "电子配件",
          name_en: "Electronic Accessories",
          description: "各种电子配件产品"
        }
      });
    }

    // 创建两个测试产品
    const product1 = await prisma.product.create({
      data: {
        sku: "LED-001",
        name_cn: "高亮度LED芯片",
        name_en: "High Brightness LED Chips",
        description_cn: "适用于各种照明设备的高亮度LED芯片",
        description_en: "High brightness LED chips suitable for various lighting equipment",
        unitPrice: 0.25,
        unit: "PCS",
        weight: 0.001,
        volume: 0.001,
        hsCode: "8541.40.00",
        isActive: true,
        categoryId: electronicComponentsCategory.id
      },
    });

    const product2 = await prisma.product.create({
      data: {
        sku: "USB-001",
        name_cn: "USB-C数据线 1米",
        name_en: "USB-C Cable 1 Meter",
        description_cn: "支持快充技术的高质量USB-C数据线",
        description_en: "High-quality USB-C cable supporting fast charging technology",
        unitPrice: 5.99,
        unit: "PCS",
        weight: 0.05,
        volume: 0.005,
        hsCode: "8473.30.00",
        isActive: true,
        categoryId: electronicAccessoriesCategory.id
      },
    });

    console.log("创建产品成功:", product1.name_cn, product2.name_cn);

    // 创建常用的付款条件
    const paymentTermNames = ["电汇", "信用证", "付款交单", "承兑交单"];
    
    for (const termName of paymentTermNames) {
      const existingTerm = await prisma.paymentTerm.findFirst({
        where: { name: termName }
      });
      
      if (!existingTerm) {
        let termData;
        switch (termName) {
          case "电汇":
            termData = {
              name: "电汇",
              name_en: "T/T",
              abbreviation: "T/T",
              description: "30%预付，70%见提单副本",
              description_en: "30% Advance, 70% against copy of B/L",
              isActive: true
            };
            break;
          case "信用证":
            termData = {
              name: "信用证",
              name_en: "L/C",
              abbreviation: "L/C",
              description: "不可撤销信用证，即期付款",
              description_en: "Irrevocable Letter of Credit, at sight",
              isActive: true
            };
            break;
          case "付款交单":
            termData = {
              name: "付款交单",
              name_en: "D/P",
              abbreviation: "D/P",
              description: "付款交单，见单付款",
              description_en: "Documents against Payment, payment against documents",
              isActive: true
            };
            break;
          case "承兑交单":
            termData = {
              name: "承兑交单",
              name_en: "D/A",
              abbreviation: "D/A",
              description: "承兑交单，见单承兑",
              description_en: "Documents against Acceptance, acceptance against documents",
              isActive: true
            };
            break;
        }
        
        if (termData) {
          const paymentTerm = await prisma.paymentTerm.create({
            data: termData
          });
          console.log("创建付款条件成功:", paymentTerm.name);
        }
      } else {
        console.log("付款条件已存在:", termName);
      }
    }

    console.log("所有测试数据创建完成！");
  } catch (error) {
    console.error("创建测试数据时出错:", error);
  } finally {
    await prisma.$disconnect();
  }
}

createTestData();