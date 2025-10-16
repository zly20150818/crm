// app/api/quotations/[id]/convert-currency/route.ts
import { NextRequest } from 'next/server';
import { quotationService } from '@/services/trade/QuotationService';

// 转换报价货币
export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    const body = await request.json();
    const { targetCurrency } = body;
    
    // 参数验证
    if (!targetCurrency) {
      return Response.json({ error: '缺少目标货币参数' }, { status: 400 });
    }
    
    // 转换报价货币
    const updatedQuotation = await quotationService.convertQuotationCurrency(id, targetCurrency);
    
    return Response.json(updatedQuotation);
  } catch (error: any) {
    console.error('转换报价货币时出错:', error);
    return Response.json({ 
      error: '转换报价货币失败',
      message: error.message || '未知错误'
    }, { status: 500 });
  }
}