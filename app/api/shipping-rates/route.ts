import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET /api/shipping-rates - 获取运价列表
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const originPortId = searchParams.get('originPortId');
    const destinationPortId = searchParams.get('destinationPortId');
    const shippingMethodId = searchParams.get('shippingMethodId');
    const containerType = searchParams.get('containerType');

    // 构建查询条件
    const where: any = {
      isActive: true,
      validFrom: {
        lte: new Date()
      },
      validTo: {
        gte: new Date()
      }
    };

    if (originPortId) {
      where.originPortId = originPortId;
    }

    if (destinationPortId) {
      where.destinationPortId = destinationPortId;
    }

    if (shippingMethodId) {
      where.shippingMethodId = shippingMethodId;
    }

    if (containerType) {
      where.containerType = containerType;
    }

    const shippingRates = await prisma.shippingRate.findMany({
      where,
      include: {
        originPort: true,
        destinationPort: true,
        shippingMethod: true
      },
      orderBy: {
        baseRate: 'asc'
      }
    });

    return NextResponse.json({ shippingRates });
  } catch (error) {
    console.error('获取运价列表时出错:', error);
    return NextResponse.json(
      { error: '获取运价列表失败' },
      { status: 500 }
    );
  }
}

// POST /api/shipping-rates - 创建运价
export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    const shippingRate = await prisma.shippingRate.create({
      data: {
        ...body,
        validFrom: new Date(body.validFrom),
        validTo: new Date(body.validTo)
      }
    });

    return NextResponse.json(shippingRate);
  } catch (error) {
    console.error('创建运价时出错:', error);
    return NextResponse.json(
      { error: '创建运价失败' },
      { status: 500 }
    );
  }
}