// app/api/customers/route.ts
import { NextRequest } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// 获取客户列表
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    
    const whereClause: any = {};
    
    if (search) {
      whereClause.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { company_en: { contains: search, mode: 'insensitive' } },
        { company_cn: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    const customers = await prisma.customer.findMany({
      where: whereClause,
      include: {
        orders: true,
      },
      skip: (page - 1) * limit,
      take: limit,
    });

    const total = await prisma.customer.count({ where: whereClause });
    
    // 转换数据以匹配前端期望的格式
    const formattedCustomers = customers.map(customer => ({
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
      orderCount: customer.orders.length,
      createdAt: customer.createdAt,
      updatedAt: customer.updatedAt,
    }));

    return Response.json({
      customers: formattedCustomers,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('获取客户列表时出错:', error);
    return Response.json(
      { error: '获取客户列表失败' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// 创建新客户
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, company_en, company_cn, phone, email, country, address, creditLevel, taxId, currency, language, notes } = body;

    const newCustomer = await prisma.customer.create({
      data: {
        name,
        company_en: company_en || null,
        company_cn: company_cn || null,
        phone: phone || null,
        email: email || null,
        country: country || null,
        address: address || null,
        creditLevel: creditLevel || null,
        taxId: taxId || null,
        currency: currency || 'USD', // 确保有默认值
        language: language || 'en',
        notes: notes || null,
      },
    });

    return Response.json(newCustomer);
  } catch (error) {
    console.error('创建客户时出错:', error);
    return Response.json(
      { error: '创建客户失败' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
