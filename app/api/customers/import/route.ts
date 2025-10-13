// app/api/customers/import/route.ts
import { NextRequest } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// 导入客户数据
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { customers } = body;

    if (!Array.isArray(customers)) {
      return Response.json(
        { error: '无效的数据格式' },
        { status: 400 }
      );
    }

    let importedCount = 0;
    const errors: string[] = [];

    // 处理每个客户数据
    for (const customerData of customers) {
      try {
        // 字段映射：将中文表头映射到API期望的字段名
        const mappedData = {
          id: customerData.id || customerData["ID"] || null,
          name: customerData.name || customerData["客户姓名"] || "",
          company_en: customerData.company_en || customerData["公司名称_EN"] || null,
          company_cn: customerData.company_cn || customerData["公司名称_CN"] || null,
          phone: customerData.phone || customerData["电话"] || null,
          email: customerData.email || customerData["邮箱"] || null,
          country: customerData.country || customerData["国家"] || null,
          address: customerData.address || customerData["地址"] || null,
          creditLevel: customerData.creditLevel || customerData["信用等级"] || null,
          taxId: customerData.taxId || customerData["税号"] || null,
          currency: customerData.currency || customerData["货币"] || "USD",
          language: customerData.language || customerData["语言"] || "en",
          notes: customerData.notes || customerData["备注"] || null,
        };

        // 确保必要的字段存在
        if (!mappedData.name) {
          errors.push(`缺少客户姓名: 客户信息必须包含客户姓名`);
          continue;
        }

        let customer;
        // 如果提供了ID，则尝试更新现有记录
        if (mappedData.id) {
          // 检查是否存在具有该ID的客户
          const existingCustomer = await prisma.customer.findUnique({
            where: { id: mappedData.id }
          });

          if (existingCustomer) {
            // 更新现有客户
            customer = await prisma.customer.update({
              where: { id: mappedData.id },
              data: {
                name: mappedData.name,
                company_en: mappedData.company_en,
                company_cn: mappedData.company_cn,
                phone: mappedData.phone,
                email: mappedData.email,
                country: mappedData.country,
                address: mappedData.address,
                creditLevel: mappedData.creditLevel,
                taxId: mappedData.taxId,
                currency: mappedData.currency,
                language: mappedData.language,
                notes: mappedData.notes,
              }
            });
          } else {
            // 如果ID不存在，则创建新客户（保留ID）
            customer = await prisma.customer.create({
              data: {
                id: mappedData.id,
                name: mappedData.name,
                company_en: mappedData.company_en,
                company_cn: mappedData.company_cn,
                phone: mappedData.phone,
                email: mappedData.email,
                country: mappedData.country,
                address: mappedData.address,
                creditLevel: mappedData.creditLevel,
                taxId: mappedData.taxId,
                currency: mappedData.currency,
                language: mappedData.language,
                notes: mappedData.notes,
              }
            });
          }
        } else {
          // 检查是否已存在相同邮箱的客户
          let existingCustomer = null;
          if (mappedData.email) {
            existingCustomer = await prisma.customer.findFirst({
              where: {
                email: mappedData.email
              }
            });
          }

          if (existingCustomer) {
            // 更新现有客户
            customer = await prisma.customer.update({
              where: { id: existingCustomer.id },
              data: {
                name: mappedData.name,
                company_en: mappedData.company_en,
                company_cn: mappedData.company_cn,
                phone: mappedData.phone,
                country: mappedData.country,
                address: mappedData.address,
                creditLevel: mappedData.creditLevel,
                taxId: mappedData.taxId,
                currency: mappedData.currency,
                language: mappedData.language,
                notes: mappedData.notes,
              }
            });
          } else {
            // 创建新客户
            customer = await prisma.customer.create({
              data: {
                name: mappedData.name,
                company_en: mappedData.company_en,
                company_cn: mappedData.company_cn,
                phone: mappedData.phone,
                email: mappedData.email,
                country: mappedData.country,
                address: mappedData.address,
                creditLevel: mappedData.creditLevel,
                taxId: mappedData.taxId,
                currency: mappedData.currency,
                language: mappedData.language,
                notes: mappedData.notes,
              }
            });
          }
        }
        
        importedCount++;
      } catch (error) {
        console.error('导入单个客户时出错:', error);
        errors.push(`导入客户时出错: ${JSON.stringify(customerData)}`);
      }
    }

    return Response.json({
      importedCount,
      errors: errors.length > 0 ? errors : undefined,
      message: `成功导入 ${importedCount} 个客户`
    });
  } catch (error) {
    console.error('导入客户数据时出错:', error);
    return Response.json(
      { error: '导入客户数据失败' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}