import { NextRequest } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { serializeArray, normalizeProductArrayFields } from '@/lib/array-fields';
import { CostPriceType } from '@/types/trade';

const prisma = new PrismaClient();

// 获取单个产品详情
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: productId } = await params;
    
    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: {
        category: true,
      },
    });

    if (!product) {
      return Response.json(
        { error: '产品不存在' },
        { status: 404 }
      );
    }

    // 转换数据以匹配前端期望的格式
    const formattedProduct = {
      id: product.id,
      name_en: product.name_en,
      name: product.name,
      categoryId: product.categoryId,
      description_en: product.description_en || '',
      description: product.description || '',
      price: (product as any).costPrice,
      costPriceType: (product as any).costPriceType || CostPriceType.EXCLUDE_TAX,
      unit: product.unit,
      sku: product.sku,
      ...normalizeProductArrayFields(product),
      category: product.category?.name || product.category?.name_en || '未分类', // 必须在最后设置
      weight: product.weight,
      volume: product.volume,
      hsCode: product.hsCode,
      specifications: product.specifications,
      packagingInfo: product.packagingInfo,
      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
    };

    return Response.json(formattedProduct);
  } catch (error) {
    console.error('获取产品详情时出错:', error);
    return Response.json(
      { error: '获取产品详情失败' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// 更新产品信息
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: productId } = await params;
    const body = await request.json();
    const { 
      name_en, 
      name, 
      sku, 
      description_en, 
      description, 
      unitPrice, 
      costPriceType,
      unit, 
      categoryId, 
      isActive, 
      certifications, 
      images,
      weight,
      volume,
      hsCode,
      specifications,
      packagingInfo
    } = body;

    // 验证产品是否存在
    const existingProduct = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!existingProduct) {
      return Response.json(
        { error: '产品不存在' },
        { status: 404 }
      );
    }

    // 更新产品 - 确保成本价以CNY存储
    const updatedProduct = await prisma.product.update({
      where: { id: productId },
      data: {
        name_en,
        name,
        sku,
        description_en: description_en || '',
        description: description || '',
        ...(unitPrice !== undefined && { costPrice: unitPrice || 0 }),
        costPriceType: costPriceType || CostPriceType.EXCLUDE_TAX,
        unit: unit || 'PCS',
        isActive: isActive !== undefined ? isActive : true,
        ...(categoryId && { categoryId }),
        certifications: serializeArray(certifications),
        images: serializeArray(images),
        weight: weight !== undefined ? weight : existingProduct.weight,
        volume: volume !== undefined ? volume : existingProduct.volume,
        hsCode: hsCode !== undefined ? hsCode : existingProduct.hsCode,
        specifications: specifications !== undefined ? specifications : existingProduct.specifications,
        packagingInfo: packagingInfo !== undefined ? packagingInfo : existingProduct.packagingInfo,
      },
      include: {
        category: true,
      },
    });

    // 转换数据以匹配前端期望的格式
    const formattedProduct = {
      id: updatedProduct.id,
      name_en: updatedProduct.name_en,
      name: updatedProduct.name,
      categoryId: updatedProduct.categoryId,
      description_en: updatedProduct.description_en || '',
      description: updatedProduct.description || '',
      price: (updatedProduct as any).costPrice, // 成本价始终以CNY存储
      costPriceType: (updatedProduct as any).costPriceType || CostPriceType.EXCLUDE_TAX,
      unit: updatedProduct.unit,
      sku: updatedProduct.sku,
      ...normalizeProductArrayFields(updatedProduct),
      category: updatedProduct.category?.name || updatedProduct.category?.name_en || '未分类', // 必须在最后设置
      weight: updatedProduct.weight,
      volume: updatedProduct.volume,
      hsCode: updatedProduct.hsCode,
      specifications: updatedProduct.specifications,
      packagingInfo: updatedProduct.packagingInfo,
      createdAt: updatedProduct.createdAt,
      updatedAt: updatedProduct.updatedAt,
    };

    return Response.json(formattedProduct);
  } catch (error: any) {
    console.error('更新产品时出错:', error);
    
    // 处理唯一约束错误
    if (error.code === 'P2002') {
      return Response.json(
        { error: 'SKU已存在，请使用不同的SKU' },
        { status: 400 }
      );
    }
    
    return Response.json(
      { error: '更新产品失败' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// 删除产品
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: productId } = await params;
    
    // 检查产品是否存在
    const existingProduct = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!existingProduct) {
      return Response.json(
        { error: '产品不存在' },
        { status: 404 }
      );
    }

    // 删除产品
    await prisma.product.delete({
      where: { id: productId },
    });

    return Response.json({ message: '产品删除成功' });
  } catch (error) {
    console.error('删除产品时出错:', error);
    return Response.json(
      { error: '删除产品失败' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}