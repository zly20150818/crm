// app/api/products/import/route.ts
import { NextRequest } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// 导入产品数据
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { products } = body;

    if (!Array.isArray(products)) {
      return Response.json(
        { error: '无效的数据格式' },
        { status: 400 }
      );
    }

    let importedCount = 0;
    const errors: string[] = [];

    // 处理每个产品数据
    for (const productData of products) {
      try {
        // 字段映射：将中文表头映射到API期望的字段名
        const mappedData = {
          id: productData.id || productData["ID"] || null,
          sku: productData.sku || productData["SKU"] || "",
          name_cn: productData.name_cn || productData["中文名称"] || "",
          name_en: productData.name_en || productData["英文名称"] || "",
          category: productData.category || productData["类别"] || "",
          description_cn: productData.description_cn || productData["中文描述"] || "",
          description_en: productData.description_en || productData["英文描述"] || "",
          unitPrice: parseFloat(productData.unitPrice) || parseFloat(productData["单价"]) || 0,
          unit: productData.unit || productData["单位"] || "PCS",
          weight: parseFloat(productData.weight) || parseFloat(productData["重量"]) || null,
          volume: parseFloat(productData.volume) || parseFloat(productData["体积"]) || null,
          hsCode: productData.hsCode || productData["HS编码"] || null,
          specifications: productData.specifications || productData["规格"] || null,
          packagingInfo: productData.packagingInfo || productData["包装信息"] || null,
          certifications: productData.certifications || productData["认证"] || [],
          isActive: (productData.isActive === '是' || productData["是否激活"] === '是') ? true : 
                   (productData.isActive === '否' || productData["是否激活"] === '否') ? false : true,
        };

        // 确保必要的字段存在
        if (!mappedData.sku) {
          errors.push(`缺少SKU: 产品 "${mappedData.name_cn || mappedData.name_en || '未知产品'}" 必须包含SKU字段`);
          continue;
        }

        // 处理认证字段（如果是字符串则分割）
        if (typeof mappedData.certifications === 'string') {
          mappedData.certifications = mappedData.certifications.split(';').filter(Boolean);
        }

        // 查找类别ID
        let categoryId = null;
        if (mappedData.category) {
          console.log(`正在查找类别: "${mappedData.category}"`);
          const category = await prisma.productCategory.findFirst({
            where: {
              OR: [
                { name_cn: mappedData.category },
                { name_en: mappedData.category },
              ]
            }
          });
          
          if (category) {
            categoryId = category.id;
            console.log(`找到类别: ${category.name_cn} (ID: ${categoryId})`);
          } else {
            console.log(`未找到匹配的类别: "${mappedData.category}"`);
            // 尝试模糊查找
            const fuzzyCategories = await prisma.productCategory.findMany({
              where: {
                OR: [
                  { name_cn: { contains: mappedData.category, mode: 'insensitive' } },
                  { name_en: { contains: mappedData.category, mode: 'insensitive' } },
                ]
              }
            });
            
            if (fuzzyCategories.length > 0) {
              console.log(`模糊匹配到以下类别:`);
              fuzzyCategories.forEach(cat => {
                console.log(`  - ID=${cat.id}, 中文名=${cat.name_cn}, 英文名=${cat.name_en}`);
              });
            }
          }
        } else {
          console.log('产品数据中没有类别信息');
        }

        // 确保单位字段符合数据库规范（必须存储为PCS）
        let unitValue = mappedData.unit;
        if (unitValue && unitValue !== "PCS") {
          // 可以添加日志记录单位值的转换
          console.log(`单位值从 "${unitValue}" 转换为 "PCS"`);
          unitValue = "PCS";
        }

        let product;
        // 如果提供了ID，则尝试更新现有记录
        if (mappedData.id) {
          // 检查是否存在具有该ID的产品
          const existingProduct = await prisma.product.findUnique({
            where: { id: mappedData.id }
          });

          if (existingProduct) {
            // 更新现有产品
            console.log(`更新现有产品 (ID: ${mappedData.id}), 类别ID: ${categoryId}`);
            product = await prisma.product.update({
              where: { id: mappedData.id },
              data: {
                sku: mappedData.sku,
                name_cn: mappedData.name_cn,
                name_en: mappedData.name_en,
                categoryId: categoryId,
                description_cn: mappedData.description_cn,
                description_en: mappedData.description_en,
                unitPrice: mappedData.unitPrice,
                unit: unitValue,
                weight: mappedData.weight,
                volume: mappedData.volume,
                hsCode: mappedData.hsCode,
                specifications: mappedData.specifications,
                packagingInfo: mappedData.packagingInfo,
                certifications: mappedData.certifications,
                isActive: mappedData.isActive,
              }
            });
          } else {
            // 如果ID不存在，则创建新产品（保留ID）
            console.log(`创建新产品 (ID: ${mappedData.id}), 类别ID: ${categoryId}`);
            product = await prisma.product.create({
              data: {
                id: mappedData.id,
                sku: mappedData.sku,
                name_cn: mappedData.name_cn,
                name_en: mappedData.name_en,
                categoryId: categoryId,
                description_cn: mappedData.description_cn,
                description_en: mappedData.description_en,
                unitPrice: mappedData.unitPrice,
                unit: unitValue,
                weight: mappedData.weight,
                volume: mappedData.volume,
                hsCode: mappedData.hsCode,
                specifications: mappedData.specifications,
                packagingInfo: mappedData.packagingInfo,
                certifications: mappedData.certifications,
                isActive: mappedData.isActive,
              }
            });
          }
        } else {
          // 检查是否已存在相同SKU的产品
          const existingProduct = await prisma.product.findUnique({
            where: {
              sku: mappedData.sku
            }
          });

          if (existingProduct) {
            // 更新现有产品
            console.log(`更新现有产品 (SKU: ${mappedData.sku}), 类别ID: ${categoryId}`);
            product = await prisma.product.update({
              where: { sku: mappedData.sku },
              data: {
                name_cn: mappedData.name_cn,
                name_en: mappedData.name_en,
                categoryId: categoryId,
                description_cn: mappedData.description_cn,
                description_en: mappedData.description_en,
                unitPrice: mappedData.unitPrice,
                unit: unitValue,
                weight: mappedData.weight,
                volume: mappedData.volume,
                hsCode: mappedData.hsCode,
                specifications: mappedData.specifications,
                packagingInfo: mappedData.packagingInfo,
                certifications: mappedData.certifications,
                isActive: mappedData.isActive,
              }
            });
          } else {
            // 创建新产品
            console.log(`创建新产品 (SKU: ${mappedData.sku}), 类别ID: ${categoryId}`);
            product = await prisma.product.create({
              data: {
                sku: mappedData.sku,
                name_cn: mappedData.name_cn,
                name_en: mappedData.name_en,
                categoryId: categoryId,
                description_cn: mappedData.description_cn,
                description_en: mappedData.description_en,
                unitPrice: mappedData.unitPrice,
                unit: unitValue,
                weight: mappedData.weight,
                volume: mappedData.volume,
                hsCode: mappedData.hsCode,
                specifications: mappedData.specifications,
                packagingInfo: mappedData.packagingInfo,
                certifications: mappedData.certifications,
                isActive: mappedData.isActive,
              }
            });
          }
        }
        
        importedCount++;
      } catch (error) {
        console.error('导入单个产品时出错:', error);
        errors.push(`导入产品时出错: ${JSON.stringify(productData)}`);
      }
    }

    return Response.json({
      importedCount,
      errors: errors.length > 0 ? errors : undefined,
      message: `成功导入 ${importedCount} 个产品`
    });
  } catch (error) {
    console.error('导入产品数据时出错:', error);
    return Response.json(
      { error: '导入产品数据失败' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}