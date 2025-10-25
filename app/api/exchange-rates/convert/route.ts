// app/api/exchange-rates/convert/route.ts
import { NextRequest } from 'next/server';
import { exchangeRateService } from '@/services/trade/ExchangeRateService';

// 货币转换
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { amount, fromCurrency, toCurrency, date } = body;
    
    // 参数验证
    if (amount === undefined || fromCurrency === undefined || toCurrency === undefined) {
      return Response.json({ error: '缺少必要的参数: amount, fromCurrency, toCurrency' }, { status: 400 });
    }
    
    if (typeof amount !== 'number' || amount < 0) {
      return Response.json({ error: '金额必须是非负数' }, { status: 400 });
    }

    // 只允许涉及CNY的货币转换
    if (fromCurrency !== 'CNY' && toCurrency !== 'CNY') {
      return Response.json({ error: '只支持涉及人民币(CNY)的货币转换' }, { status: 400 });
    }
    
    const result = await exchangeRateService.convertCurrency(
      amount, 
      fromCurrency, 
      toCurrency, 
      date ? new Date(date) : undefined
    );
    
    return Response.json(result);
  } catch (error: any) {
    console.error('货币转换时出错:', error);
    return Response.json({ 
      error: '货币转换失败',
      message: error.message || '未知错误'
    }, { status: 500 });
  }
}