// API route to duplicate a quotation
import { NextRequest } from 'next/server';
import { quotationService } from '@/services/trade/QuotationService';

export async function POST(
  request: NextRequest, 
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    console.log('[Duplicate API] 开始复制报价, ID:', id);
    
    const body = await request.json();
    console.log('[Duplicate API] 请求参数:', body);
    
    // 复制报价
    const newQuotation = await quotationService.duplicateQuotation(id, {
      newCustomerId: body.newCustomerId,
      includeNotes: body.includeNotes !== false, // 默认包含备注
    });
    
    console.log('[Duplicate API] 复制成功, 新报价号:', newQuotation.quotationNumber);
    
    return Response.json({
      success: true,
      quotation: newQuotation,
      message: '报价复制成功'
    });
  } catch (error: any) {
    console.error('[Duplicate API] 复制报价时出错:', error);
    console.error('[Duplicate API] 错误堆栈:', error.stack);
    return Response.json({ 
      success: false,
      error: '复制报价失败', 
      details: error.message 
    }, { status: 500 });
  }
}
