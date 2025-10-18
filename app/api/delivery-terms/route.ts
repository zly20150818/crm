import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET /api/delivery-terms - 获取所有交货条件
export async function GET() {
  try {
    const deliveryTerms = await prisma.deliveryTerm.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });
    
    // 确保返回UTF-8编码的JSON
    const response = NextResponse.json({ deliveryTerms });
    response.headers.set('Content-Type', 'application/json; charset=utf-8');
    return response;
  } catch (error) {
    console.error('获取交货条件时出错:', error);
    return NextResponse.json(
      { error: '获取交货条件失败' },
      { status: 500 }
    );
  }
}

// POST /api/delivery-terms - 创建新的交货条件
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, name_en, description, description_en, isActive } = body;

    // 验证必填字段
    if (!name) {
      return NextResponse.json(
        { error: '交货条件名称是必填项' },
        { status: 400 }
      );
    }

    const deliveryTerm = await prisma.deliveryTerm.create({
      data: {
        name,
        name_en: name_en || null,
        description: description || '',
        description_en: description_en || null,
        isActive: isActive !== undefined ? isActive : true,
      },
    });

    // 确保返回UTF-8编码的JSON
    const response = NextResponse.json(deliveryTerm);
    response.headers.set('Content-Type', 'application/json; charset=utf-8');
    return response;
  } catch (error) {
    console.error('创建交货条件时出错:', error);
    return NextResponse.json(
      { error: '创建交货条件失败' },
      { status: 500 }
    );
  }
}

// PUT /api/delivery-terms?id={id} - 更新交货条件
export async function PUT(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: '缺少交货条件ID' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { name, name_en, description, description_en, isActive } = body;

    // 验证必填字段
    if (!name) {
      return NextResponse.json(
        { error: '交货条件名称是必填项' },
        { status: 400 }
      );
    }

    const deliveryTerm = await prisma.deliveryTerm.update({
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
    const response = NextResponse.json(deliveryTerm);
    response.headers.set('Content-Type', 'application/json; charset=utf-8');
    return response;
  } catch (error) {
    console.error('更新交货条件时出错:', error);
    return NextResponse.json(
      { error: '更新交货条件失败' },
      { status: 500 }
    );
  }
}

// DELETE /api/delivery-terms?id={id} - 删除交货条件
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: '缺少交货条件ID' },
        { status: 400 }
      );
    }

    // 检查是否有报价正在使用这个交货条件
    const quotationCount = await prisma.quotation.count({
      where: {
        deliveryTermId: id,
      },
    });

    if (quotationCount > 0) {
      return NextResponse.json(
        { error: '无法删除正在使用的交货条件' },
        { status: 400 }
      );
    }

    await prisma.deliveryTerm.delete({
      where: { id },
    });

    // 确保返回UTF-8编码的JSON
    const response = NextResponse.json({ message: '交货条件删除成功' });
    response.headers.set('Content-Type', 'application/json; charset=utf-8');
    return response;
  } catch (error) {
    console.error('删除交货条件时出错:', error);
    return NextResponse.json(
      { error: '删除交货条件失败' },
      { status: 500 }
    );
  }
}