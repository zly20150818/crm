import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET /api/shipping-methods - 获取所有运输方式
export async function GET() {
  try {
    const shippingMethods = await prisma.shippingMethod.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });
    
    // 确保返回UTF-8编码的JSON
    const response = NextResponse.json({ shippingMethods });
    response.headers.set('Content-Type', 'application/json; charset=utf-8');
    return response;
  } catch (error) {
    console.error('获取运输方式时出错:', error);
    return NextResponse.json(
      { error: '获取运输方式失败' },
      { status: 500 }
    );
  }
}

// POST /api/shipping-methods - 创建新的运输方式
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, name_en, description, description_en, isActive } = body;

    // 验证必填字段
    if (!name) {
      return NextResponse.json(
        { error: '运输方式名称是必填项' },
        { status: 400 }
      );
    }

    const shippingMethod = await prisma.shippingMethod.create({
      data: {
        name,
        name_en: name_en || null,
        description: description || '',
        description_en: description_en || null,
        isActive: isActive !== undefined ? isActive : true,
      },
    });

    // 确保返回UTF-8编码的JSON
    const response = NextResponse.json(shippingMethod);
    response.headers.set('Content-Type', 'application/json; charset=utf-8');
    return response;
  } catch (error) {
    console.error('创建运输方式时出错:', error);
    return NextResponse.json(
      { error: '创建运输方式失败' },
      { status: 500 }
    );
  }
}

// PUT /api/shipping-methods?id={id} - 更新运输方式
export async function PUT(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: '缺少运输方式ID' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { name, name_en, description, description_en, isActive } = body;

    // 验证必填字段
    if (!name) {
      return NextResponse.json(
        { error: '运输方式名称是必填项' },
        { status: 400 }
      );
    }

    const shippingMethod = await prisma.shippingMethod.update({
      where: { id },
      data: {
        name,
        name_en: name_en || null,
        description: description || '',
        description_en: description_en || null,
        isActive: isActive !== undefined ? isActive : true,
      },
    });

    // 确保返回UTF-8编码的JSON
    const response = NextResponse.json(shippingMethod);
    response.headers.set('Content-Type', 'application/json; charset=utf-8');
    return response;
  } catch (error) {
    console.error('更新运输方式时出错:', error);
    return NextResponse.json(
      { error: '更新运输方式失败' },
      { status: 500 }
    );
  }
}

// DELETE /api/shipping-methods?id={id} - 删除运输方式
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: '缺少运输方式ID' },
        { status: 400 }
      );
    }

    // 检查是否有报价正在使用这个运输方式
    const quotationCount = await prisma.quotation.count({
      where: {
        shippingMethodId: id,
      },
    });

    if (quotationCount > 0) {
      return NextResponse.json(
        { error: '无法删除正在使用的运输方式' },
        { status: 400 }
      );
    }

    await prisma.shippingMethod.delete({
      where: { id },
    });

    // 确保返回UTF-8编码的JSON
    const response = NextResponse.json({ message: '运输方式删除成功' });
    response.headers.set('Content-Type', 'application/json; charset=utf-8');
    return response;
  } catch (error) {
    console.error('删除运输方式时出错:', error);
    return NextResponse.json(
      { error: '删除运输方式失败' },
      { status: 500 }
    );
  }
}