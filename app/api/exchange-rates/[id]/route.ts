// app/api/exchange-rates/[id]/route.ts
import { NextRequest } from 'next/server';
import { exchangeRateService } from '@/services/trade/ExchangeRateService';

// 更新汇率
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    const body = await request.json();
    const { rate, isActive } = body;
    
    // 参数验证
    if (rate !== undefined && (typeof rate !== 'number' || rate <= 0)) {
      return Response.json({ error: '汇率必须是正数' }, { status: 400 });
    }
    
    const updatedRate = await exchangeRateService.updateExchangeRate(id, {
      rate,
      isActive
    });
    
    return Response.json(updatedRate);
  } catch (error) {
    console.error('更新汇率时出错:', error);
    return Response.json({ error: '更新汇率失败' }, { status: 500 });
  }
}

// 删除汇率（软删除）
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    
    const deletedRate = await exchangeRateService.deleteExchangeRate(id);
    
    return Response.json({ 
      success: true, 
      message: '汇率删除成功',
      rate: deletedRate 
    });
  } catch (error) {
    console.error('删除汇率时出错:', error);
    return Response.json({ error: '删除汇率失败' }, { status: 500 });
  }
}