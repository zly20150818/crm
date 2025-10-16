// API route to seed test data for quotations
import { NextRequest } from 'next/server';
import { PrismaClient, ProductUnit } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    // 创建测试客户
    const testCustomers = [
      {
        name: "美国电子贸易公司",
        company_cn: "美国电子贸易公司",
        company_en: "US Electronics Trading Co.",
        country: "US",
        email: "contact@uselectronics.com",
        phone: "+1-555-0123",
        creditLevel: "A",
        currency: "USD",
        address: "123 Main St, New York, NY 10001"
      },
      {
        name: "德国工业设备有限公司",
        company_cn: "德国工业设备有限公司",
        company_en: "German Industrial Equipment GmbH",
        country: "DE",
        email: "info@gie-gmbh.de",
        phone: "+49-30-12345678",
        creditLevel: "AA",
        currency: "EUR",
        address: "Industriestr. 45, 80331 München, Germany"
      },
      {
        name: "日本综合商社",
        company_cn: "日本综合商社",
        company_en: "Japan Trading Corporation",
        country: "JP",
        email: "sales@jtc.co.jp",
        phone: "+81-3-1234-5678",
        creditLevel: "AAA",
        currency: "JPY",
        address: "1-1-1 Marunouchi, Chiyoda-ku, Tokyo 100-0005"
      }
    ];

    // 创建测试产品（使用唯一的SKU）
    const timestamp = Date.now();
    const testProducts = [
      {
        sku: `LED-001-${timestamp}`,
        name_cn: "高亮度LED灯珠",
        name_en: "High Brightness LED Chips",
        unitPrice: 0.25,
        weight: 0.001,
        volume: 0.000001,
        unit: ProductUnit.PCS,
        description_cn: "高亮度LED灯珠，适用于各种照明设备",
        description_en: "High brightness LED chips suitable for various lighting equipment"
      },
      {
        sku: `BAT-002-${timestamp}`,
        name_cn: "锂电池组 3.7V 2000mAh",
        name_en: "Lithium Battery Pack 3.7V 2000mAh",
        unitPrice: 8.5,
        weight: 0.05,
        volume: 0.0001,
        unit: ProductUnit.PCS,
        description_cn: "可充电锂电池组，容量2000毫安时",
        description_en: "Rechargeable lithium battery pack with 2000mAh capacity"
      },
      {
        sku: `CHG-003-${timestamp}`,
        name_cn: "USB充电器 5V/2A",
        name_en: "USB Charger 5V/2A",
        unitPrice: 3.2,
        weight: 0.1,
        volume: 0.0002,
        unit: ProductUnit.PCS,
        description_cn: "双口USB充电器，支持快充技术",
        description_en: "Dual-port USB charger with fast charging technology"
      },
      {
        sku: `CBL-004-${timestamp}`,
        name_cn: "USB-C数据线 1米",
        name_en: "USB-C Cable 1 Meter",
        unitPrice: 2.8,
        weight: 0.02,
        volume: 0.00005,
        unit: ProductUnit.PCS,
        description_cn: "高质量USB-C数据线，支持快速数据传输",
        description_en: "High-quality USB-C cable supporting fast data transfer"
      },
      {
        sku: `HUB-005-${timestamp}`,
        name_cn: "USB集线器 4口",
        name_en: "USB Hub 4 Ports",
        unitPrice: 12.5,
        weight: 0.2,
        volume: 0.0005,
        unit: ProductUnit.PCS,
        description_cn: "4口USB集线器，支持USB 3.0标准",
        description_en: "4-port USB hub supporting USB 3.0 standard"
      }
    ];

    // 创建测试付款条件
    const testPaymentTerms = [
      {
        name: "30%预付，70%见提单副本",
        name_en: "30% advance, 70% against copy of B/L",
        description: "签订合同后支付30%预付款，发货后凭提单副本支付剩余70%",
        description_en: "30% advance payment after contract signing, 70% against copy of B/L after shipment",
        isActive: true
      },
      {
        name: "50%预付，50%见提单副本",
        name_en: "50% advance, 50% against copy of B/L",
        description: "签订合同后支付50%预付款，发货后凭提单副本支付剩余50%",
        description_en: "50% advance payment after contract signing, 50% against copy of B/L after shipment",
        isActive: true
      },
      {
        name: "100%预付",
        name_en: "100% advance payment",
        description: "签订合同后一次性支付全部款项",
        description_en: "Full payment in advance after contract signing",
        isActive: true
      },
      {
        name: "信用证付款",
        name_en: "Letter of Credit",
        description: "通过银行信用证方式付款",
        description_en: "Payment via Letter of Credit through bank",
        isActive: true
      }
    ];

    // 检查是否已存在测试数据
    const existingCustomers = await prisma.customer.findMany({
      where: {
        OR: testCustomers.map(customer => ({ name: customer.name }))
      }
    });

    // 检查产品（通过时间戳识别测试产品）
    const existingTestProducts = await prisma.product.findMany({
      where: {
        sku: {
          contains: `-${timestamp}`
        }
      }
    });

    const existingPaymentTerms = await prisma.paymentTerm.findMany({
      where: {
        OR: testPaymentTerms.map(term => ({ name: term.name }))
      }
    });

    // 如果不存在测试数据，则创建
    let customersCreated = 0;
    if (existingCustomers.length === 0) {
      const result = await prisma.customer.createMany({
        data: testCustomers,
        skipDuplicates: true
      });
      customersCreated = result.count;
      console.log(`Created ${customersCreated} test customers`);
    } else {
      console.log(`Found ${existingCustomers.length} existing customers`);
    }

    let productsCreated = 0;
    if (existingTestProducts.length === 0) {
      const result = await prisma.product.createMany({
        data: testProducts,
        skipDuplicates: true
      });
      productsCreated = result.count;
      console.log(`Created ${productsCreated} test products`);
    } else {
      console.log(`Found ${existingTestProducts.length} existing test products`);
    }

    let paymentTermsCreated = 0;
    if (existingPaymentTerms.length === 0) {
      // 逐个创建付款条件，因为createMany不支持关系字段
      for (const term of testPaymentTerms) {
        await prisma.paymentTerm.create({
          data: term
        });
      }
      const allPaymentTerms = await prisma.paymentTerm.findMany({
        where: {
          OR: testPaymentTerms.map(term => ({ name: term.name }))
        }
      });
      paymentTermsCreated = allPaymentTerms.length;
      console.log(`Created ${paymentTermsCreated} test payment terms`);
    } else {
      console.log(`Found ${existingPaymentTerms.length} existing payment terms`);
    }

    return Response.json({ 
      message: "Test data seeded successfully",
      customers: existingCustomers.length > 0 ? existingCustomers : await prisma.customer.findMany({
        where: {
          OR: testCustomers.map(customer => ({ name: customer.name }))
        }
      }),
      products: existingTestProducts.length > 0 ? existingTestProducts : await prisma.product.findMany({
        where: {
          sku: {
            contains: `-${timestamp}`
          }
        }
      }),
      paymentTerms: existingPaymentTerms.length > 0 ? existingPaymentTerms : await prisma.paymentTerm.findMany({
        where: {
          OR: testPaymentTerms.map(term => ({ name: term.name }))
        }
      })
    });
  } catch (error) {
    console.error('Error seeding test data:', error);
    return Response.json({ error: 'Failed to seed test data' }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}