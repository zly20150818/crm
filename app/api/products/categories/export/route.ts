// app/api/products/categories/export/route.ts
import { NextRequest } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// 导出产品分类
export async function GET(request: NextRequest) {
  try {
    const categories = await prisma.productCategory.findMany({
      include: {
        products: true,
      },
    });

    // 转换数据为Excel格式
    const exportData = categories.map((category: any) => ({
      id: category.id,
      name_cn: category.name_cn,
      name_en: category.name_en || '',
      description: category.description || '',
      productCount: category.products.length,
      createdAt: category.createdAt.toISOString(),
      updatedAt: category.updatedAt.toISOString(),
    }));

    return Response.json(exportData);
  } catch (error) {
    console.error('导出产品分类时出错:', error);
    return Response.json(
      { error: '导出产品分类失败' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}