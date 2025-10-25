// API route to manage profit rates configuration
// 修改导入，使用全局Prisma客户端
import { prisma } from '@/lib/prisma';
import { NextRequest } from 'next/server';
import { TradeTerms } from '@prisma/client';

export async function GET(request: NextRequest) {
  try {
    const profitRates = await prisma.profitRateConfig.findMany({
      orderBy: {
        tradeTerms: 'asc',
      },
    });
    
    return Response.json({ profitRates });
  } catch (error) {
    console.error('获取利润率配置时出错:', error);
    return Response.json({ error: '获取利润率配置失败' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // 参数验证
    if (!body.tradeTerms) {
      return Response.json({ error: '缺少贸易条件' }, { status: 400 });
    }
    
    if (body.rate === undefined || body.rate < 0) {
      return Response.json({ error: '利润率必须大于等于0' }, { status: 400 });
    }
    
    // 检查是否已存在该贸易条件的配置
    const existingConfig = await prisma.profitRateConfig.findUnique({
      where: { tradeTerms: body.tradeTerms as TradeTerms },
    });
    
    let profitRate;
    if (existingConfig) {
      // 更新现有配置
      profitRate = await prisma.profitRateConfig.update({
        where: { id: existingConfig.id },
        data: {
          rate: body.rate,
          description: body.description,
          isActive: body.isActive !== undefined ? body.isActive : true,
        },
      });
    } else {
      // 创建新配置
      profitRate = await prisma.profitRateConfig.create({
        data: {
          tradeTerms: body.tradeTerms as TradeTerms,
          rate: body.rate,
          description: body.description,
          isActive: body.isActive !== undefined ? body.isActive : true,
        },
      });
    }
    
    return Response.json(profitRate);
  } catch (error: any) {
    console.error('创建/更新利润率配置时出错:', error);
    return Response.json({ error: '创建/更新利润率配置失败', details: error.message }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return Response.json({ error: '缺少配置ID' }, { status: 400 });
    }
    
    const body = await request.json();
    
    const updatedProfitRate = await prisma.profitRateConfig.update({
      where: { id },
      data: {
        rate: body.rate,
        description: body.description,
        isActive: body.isActive,
      },
    });
    
    return Response.json(updatedProfitRate);
  } catch (error: any) {
    console.error('更新利润率配置时出错:', error);
    return Response.json({ error: '更新利润率配置失败', details: error.message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return Response.json({ error: '缺少配置ID' }, { status: 400 });
    }
    
    const deletedProfitRate = await prisma.profitRateConfig.delete({
      where: { id },
    });
    
    return Response.json({ success: true, profitRate: deletedProfitRate });
  } catch (error: any) {
    console.error('删除利润率配置时出错:', error);
    return Response.json({ error: '删除利润率配置失败', details: error.message }, { status: 500 });
  }
}