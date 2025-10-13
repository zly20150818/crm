// app/api/products/categories/import/route.ts
import { NextRequest } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// 导入产品分类
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { categories } = body;

    if (!Array.isArray(categories)) {
      return Response.json(
        { error: '无效的数据格式' },
        { status: 400 }
      );
    }

    let importedCount = 0;
    const errors: string[] = [];

    // 处理每个分类数据
    for (const categoryData of categories) {
      try {
        // 字段映射：将中文表头映射到API期望的字段名
        const mappedData = {
          id: categoryData.id || categoryData["ID"] || null,
          name_cn: categoryData.name_cn || categoryData["中文名称"] || "",
          name_en: categoryData.name_en || categoryData["英文名称"] || null,
          description: categoryData.description || categoryData["描述"] || null,
        };

        // 确保必要的字段存在
        if (!mappedData.name_cn) {
          errors.push(`缺少中文名称: ${JSON.stringify(categoryData)}`);
          continue;
        }

        let category;
        // 如果提供了ID，则尝试更新现有记录
        if (mappedData.id) {
          // 检查是否存在具有该ID的分类
          const existingCategory = await prisma.productCategory.findUnique({
            where: { id: mappedData.id }
          });

          if (existingCategory) {
            // 更新现有分类
            category = await prisma.productCategory.update({
              where: { id: mappedData.id },
              data: {
                name_cn: mappedData.name_cn,
                name_en: mappedData.name_en || null,
                description: mappedData.description || null,
              }
            });
          } else {
            // 如果ID不存在，则创建新分类（保留ID）
            category = await prisma.productCategory.create({
              data: {
                id: mappedData.id,
                name_cn: mappedData.name_cn,
                name_en: mappedData.name_en || null,
                description: mappedData.description || null,
              }
            });
          }
        } else {
          // 检查是否已存在相同中文名称的分类
          const existingCategory = await prisma.productCategory.findFirst({
            where: {
              name_cn: mappedData.name_cn
            }
          });

          if (existingCategory) {
            // 更新现有分类
            category = await prisma.productCategory.update({
              where: { id: existingCategory.id },
              data: {
                name_en: mappedData.name_en || null,
                description: mappedData.description || null,
              }
            });
          } else {
            // 创建新分类
            category = await prisma.productCategory.create({
              data: {
                name_cn: mappedData.name_cn,
                name_en: mappedData.name_en || null,
                description: mappedData.description || null,
              }
            });
          }
        }
        
        importedCount++;
      } catch (error) {
        console.error('导入单个分类时出错:', error);
        errors.push(`导入分类时出错: ${JSON.stringify(categoryData)}`);
      }
    }

    return Response.json({
      importedCount,
      errors: errors.length > 0 ? errors : undefined,
      message: `成功导入 ${importedCount} 个分类`
    });
  } catch (error) {
    console.error('导入产品分类时出错:', error);
    return Response.json(
      { error: '导入产品分类失败' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}