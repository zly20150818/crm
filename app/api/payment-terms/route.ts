import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET /api/payment-terms - 获取所有付款条件
export async function GET() {
  try {
    const paymentTerms = await prisma.paymentTerm.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });
    
    // 确保返回UTF-8编码的JSON
    const response = NextResponse.json({ paymentTerms });
    response.headers.set('Content-Type', 'application/json; charset=utf-8');
    return response;
  } catch (error) {
    console.error('获取付款条件时出错:', error);
    return NextResponse.json(
      { error: '获取付款条件失败' },
      { status: 500 }
    );
  }
}

// POST /api/payment-terms - 创建新的付款条件
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, name_en, description, description_en, abbreviation, isActive } = body;

    // 验证必填字段
    if (!name) {
      return NextResponse.json(
        { error: '付款条件名称是必填项' },
        { status: 400 }
      );
    }

    const paymentTerm = await prisma.paymentTerm.create({
      data: {
        name,
        name_en: name_en || null,
        description: description || '',
        description_en: description_en || null,
        abbreviation: abbreviation || null,
        isActive: isActive !== undefined ? isActive : true,
      },
    });

    // 确保返回UTF-8编码的JSON
    const response = NextResponse.json(paymentTerm);
    response.headers.set('Content-Type', 'application/json; charset=utf-8');
    return response;
  } catch (error) {
    console.error('创建付款条件时出错:', error);
    return NextResponse.json(
      { error: '创建付款条件失败' },
      { status: 500 }
    );
  }
}

// PUT /api/payment-terms?id={id} - 更新付款条件
export async function PUT(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: '缺少付款条件ID' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { name, name_en, description, description_en, abbreviation, isActive } = body;

    // 验证必填字段
    if (!name) {
      return NextResponse.json(
        { error: '付款条件名称是必填项' },
        { status: 400 }
      );
    }

    const paymentTerm = await prisma.paymentTerm.update({
      where: { id },
      data: {
        name,
        name_en: name_en || null,
        description: description || '',
        description_en: description_en || null,
        abbreviation: abbreviation || null,
        isActive: isActive !== undefined ? isActive : true,
      },
    });

    // 确保返回UTF-8编码的JSON
    const response = NextResponse.json(paymentTerm);
    response.headers.set('Content-Type', 'application/json; charset=utf-8');
    return response;
  } catch (error) {
    console.error('更新付款条件时出错:', error);
    return NextResponse.json(
      { error: '更新付款条件失败' },
      { status: 500 }
    );
  }
}

// DELETE /api/payment-terms?id={id} - 删除付款条件
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: '缺少付款条件ID' },
        { status: 400 }
      );
    }

    // 检查是否有报价正在使用这个付款条件
    const quotationCount = await prisma.quotation.count({
      where: {
        paymentTermId: id,
      },
    });

    if (quotationCount > 0) {
      return NextResponse.json(
        { error: '无法删除正在使用的付款条件' },
        { status: 400 }
      );
    }

    await prisma.paymentTerm.delete({
      where: { id },
    });

    // 确保返回UTF-8编码的JSON
    const response = NextResponse.json({ message: '付款条件删除成功' });
    response.headers.set('Content-Type', 'application/json; charset=utf-8');
    return response;
  } catch (error) {
    console.error('删除付款条件时出错:', error);
    return NextResponse.json(
      { error: '删除付款条件失败' },
      { status: 500 }
    );
  }
}