import { NextRequest } from 'next/server';
import { quotationService } from '@/services/trade/QuotationService';

// API route to get a specific quotation by ID
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const quotation = await quotationService.getQuotationById(id);
    
    return Response.json(quotation);
  } catch (error) {
    console.error('获取报价详情时出错:', error);
    return Response.json({ error: '获取报价详情失败' }, { status: 500 });
  }
}

// API route to update an existing quotation
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const quotationData = await request.json();
    
    const updatedQuotation = await quotationService.updateQuotation(id, quotationData);
    
    return Response.json(updatedQuotation);
  } catch (error) {
    console.error('更新报价时出错:', error);
    return Response.json({ error: '更新报价失败' }, { status: 500 });
  }
}

// API route to delete a quotation
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    
    const deletedQuotation = await quotationService.deleteQuotation(id);
    
    return Response.json({ 
      success: true, 
      message: '报价删除成功',
      quotation: deletedQuotation 
    });
  } catch (error) {
    console.error('删除报价时出错:', error);
    return Response.json({ error: '删除报价失败' }, { status: 500 });
  }
}