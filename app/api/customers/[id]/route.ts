// app/api/customers/[id]/route.ts
import { NextRequest } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// 获取单个客户详情
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // 使用 Prisma 查询客户详情
    const customer = await prisma.customer.findUnique({
      where: { id },
      include: {
        orders: true,
        contacts: true,
      },
    });

    if (!customer) {
      return Response.json(
        { error: '客户不存在' },
        { status: 404 }
      );
    }

    // 转换数据以匹配前端期望的格式
    const formattedCustomer = {
      id: customer.id,
      name: customer.name,
      company_en: customer.company_en || '',
      company_cn: customer.company_cn || '',
      phone: customer.phone || '',
      email: customer.email || '',
      country: customer.country || '',
      address: customer.address || '',
      creditLevel: customer.creditLevel || 'C',
      taxId: customer.taxId || '',
      currency: customer.currency || 'USD',
      language: customer.language || 'en',
      notes: customer.notes || '',
      avatar: (customer as any).avatar || undefined, // 新增字段
      companyLogo: (customer as any).companyLogo || undefined, // 新增字段
      orderCount: customer.orders.length,
      contacts: customer.contacts.map(contact => ({
        id: contact.id,
        firstName: contact.firstName,
        lastName: contact.lastName,
        email: contact.email || '',
        phone: contact.phone || '',
        position: contact.position || '',
        isPrimary: contact.isPrimary,
        createdAt: contact.createdAt,
        updatedAt: contact.updatedAt,
      })),
      createdAt: customer.createdAt,
      updatedAt: customer.updatedAt,
    };

    return Response.json(formattedCustomer);
  } catch (error) {
    console.error('获取客户详情时出错:', error);
    return Response.json(
      { error: '获取客户详情失败' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// 更新客户信息
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, company_en, company_cn, phone, email, country, address, creditLevel, taxId, currency, language, notes, avatar, companyLogo } = body;

    const updateData: any = {
      name,
      company_en: company_en || null,
      company_cn: company_cn || null,
      phone: phone || null,
      email: email || null,
      country: country || null,
      address: address || null,
      creditLevel: creditLevel || null,
      taxId: taxId || null,
      currency: currency || undefined,
      language: language || undefined,
      notes: notes || null,
    };

    // 只有当字段存在时才添加到更新数据中
    if (avatar !== undefined) {
      updateData.avatar = avatar || null;
    }
    
    if (companyLogo !== undefined) {
      updateData.companyLogo = companyLogo || null;
    }

    const updatedCustomer = await prisma.customer.update({
      where: { id },
      data: updateData,
    });

    return Response.json(updatedCustomer);
  } catch (error) {
    console.error('更新客户信息时出错:', error);
    return Response.json(
      { error: '更新客户失败' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// 删除客户
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    await prisma.customer.delete({
      where: { id },
    });

    return Response.json({ message: '客户删除成功' });
  } catch (error) {
    console.error('删除客户时出错:', error);
    return Response.json(
      { error: '删除客户失败' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}