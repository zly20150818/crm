// app/api/exchange-rates/route.ts
import { NextRequest } from 'next/server';
import { exchangeRateService } from '@/services/trade/ExchangeRateService';

// 获取汇率列表
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const fromCurrency = searchParams.get('fromCurrency');
    const toCurrency = searchParams.get('toCurrency');
    const date = searchParams.get('date');
    
    // 如果提供了货币对参数，检查是否涉及CNY
    if (fromCurrency && toCurrency) {
      if (fromCurrency !== 'CNY' && toCurrency !== 'CNY') {
        return Response.json({ error: '只支持涉及人民币(CNY)的货币转换' }, { status: 400 });
      }
      
      // 获取特定货币对的汇率
      const rate = date 
        ? await exchangeRateService.getExchangeRateByDate(fromCurrency, toCurrency, new Date(date))
        : await exchangeRateService.getLatestExchangeRate(fromCurrency, toCurrency);
      
      return Response.json({ rate: rate?.rate || null, date: rate?.date || null });
    } else {
      // 获取所有活跃汇率
      const rates = await exchangeRateService.getAllActiveRates();
      // 过滤只包含涉及CNY的汇率
      const cnyRates = rates.filter((rate: any) => 
        rate.fromCurrency === 'CNY' || rate.toCurrency === 'CNY'
      );
      return Response.json({ rates: cnyRates });
    }
  } catch (error) {
    console.error('获取汇率时出错:', error);
    return Response.json({ error: '获取汇率失败' }, { status: 500 });
  }
}

// 添加新汇率
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { fromCurrency, toCurrency, rate, source } = body;
    
    // 参数验证
    if (!fromCurrency || !toCurrency || !rate) {
      return Response.json({ error: '缺少必要的参数' }, { status: 400 });
    }
    
    if (typeof rate !== 'number' || rate <= 0) {
      return Response.json({ error: '汇率必须是正数' }, { status: 400 });
    }

    // 只允许涉及CNY的货币转换
    if (fromCurrency !== 'CNY' && toCurrency !== 'CNY') {
      return Response.json({ error: '只支持涉及人民币(CNY)的货币转换' }, { status: 400 });
    }
    
    const exchangeRate = await exchangeRateService.addExchangeRate({
      fromCurrency,
      toCurrency,
      rate,
      source
    });
    
    return Response.json(exchangeRate);
  } catch (error) {
    console.error('添加汇率时出错:', error);
    return Response.json({ error: '添加汇率失败' }, { status: 500 });
  }
}

// 批量添加汇率
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { rates } = body;
    
    // 参数验证
    if (!Array.isArray(rates) || rates.length === 0) {
      return Response.json({ error: 'rates必须是非空数组' }, { status: 400 });
    }
    
    // 检查每个汇率记录是否涉及CNY
    for (const rate of rates) {
      if (!rate.fromCurrency || !rate.toCurrency || !rate.rate) {
        return Response.json({ error: '每个汇率记录必须包含fromCurrency、toCurrency和rate' }, { status: 400 });
      }
      
      if (typeof rate.rate !== 'number' || rate.rate <= 0) {
        return Response.json({ error: '汇率必须是正数' }, { status: 400 });
      }
      
      // 只允许涉及CNY的货币转换
      if (rate.fromCurrency !== 'CNY' && rate.toCurrency !== 'CNY') {
        return Response.json({ error: '只支持涉及人民币(CNY)的货币转换' }, { status: 400 });
      }
    }
    
    const result = await exchangeRateService.addExchangeRates(rates);
    
    return Response.json({ 
      success: true, 
      message: `成功添加${result.count}条汇率记录` 
    });
  } catch (error) {
    console.error('批量添加汇率时出错:', error);
    return Response.json({ error: '批量添加汇率失败' }, { status: 500 });
  }
}