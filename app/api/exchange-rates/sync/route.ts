// app/api/exchange-rates/sync/route.ts
import { NextRequest } from 'next/server';
import { exchangeRateService } from '@/services/trade/ExchangeRateService';

// 从外部API同步汇率
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { fromCurrency, toCurrency } = body;
    
    // 参数验证
    if (!fromCurrency || !toCurrency) {
      return Response.json({ error: '缺少必要的参数: fromCurrency, toCurrency' }, { status: 400 });
    }

    // 只允许涉及CNY的货币转换
    if (fromCurrency !== 'CNY' && toCurrency !== 'CNY') {
      return Response.json({ error: '只支持涉及人民币(CNY)的货币转换' }, { status: 400 });
    }
    
    // 从外部API获取汇率
    const externalRate = await exchangeRateService.getRateFromExternalAPI(fromCurrency, toCurrency);
    
    if (!externalRate) {
      return Response.json({ error: `无法从外部API获取从 ${fromCurrency} 到 ${toCurrency} 的汇率` }, { status: 404 });
    }
    
    // 保存到数据库
    const savedRate = await exchangeRateService.addExchangeRate({
      fromCurrency,
      toCurrency,
      rate: externalRate.rate,
      source: externalRate.source
    });
    
    return Response.json({
      success: true,
      message: '汇率同步成功',
      rate: savedRate
    });
  } catch (error: any) {
    console.error('同步汇率时出错:', error);
    return Response.json({ 
      error: '同步汇率失败',
      message: error.message || '未知错误'
    }, { status: 500 });
  }
}

// 批量同步常用汇率
export async function PUT(request: NextRequest) {
  try {
    // 定义常用的涉及CNY的货币对
    const commonCurrencyPairs = [
      { from: 'CNY', to: 'USD' },
      { from: 'CNY', to: 'EUR' },
      { from: 'USD', to: 'CNY' },
      { from: 'EUR', to: 'CNY' },
      { from: 'CNY', to: 'GBP' },
      { from: 'GBP', to: 'CNY' },
      { from: 'CNY', to: 'JPY' },
      { from: 'JPY', to: 'CNY' },
      { from: 'CNY', to: 'HKD' },
      { from: 'HKD', to: 'CNY' }
    ];
    
    const results = [];
    
    // 逐个同步每对货币的汇率
    for (const pair of commonCurrencyPairs) {
      try {
        const externalRate = await exchangeRateService.getRateFromExternalAPI(pair.from, pair.to);
        
        if (externalRate) {
          const savedRate = await exchangeRateService.addExchangeRate({
            fromCurrency: pair.from,
            toCurrency: pair.to,
            rate: externalRate.rate,
            source: externalRate.source
          });
          
          results.push({
            fromCurrency: pair.from,
            toCurrency: pair.to,
            rate: externalRate.rate,
            source: externalRate.source,
            status: 'success',
            savedRate
          });
        } else {
          results.push({
            fromCurrency: pair.from,
            toCurrency: pair.to,
            status: 'failed',
            error: '无法从外部API获取汇率'
          });
        }
      } catch (error: any) {
        results.push({
          fromCurrency: pair.from,
          toCurrency: pair.to,
          status: 'failed',
          error: error.message || '未知错误'
        });
      }
    }
    
    return Response.json({
      success: true,
      message: '批量同步完成',
      results
    });
  } catch (error: any) {
    console.error('批量同步汇率时出错:', error);
    return Response.json({ 
      error: '批量同步汇率失败',
      message: error.message || '未知错误'
    }, { status: 500 });
  }
}