// app/api/exchange-rates/latest/route.ts
// 获取最新汇率的API端点

import { NextRequest } from 'next/server';
import { exchangeRateService } from '@/services/trade/ExchangeRateService';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const from = searchParams.get('from');
    const to = searchParams.get('to');
    
    // 参数验证
    if (!from || !to) {
      return Response.json({ error: '缺少必要的参数: from 和 to' }, { status: 400 });
    }
    
    // 只允许涉及CNY的货币转换
    if (from !== 'CNY' && to !== 'CNY') {
      return Response.json({ error: '只支持涉及人民币(CNY)的货币转换' }, { status: 400 });
    }
    
    // 获取最新汇率
    const rate = await exchangeRateService.getLatestExchangeRate(from, to);
    
    if (!rate) {
      // 如果数据库中没有找到汇率，尝试从外部API获取
      const externalRate = await exchangeRateService.getRateFromExternalAPI(from, to);
      if (externalRate) {
        // 将外部汇率保存到数据库中以供将来使用
        await exchangeRateService.addExchangeRate({
          fromCurrency: from,
          toCurrency: to,
          rate: externalRate.rate,
          source: externalRate.source
        });
        
        return Response.json({ 
          rate: externalRate.rate,
          date: externalRate.date,
          source: externalRate.source
        });
      }
      
      return Response.json({ rate: null, error: '未找到汇率' });
    }
    
    return Response.json({ 
      rate: rate.rate,
      date: rate.date,
      source: rate.source
    });
  } catch (error) {
    console.error('获取最新汇率时出错:', error);
    return Response.json({ error: '获取最新汇率失败' }, { status: 500 });
  }
}