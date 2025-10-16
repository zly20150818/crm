// API route to manage quotations
import { NextRequest } from 'next/server';
import { quotationService } from '@/services/trade/QuotationService';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const tradeTerms = searchParams.get('tradeTerms');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    
    // 参数验证
    if (page < 1) {
      return Response.json({ error: '页码必须大于0' }, { status: 400 });
    }
    
    if (limit < 1 || limit > 100) {
      return Response.json({ error: '每页数量必须在1-100之间' }, { status: 400 });
    }
    
    const result = await quotationService.getQuotations({
      status: status || undefined,
      tradeTerms: tradeTerms || undefined,
      page,
      limit
    });
    
    return Response.json(result);
  } catch (error) {
    console.error('获取报价列表时出错:', error);
    return Response.json({ error: '获取报价列表失败' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // 参数验证
    if (!body.customerId) {
      return Response.json({ error: '缺少客户ID' }, { status: 400 });
    }
    
    if (!body.expiryDate) {
      return Response.json({ error: '缺少到期日期' }, { status: 400 });
    }
    
    if (!body.tradeTerms) {
      return Response.json({ error: '缺少贸易条件' }, { status: 400 });
    }
    
    if (!body.items || !Array.isArray(body.items) || body.items.length === 0) {
      return Response.json({ error: '报价项目不能为空' }, { status: 400 });
    }
    
    // 验证每个项目
    for (const item of body.items) {
      if (!item.productId) {
        return Response.json({ error: '项目缺少产品ID' }, { status: 400 });
      }
      
      if (!item.quantity || item.quantity <= 0) {
        return Response.json({ error: '项目数量必须大于0' }, { status: 400 });
      }
      
      if (!item.unitPrice || item.unitPrice < 0) {
        return Response.json({ error: '项目单价不能为负数' }, { status: 400 });
      }
    }
    
    const newQuotation = await quotationService.createQuotation(body);
    
    return Response.json(newQuotation);
  } catch (error: any) {
    console.error('创建报价时出错:', error);
    console.error('错误详情:', error.message);
    console.error('错误堆栈:', error.stack);
    return Response.json({ error: '创建报价失败', details: error.message }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return Response.json({ error: '缺少报价ID' }, { status: 400 });
    }
    
    const body = await request.json();
    
    // 验证项目数据
    if (body.items) {
      if (!Array.isArray(body.items)) {
        return Response.json({ error: '报价项目必须是数组' }, { status: 400 });
      }
      
      // 检查是否至少有一个项目
      if (body.items.length === 0) {
        return Response.json({ error: '报价必须至少包含一个项目' }, { status: 400 });
      }
      
      // 验证每个项目
      for (const item of body.items) {
        if (!item.productId) {
          return Response.json({ error: '项目缺少产品ID' }, { status: 400 });
        }
        
        if (!item.quantity || item.quantity <= 0) {
          return Response.json({ error: '项目数量必须大于0' }, { status: 400 });
        }
        
        if (!item.unitPrice || item.unitPrice < 0) {
          return Response.json({ error: '项目单价不能为负数' }, { status: 400 });
        }
      }
    }
    
    // 特别处理日期字段，确保格式正确
    if (body.expiryDate) {
      // 如果是字符串，尝试转换为Date对象
      if (typeof body.expiryDate === 'string') {
        const date = new Date(body.expiryDate);
        if (isNaN(date.getTime())) {
          return Response.json({ error: '无效的到期日期格式' }, { status: 400 });
        }
        body.expiryDate = date;
      }
    }
    
    if (body.quotationDate) {
      // 如果是字符串，尝试转换为Date对象
      if (typeof body.quotationDate === 'string') {
        const date = new Date(body.quotationDate);
        if (isNaN(date.getTime())) {
          return Response.json({ error: '无效的报价日期格式' }, { status: 400 });
        }
        body.quotationDate = date;
      }
    }
    
    const updatedQuotation = await quotationService.updateQuotation(id, body);
    
    return Response.json(updatedQuotation);
  } catch (error: any) {
    console.error('更新报价时出错:', error);
    console.error('错误详情:', error.message);
    console.error('错误堆栈:', error.stack);
    
    // 根据错误类型返回不同的状态码
    if (error.message && error.message.includes('无效的日期')) {
      return Response.json({ error: error.message }, { status: 400 });
    }
    
    return Response.json({ error: '更新报价失败', details: error.message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return Response.json({ error: '缺少报价ID' }, { status: 400 });
    }
    
    const deletedQuotation = await quotationService.deleteQuotation(id);
    
    return Response.json({ success: true, quotation: deletedQuotation });
  } catch (error: any) {
    console.error('删除报价时出错:', error);
    console.error('错误详情:', error.message);
    console.error('错误堆栈:', error.stack);
    return Response.json({ error: '删除报价失败', details: error.message }, { status: 500 });
  }
}

// 添加新的端点用于获取报价的定价信息
export async function OPTIONS(request: NextRequest) {
  const { pathname } = new URL(request.url);
  
  // 检查是否是 /api/quotations/[id]/pricing 路径
  if (pathname.includes('/pricing')) {
    return handlePricingRequest(request);
  }
  
  // 其他OPTIONS请求返回默认响应
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}

// 处理定价请求
async function handlePricingRequest(request: NextRequest) {
  const { pathname } = new URL(request.url);
  
  // 解析报价ID
  const pathParts = pathname.split('/');
  const quotationId = pathParts[pathParts.length - 2]; // 倒数第二个是报价ID
  
  if (!quotationId) {
    return Response.json({ error: '缺少报价ID' }, { status: 400 });
  }
  
  try {
    // 根据请求方法处理
    if (request.method === 'GET') {
      const pricingInfo = await quotationService.calculateQuotationWithProfit(quotationId);
      return Response.json(pricingInfo);
    }
    
    return Response.json({ error: '不支持的请求方法' }, { status: 405 });
  } catch (error: any) {
    console.error('处理定价请求时出错:', error);
    return Response.json({ error: '处理定价请求失败', details: error.message }, { status: 500 });
  }
}