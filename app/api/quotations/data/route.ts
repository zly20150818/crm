// API route to get customer and product data for quotations
import { NextRequest } from 'next/server';
import { quotationService } from '@/services/trade/QuotationService';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type'); // 'customers' or 'products'
    const search = searchParams.get('search') || undefined;
    
    if (type === 'customers') {
      const customers = await quotationService.getCustomers(search);
      return Response.json({ customers });
    } else if (type === 'products') {
      const products = await quotationService.getProducts(search);
      return Response.json({ products });
    } else {
      return Response.json({ error: '无效的类型参数' }, { status: 400 });
    }
  } catch (error) {
    console.error('获取数据时出错:', error);
    return Response.json({ error: '获取数据失败' }, { status: 500 });
  }
}