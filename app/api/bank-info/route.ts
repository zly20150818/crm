import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET /api/bank-info - 获取所有银行信息
export async function GET() {
  try {
    const bankInfoList = await prisma.bankInfo.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });
    
    // 确保返回UTF-8编码的JSON
    const response = NextResponse.json({ bankInfoList });
    response.headers.set('Content-Type', 'application/json; charset=utf-8');
    return response;
  } catch (error) {
    console.error('获取银行信息时出错:', error);
    return NextResponse.json(
      { error: '获取银行信息失败' },
      { status: 500 }
    );
  }
}

// POST /api/bank-info - 创建新的银行信息
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, name_en, address, address_en, swiftCode, beneficiaryName, beneficiaryName_en, accountNumber, phoneNumber, beneficiaryAddress, beneficiaryAddress_en, isActive } = body;

    // 验证必填字段
    if (!name || !address || !swiftCode || !beneficiaryName || !accountNumber) {
      return NextResponse.json(
        { error: '银行名称、地址、SWIFT代码、受益人姓名和账户号码是必填项' },
        { status: 400 }
      );
    }

    const bankInfo = await prisma.bankInfo.create({
      data: {
        name,
        name_en: name_en || null,
        address,
        address_en: address_en || null,
        swiftCode,
        beneficiaryName,
        beneficiaryName_en: beneficiaryName_en || null,
        accountNumber,
        phoneNumber: phoneNumber || null,
        beneficiaryAddress: beneficiaryAddress || null,
        beneficiaryAddress_en: beneficiaryAddress_en || null,
        isActive: isActive !== undefined ? isActive : true,
      },
    });

    // 确保返回UTF-8编码的JSON
    const response = NextResponse.json(bankInfo);
    response.headers.set('Content-Type', 'application/json; charset=utf-8');
    return response;
  } catch (error) {
    console.error('创建银行信息时出错:', error);
    return NextResponse.json(
      { error: '创建银行信息失败' },
      { status: 500 }
    );
  }
}

// PUT /api/bank-info?id={id} - 更新银行信息
export async function PUT(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: '缺少银行信息ID' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { name, name_en, address, address_en, swiftCode, beneficiaryName, beneficiaryName_en, accountNumber, phoneNumber, beneficiaryAddress, beneficiaryAddress_en, isActive } = body;

    // 验证必填字段
    if (!name || !address || !swiftCode || !beneficiaryName || !accountNumber) {
      return NextResponse.json(
        { error: '银行名称、地址、SWIFT代码、受益人姓名和账户号码是必填项' },
        { status: 400 }
      );
    }

    const bankInfo = await prisma.bankInfo.update({
      where: { id },
      data: {
        name,
        name_en: name_en || null,
        address,
        address_en: address_en || null,
        swiftCode,
        beneficiaryName,
        beneficiaryName_en: beneficiaryName_en || null,
        accountNumber,
        phoneNumber: phoneNumber || null,
        beneficiaryAddress: beneficiaryAddress || null,
        beneficiaryAddress_en: beneficiaryAddress_en || null,
        isActive: isActive !== undefined ? isActive : true,
      },
    });

    // 确保返回UTF-8编码的JSON
    const response = NextResponse.json(bankInfo);
    response.headers.set('Content-Type', 'application/json; charset=utf-8');
    return response;
  } catch (error) {
    console.error('更新银行信息时出错:', error);
    return NextResponse.json(
      { error: '更新银行信息失败' },
      { status: 500 }
    );
  }
}

// DELETE /api/bank-info?id={id} - 删除银行信息
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: '缺少银行信息ID' },
        { status: 400 }
      );
    }

    // 检查是否有报价正在使用这个银行信息
    const quotationCount = await prisma.quotation.count({
      where: {
        bankInfoId: id,
      },
    });

    if (quotationCount > 0) {
      return NextResponse.json(
        { error: '无法删除正在使用的银行信息' },
        { status: 400 }
      );
    }

    await prisma.bankInfo.delete({
      where: { id },
    });

    // 确保返回UTF-8编码的JSON
    const response = NextResponse.json({ message: '银行信息删除成功' });
    response.headers.set('Content-Type', 'application/json; charset=utf-8');
    return response;
  } catch (error) {
    console.error('删除银行信息时出错:', error);
    return NextResponse.json(
      { error: '删除银行信息失败' },
      { status: 500 }
    );
  }
}