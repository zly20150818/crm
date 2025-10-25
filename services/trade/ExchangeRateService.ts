// services/trade/ExchangeRateService.ts

// 暂时使用any类型，直到Prisma客户端问题解决
let prisma: any;

// 尝试导入Prisma客户端
try {
  const { PrismaClient } = require('@prisma/client');
  prisma = new PrismaClient();
} catch (error) {
  console.warn('Prisma客户端初始化失败:', error);
  prisma = {
    exchangeRate: {
      findFirst: async () => null,
      findMany: async () => [],
      create: async () => ({}),
      createMany: async () => ({ count: 0 }),
      update: async () => ({}),
    }
  };
}

export class ExchangeRateService {
  /**
   * 获取最新的汇率
   */
  async getLatestExchangeRate(fromCurrency: string, toCurrency: string) {
    const rate = await prisma.exchangeRate.findFirst({
      where: {
        fromCurrency,
        toCurrency,
        isActive: true
      },
      orderBy: {
        date: 'desc'
      }
    });
    
    return rate;
  }

  /**
   * 获取指定日期的汇率
   */
  async getExchangeRateByDate(fromCurrency: string, toCurrency: string, date: Date) {
    const rate = await prisma.exchangeRate.findFirst({
      where: {
        fromCurrency,
        toCurrency,
        date: {
          lte: date
        },
        isActive: true
      },
      orderBy: {
        date: 'desc'
      }
    });
    
    return rate;
  }

  /**
   * 从外部API获取汇率
   */
  async getRateFromExternalAPI(fromCurrency: string, toCurrency: string) {
    try {
      // 使用Frankfurter API (免费且无需API密钥)
      // 该API以EUR为基准货币，所以我们需要做一些转换
      const response = await fetch(`https://api.frankfurter.dev/v1/latest?base=${fromCurrency}&symbols=${toCurrency}`);
      
      if (!response.ok) {
        throw new Error(`外部API请求失败: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.rates && data.rates[toCurrency]) {
        return {
          rate: data.rates[toCurrency],
          source: 'frankfurter-api',
          date: new Date(data.date)
        };
      }
      
      // 如果直接转换不可用，尝试通过EUR进行间接转换
      if (fromCurrency !== 'EUR' && toCurrency !== 'EUR') {
        // 获取从源货币到EUR的汇率
        const eurResponse = await fetch(`https://api.frankfurter.dev/v1/latest?base=${fromCurrency}&symbols=EUR`);
        if (!eurResponse.ok) {
          throw new Error(`外部API请求失败: ${eurResponse.status}`);
        }
        const eurData = await eurResponse.json();
        
        if (eurData.rates && eurData.rates.EUR) {
          // 获取从EUR到目标货币的汇率
          const targetResponse = await fetch(`https://api.frankfurter.dev/v1/latest?base=EUR&symbols=${toCurrency}`);
          if (!targetResponse.ok) {
            throw new Error(`外部API请求失败: ${targetResponse.status}`);
          }
          const targetData = await targetResponse.json();
          
          if (targetData.rates && targetData.rates[toCurrency]) {
            // 计算间接汇率
            const indirectRate = eurData.rates.EUR * targetData.rates[toCurrency];
            return {
              rate: indirectRate,
              source: 'frankfurter-api-indirect',
              date: new Date(eurData.date)
            };
          }
        }
      }
      
      return null;
    } catch (error) {
      console.error('从外部API获取汇率时出错:', error);
      return null;
    }
  }

  /**
   * 手动添加汇率
   */
  async addExchangeRate(data: {
    fromCurrency: string;
    toCurrency: string;
    rate: number;
    source?: string;
  }) {
    const exchangeRate = await prisma.exchangeRate.create({
      data: {
        fromCurrency: data.fromCurrency,
        toCurrency: data.toCurrency,
        rate: data.rate,
        source: data.source || 'manual',
        isActive: true
      }
    });
    
    return exchangeRate;
  }

  /**
   * 批量添加汇率
   */
  async addExchangeRates(rates: {
    fromCurrency: string;
    toCurrency: string;
    rate: number;
    date?: Date;
    source?: string;
  }[]) {
    const exchangeRates = await prisma.exchangeRate.createMany({
      data: rates.map(rate => ({
        fromCurrency: rate.fromCurrency,
        toCurrency: rate.toCurrency,
        rate: rate.rate,
        date: rate.date || new Date(),
        source: rate.source || 'manual',
        isActive: true
      }))
    });
    
    return exchangeRates;
  }

  /**
   * 获取所有活跃汇率
   */
  async getAllActiveRates() {
    const rates = await prisma.exchangeRate.findMany({
      where: {
        isActive: true
      },
      orderBy: {
        date: 'desc'
      }
    });
    
    // 去重，只保留每对货币的最新汇率
    const uniqueRates = rates.filter((rate: any, index: number, self: any[]) => 
      index === self.findIndex((r: any) => 
        r.fromCurrency === rate.fromCurrency && 
        r.toCurrency === rate.toCurrency
      )
    );
    
    return uniqueRates;
  }

  /**
   * 更新汇率
   */
  async updateExchangeRate(id: string, data: {
    rate?: number;
    isActive?: boolean;
  }) {
    const exchangeRate = await prisma.exchangeRate.update({
      where: { id },
      data
    });
    
    return exchangeRate;
  }

  /**
   * 删除汇率
   */
  async deleteExchangeRate(id: string) {
    const exchangeRate = await prisma.exchangeRate.update({
      where: { id },
      data: { isActive: false }
    });
    
    return exchangeRate;
  }

  /**
   * 货币转换
   */
  async convertCurrency(amount: number, fromCurrency: string, toCurrency: string, date?: Date) {
    // 如果源货币和目标货币相同，直接返回原金额
    if (fromCurrency === toCurrency) {
      return {
        amount,
        rate: 1,
        fromCurrency,
        toCurrency
      };
    }

    // 只允许涉及CNY的货币转换
    if (fromCurrency !== 'CNY' && toCurrency !== 'CNY') {
      throw new Error('只支持涉及人民币(CNY)的货币转换');
    }

    // 获取汇率
    let rate;
    if (date) {
      rate = await this.getExchangeRateByDate(fromCurrency, toCurrency, date);
    } else {
      rate = await this.getLatestExchangeRate(fromCurrency, toCurrency);
    }

    // 如果数据库中没有找到汇率，尝试从外部API获取
    if (!rate) {
      const externalRate = await this.getRateFromExternalAPI(fromCurrency, toCurrency);
      if (externalRate) {
        // 将外部汇率保存到数据库中以供将来使用
        await this.addExchangeRate({
          fromCurrency,
          toCurrency,
          rate: externalRate.rate,
          source: externalRate.source
        });
        
        rate = {
          rate: externalRate.rate
        };
      }
    }

    if (!rate) {
      throw new Error(`未找到从 ${fromCurrency} 到 ${toCurrency} 的汇率`);
    }

    // 计算转换后的金额
    const convertedAmount = amount * rate.rate;

    return {
      amount: convertedAmount,
      rate: rate.rate,
      fromCurrency,
      toCurrency
    };
  }
}

// 导出默认实例
export const exchangeRateService = new ExchangeRateService();