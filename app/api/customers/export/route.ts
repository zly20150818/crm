// app/api/customers/export/route.ts
import { NextRequest } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// 导出客户数据
export async function GET(request: NextRequest) {
  try {
    const customers = await prisma.customer.findMany();

    // 转换数据为Excel格式
    const exportData = customers.map((customer: any) => ({
      ID: customer.id,
      客户姓名: customer.name,
      公司名称_EN: customer.company_en || '',
      公司名称_CN: customer.company_cn || '',
      电话: customer.phone || '',
      邮箱: customer.email || '',
      国家: customer.country || '',
      地址: customer.address || '',
      信用等级: customer.creditLevel || '',
      税号: customer.taxId || '',
      货币: customer.currency || 'USD',
      语言: customer.language || 'en',
      备注: customer.notes || '',
      创建时间: customer.createdAt.toISOString(),
      更新时间: customer.updatedAt.toISOString(),
    }));

    return Response.json(exportData);
  } catch (error) {
    console.error('导出客户数据时出错:', error);
    return Response.json(
      { error: '导出客户数据失败' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}