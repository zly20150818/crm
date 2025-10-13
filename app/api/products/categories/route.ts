// app/api/products/categories/route.ts
import { NextRequest } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// 获取产品类别列表
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');

    const whereClause: any = {};
    
    if (search) {
      whereClause.OR = [
        { name_cn: { contains: search, mode: 'insensitive' } },
        { name_en: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const categories = await prisma.productCategory.findMany({
      where: whereClause,
      include: {
        products: true,
      },
    });

    // 转换数据以匹配前端期望的格式
    const formattedCategories = categories.map((category: any) => ({
      id: category.id,
      // 为了前端兼容，额外返回 name = name_cn
      name: category.name_cn,
      name_cn: category.name_cn,
      name_en: category.name_en || null,
      description: category.description || '',
      productCount: category.products.length,
      createdAt: category.createdAt,
      updatedAt: category.updatedAt,
    }));

    return Response.json(formattedCategories);
  } catch (error) {
    console.error('获取产品类别列表时出错:', error);
    return Response.json(
      { error: '获取产品类别列表失败' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// 创建新的产品类别
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name_cn, name_en, description } = body;

    const newCategory = await prisma.productCategory.create({
      data: {
        name_cn,
        name_en: name_en || null,
        description: description || '',
      },
    });

    return Response.json(newCategory);
  } catch (error) {
    console.error('创建产品类别时出错:', error);
    return Response.json(
      { error: '创建产品类别失败' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// 更新产品类别
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, name_cn, name_en, description } = body;

    // 检查分类是否存在
    const existingCategory = await prisma.productCategory.findUnique({
      where: { id }
    });

    if (!existingCategory) {
      return Response.json(
        { error: '产品类别不存在' },
        { status: 404 }
      );
    }

    const updatedCategory = await prisma.productCategory.update({
      where: { id },
      data: {
        name_cn,
        name_en: name_en || null,
        description: description || '',
      },
    });

    return Response.json(updatedCategory);
  } catch (error) {
    console.error('更新产品类别时出错:', error);
    return Response.json(
      { error: '更新产品类别失败' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// 删除产品类别
export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    const { id } = body;

    // 检查分类是否存在
    const existingCategory = await prisma.productCategory.findUnique({
      where: { id },
      include: { products: true }
    });

    if (!existingCategory) {
      return Response.json(
        { error: '产品类别不存在' },
        { status: 404 }
      );
    }

    // 检查是否有产品关联到此分类
    if (existingCategory.products.length > 0) {
      return Response.json(
        { error: '无法删除有关联产品的分类' },
        { status: 400 }
      );
    }

    // 执行删除
    await prisma.productCategory.delete({
      where: { id }
    });

    return Response.json({ message: '产品类别删除成功' });
  } catch (error) {
    console.error('删除产品类别时出错:', error);
    return Response.json(
      { error: '删除产品类别失败' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}