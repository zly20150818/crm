// app/api/products/export/route.ts
import { NextRequest } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// 导出产品数据
export async function GET(request: NextRequest) {
  try {
    const products = await prisma.product.findMany({
      include: {
        category: true,
      },
    });

    // 转换数据为Excel格式
    const exportData = products.map((product: any) => ({
      ID: product.id,
      SKU: product.sku,
      中文名称: product.name_cn,
      英文名称: product.name_en,
      类别: product.category?.name_cn || product.category?.name_en || '',
      中文描述: product.description_cn || '',
      英文描述: product.description_en || '',
      单价: product.unitPrice,
      单位: product.unit || 'PCS', // 确保单位字段有默认值
      重量: product.weight || '',
      体积: product.volume || '',
      HS编码: product.hsCode || '',
      规格: product.specifications || '',
      包装信息: product.packagingInfo || '',
      认证: product.certifications ? product.certifications.join(';') : '',
      是否激活: product.isActive ? '是' : '否',
      创建时间: product.createdAt.toISOString(),
      更新时间: product.updatedAt.toISOString(),
    }));

    return Response.json(exportData);
  } catch (error) {
    console.error('导出产品数据时出错:', error);
    return Response.json(
      { error: '导出产品数据失败' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}