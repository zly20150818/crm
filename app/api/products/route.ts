// app/api/products/route.ts
import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { serializeArray, normalizeProductArrayFields } from '@/lib/array-fields';
import { CostPriceType } from '@/types/trade';

// 获取产品列表
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const search = searchParams.get('search');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    
    console.log('API called with params:', { category, search, page, limit });
    
    const whereClause: any = {};
    
    // 处理类别筛选
    if (category && category !== '全部') {
      // 先查找类别ID（支持按中文或英文名匹配）
      const categoryRecord = await prisma.productCategory.findFirst({
        where: {
          OR: [
            { name: category },
            { name_en: category },
          ]
        }
      });
      
      if (categoryRecord) {
        whereClause.categoryId = categoryRecord.id;
      }
    }
    
    // 处理搜索
    if (search) {
      whereClause.OR = [
        { name_en: { contains: search, mode: 'insensitive' } },
        { name: { contains: search, mode: 'insensitive' } },
        { description_en: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { sku: { contains: search, mode: 'insensitive' } },
      ];
    }

    const products = await prisma.product.findMany({
      where: whereClause,
      include: {
        category: true,
      },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: [
        {
          createdAt: 'desc' // 按创建时间倒序排列
        },
        {
          id: 'asc' // 如果创建时间相同，按ID升序排列
        }
      ]
    });

    const total = await prisma.product.count({ where: whereClause });
    
    // 转换数据以匹配前端期望的格式
    const formattedProducts = products.map((product: any) => ({
      id: product.id,
      name_en: product.name_en,
      name: product.name,
      description_en: product.description_en || '',
      description: product.description || '',
      costPrice: (product as any).costPrice,
      costPriceType: (product as any).costPriceType || CostPriceType.EXCLUDE_TAX,
      minInvestment: (product as any).costPrice, // 假设最低投资是单价
      riskLevel: '中', // 从PostgreSQL数据中没有这个字段，暂时设为默认值
      status: product.isActive ? '活跃' : '不活跃',
      clients: 0, // 从PostgreSQL数据中没有这个字段，暂时设为0
      totalInvested: (product as any).costPrice * 10, // 临时计算
      performance: 7.5, // 从PostgreSQL数据中没有这个字段，暂时设为默认值
      ...normalizeProductArrayFields(product), // 处理数组字段
      unit: product.unit,
      sku: product.sku,
      category: product.category?.name || product.category?.name_en || '未分类', // 必须在最后设置，避免被normalizeProductArrayFields覆盖
      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
    }));

    return Response.json({
      products: formattedProducts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('获取产品列表时出错:', error);
    return Response.json(
      { error: '获取产品列表失败' },
      { status: 500 }
    );
  }
}

// 创建新产品
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      name_en, 
      name, 
      sku, 
      description_en, 
      description, 
      unitPrice, 
      costPrice,
      costPriceType,
      unit, 
      categoryId, 
      isActive, 
      certifications,
      weight,
      volume,
      hsCode,
      specifications,
      packagingInfo
    } = body;

    // 验证必填字段
    if (!name_en || !name || !sku) {
      return Response.json(
        { error: '产品名称(中英文)和SKU为必填字段' },
        { status: 400 }
      );
    }

    const newProduct: any = await prisma.product.create({
      data: {
        name_en,
        name,
        sku,
        description_en: description_en || '',
        description: description || '',
        costPrice: costPrice || unitPrice || 0,
        costPriceType: costPriceType || CostPriceType.EXCLUDE_TAX,
        unit: unit || 'PCS',
        isActive: isActive !== undefined ? isActive : true,
        ...(categoryId && { categoryId }),
        certifications: serializeArray(certifications),
        weight: weight || null,
        volume: volume || null,
        hsCode: hsCode || null,
        specifications: specifications || null,
        packagingInfo: packagingInfo || null,
      },
      include: {
        category: true,
      },
    });

    // 转换数据以匹配前端期望的格式
    const formattedProduct = {
      id: newProduct.id,
      name_en: newProduct.name_en,
      name: newProduct.name,
      description_en: newProduct.description_en || '',
      description: newProduct.description || '',
      costPrice: (newProduct as any).costPrice,
      costPriceType: (newProduct as any).costPriceType || CostPriceType.EXCLUDE_TAX,
      minInvestment: (newProduct as any).costPrice,
      riskLevel: '中',
      status: newProduct.isActive ? '活跃' : '不活跃',
      clients: 0,
      totalInvested: (newProduct as any).costPrice * 10,
      performance: 7.5,
      ...normalizeProductArrayFields(newProduct),
      unit: newProduct.unit,
      sku: newProduct.sku,
      category: newProduct.category?.name || '未分类', // 必须在最后设置，避免被normalizeProductArrayFields覆盖
      weight: newProduct.weight,
      volume: newProduct.volume,
      hsCode: newProduct.hsCode,
      specifications: newProduct.specifications,
      packagingInfo: newProduct.packagingInfo,
      createdAt: newProduct.createdAt,
      updatedAt: newProduct.updatedAt,
    };

    return Response.json(formattedProduct);
  } catch (error: any) {
    console.error('创建产品时出错:', error);
    
    // 处理唯一约束错误
    if (error.code === 'P2002') {
      return Response.json(
        { error: 'SKU已存在，请使用不同的SKU' },
        { status: 400 }
      );
    }
    
    return Response.json(
      { error: '创建产品失败' },
      { status: 500 }
    );
  }
}