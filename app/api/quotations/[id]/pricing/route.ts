// app/api/quotations/[id]/pricing/route.ts
// 报价定价信息API端点

import { NextRequest } from 'next/server';
import { quotationService } from '@/services/trade/QuotationService';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = await params;
    
    if (!id) {
      return Response.json({ error: '缺少报价ID' }, { status: 400 });
    }
    
    // 计算包含利润的报价信息
    const pricingInfo = await quotationService.calculateQuotationWithProfit(id);
    
    return Response.json(pricingInfo);
  } catch (error: any) {
    console.error('获取报价定价信息时出错:', error);
    console.error('错误详情:', error.message);
    console.error('错误堆栈:', error.stack);
    
    return Response.json({ 
      error: '获取报价定价信息失败', 
      details: error.message 
    }, { status: 500 });
  }
}