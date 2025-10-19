// services/trade/QuotationService.ts
import { PrismaClient, QuotationStatus, TradeTerms, CostType } from '@prisma/client';
import { exchangeRateService } from './ExchangeRateService';
import { quotationPricingService } from './QuotationPricingService';

const prisma = new PrismaClient();

export class QuotationService {
  /**
   * 获取报价列表
   */
  async getQuotations(params: {
    status?: string;
    tradeTerms?: string;
    page?: number;
    limit?: number;
  }) {
    const { status, tradeTerms, page = 1, limit = 10 } = params;
    
    const whereClause: any = {};
    
    // 状态筛选
    if (status && status !== 'ALL') {
      whereClause.status = status;
    }
    
    // 贸易条件筛选
    if (tradeTerms && tradeTerms !== 'ALL') {
      whereClause.tradeTerms = tradeTerms;
    }
    
    const quotations = await prisma.quotation.findMany({
      where: whereClause,
      include: {
        customer: {
          select: {
            name: true,
          },
        },
        quotationItems: {
          select: {
            id: true,
          },
        },
      },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: {
        createdAt: 'desc',
      },
    });
    
    const total = await prisma.quotation.count({ where: whereClause });
    
    // 转换数据格式以匹配前端期望
    const formattedQuotations = quotations.map(quotation => ({
      id: quotation.id,
      quotationNumber: quotation.quotationNumber,
      customerName: quotation.customer?.name || '',
      quotationDate: quotation.quotationDate.toISOString().split('T')[0],
      expiryDate: quotation.expiryDate.toISOString().split('T')[0],
      status: quotation.status,
      tradeTerms: quotation.tradeTerms,
      currency: quotation.currency,
      totalAmount: quotation.totalAmount,
      itemsCount: quotation.quotationItems.length,
    }));
    
    return {
      quotations: formattedQuotations,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
  
  /**
   * 根据ID获取报价详情
   */
  async getQuotationById(id: string) {
    const quotation = await prisma.quotation.findUnique({
      where: { id },
      include: {
        customer: true,
        quotationItems: {
          include: {
            product: true,
          },
        },
        costBreakdowns: true,
        order: true,
        paymentTerm: true, // 添加付款条件关联
        originPort: true, // 添加装运港关联
        destinationPort: true, // 添加目的港关联
        shippingMethod: true, // 添加运输方式关联
        deliveryTerm: true, // 添加交货条件关联
        bankInfo: true, // 添加银行信息关联
      },
    });
    
    if (!quotation) {
      throw new Error('报价未找到');
    }
    
    // 转换数据格式
    return {
      id: quotation.id,
      quotationNumber: quotation.quotationNumber,
      customer: quotation.customer,
      quotationDate: quotation.quotationDate.toISOString().split('T')[0],
      expiryDate: quotation.expiryDate.toISOString().split('T')[0],
      status: quotation.status,
      tradeTerms: quotation.tradeTerms,
      currency: quotation.currency,
      totalAmount: quotation.totalAmount,
      notes: quotation.notes,
      paymentTermId: quotation.paymentTermId,
      paymentTerm: quotation.paymentTerm,
      // 添加国家信息
      originCountry: quotation.originCountry || null,
      destinationCountry: quotation.destinationCountry || null,
      // 添加港口信息
      originPortId: quotation.originPortId,
      destinationPortId: quotation.destinationPortId,
      originPort: quotation.originPort,
      destinationPort: quotation.destinationPort,
      // 添加运输方式和交货条件
      shippingMethodId: quotation.shippingMethodId,
      deliveryTermId: quotation.deliveryTermId,
      shippingMethod: quotation.shippingMethod,
      deliveryTerm: quotation.deliveryTerm,
      // 添加贸易术语地点
      incotermsPlace: quotation.incotermsPlace || null,
      // 添加交货时间和地点
      deliveryTime: quotation.deliveryTime ? quotation.deliveryTime.toISOString().split('T')[0] : '',
      deliveryPlace: quotation.deliveryPlace,
      // 添加银行信息和PayPal邮箱
      bankInfoId: quotation.bankInfoId,
      bankInfo: quotation.bankInfo,
      paypalEmail: quotation.paypalEmail,
      items: quotation.quotationItems.map((item: any) => ({
        id: item.id,
        productId: item.productId,
        productName: item.product?.name || item.product?.name_en || '',
        sku: item.product?.sku || '',
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalAmount: item.totalAmount,
        notes: item.notes,
      })),
      costBreakdowns: quotation.costBreakdowns,
      associatedOrder: quotation.order ? {
        id: quotation.order.id,
        orderNumber: quotation.order.orderNumber,
      } : null,
    };
  }
  
  /**
   * 获取客户列表（用于报价创建）
   */
  async getCustomers(search?: string) {
    const customers = await prisma.customer.findMany({
      where: search ? {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { company: { contains: search, mode: 'insensitive' } },
          { company_en: { contains: search, mode: 'insensitive' } },
        ]
      } : undefined,
      select: {
        id: true,
        name: true,
        company: true,
        company_en: true,
        currency: true,
        creditLevel: true, // 添加信用等级
        country: true, // 添加国家
      },
      take: 20,
    });
    
    return customers;
  }
  
  /**
   * 获取产品列表（用于报价创建）
   */
  async getProducts(search?: string) {
    const products = await prisma.product.findMany({
      where: search ? {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { name_en: { contains: search, mode: 'insensitive' } },
          { sku: { contains: search, mode: 'insensitive' } },
        ]
      } : undefined,
      select: {
        id: true,
        name: true,
        name_en: true,
        sku: true,
        costPrice: true,
        unit: true,
        weight: true, // 添加重量
        volume: true, // 添加体积
      },
      take: 20,
    });
    
    return products;
  }
  
  /**
   * 创建报价
   */
  async createQuotation(data: {
    customerId: string;
    quotationDate: Date;
    expiryDate: Date;
    tradeTerms: TradeTerms;
    currency: string;
    notes?: string;
    paymentTermId?: string; // 添加付款条件ID
    originPortId?: string; // 添加装运港ID
    destinationPortId?: string; // 添加目的港ID
    shippingMethodId?: string; // 添加运输方式ID
    deliveryTermId?: string; // 添加交货条件ID
    bankInfoId?: string; // 添加银行信息ID
    deliveryTime?: string; // 添加交货时间
    deliveryPlace?: string; // 添加交货地点
    paypalEmail?: string; // 添加PayPal邮箱
    items: {
      productId: string;
      quantity: number;
      unitPrice: number;
      totalAmount: number;
      notes?: string;
    }[];
    costBreakdowns?: {
      costType: CostType;
      description: string;
      amount: number;
      currency: string;
      percentage?: number;
    }[];
  }) {
    // 生成报价编号
    const quotationNumber = `QP${new Date().getFullYear()}${String(Date.now()).slice(-6)}`;
    
    // 计算总金额，确保costBreakdowns存在且为数组
    const totalAmount = data.costBreakdowns && Array.isArray(data.costBreakdowns) 
      ? data.costBreakdowns.reduce((sum, item) => sum + item.amount, 0)
      : 0;
    
    // 准备创建数据，过滤掉空值字段
    const createData: any = {
      quotationNumber,
      customerId: data.customerId,
      quotationDate: new Date(data.quotationDate),
      expiryDate: new Date(data.expiryDate),
      tradeTerms: data.tradeTerms,
      currency: data.currency,
      totalAmount,
      notes: data.notes || undefined,
      paymentTermId: data.paymentTermId || undefined, // 添加付款条件ID
      originPortId: data.originPortId || undefined, // 添加装运港ID
      destinationPortId: data.destinationPortId || undefined, // 添加目的港ID
      shippingMethodId: data.shippingMethodId || undefined, // 添加运输方式ID
      deliveryTermId: data.deliveryTermId || undefined, // 添加交货条件ID
      bankInfoId: data.bankInfoId || undefined, // 添加银行信息ID
      deliveryTime: data.deliveryTime ? new Date(data.deliveryTime) : undefined, // 添加交货时间
      deliveryPlace: data.deliveryPlace || undefined, // 添加交货地点
      paypalEmail: data.paypalEmail || undefined, // 添加PayPal邮箱
      status: QuotationStatus.DRAFT,
      quotationItems: {
        create: data.items.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalAmount: item.totalAmount,
          notes: item.notes || undefined,
        })),
      },
    };

    // 如果提供了成本分解数据，则添加到创建数据中
    if (data.costBreakdowns && Array.isArray(data.costBreakdowns) && data.costBreakdowns.length > 0) {
      createData.costBreakdowns = {
        create: data.costBreakdowns.map(item => ({
          costType: item.costType,
          description: item.description,
          amount: item.amount,
          currency: item.currency,
          percentage: item.percentage || undefined,
        })),
      };
    }

    // 过滤掉空值字段
    Object.keys(createData).forEach(key => {
      if (createData[key] === "" || createData[key] === null || createData[key] === undefined) {
        delete createData[key];
      }
    });

    const quotation = await prisma.quotation.create({
      data: createData,
      include: {
        customer: true,
        quotationItems: {
          include: {
            product: true,
          },
        },
        costBreakdowns: true,
        paymentTerm: true, // 添加付款条件关联
        originPort: true, // 添加装运港关联
        destinationPort: true, // 添加目的港关联
        shippingMethod: true, // 添加运输方式关联
        deliveryTerm: true, // 添加交货条件关联
        bankInfo: true, // 添加银行信息关联
      },
    });
    
    return quotation;
  }
  
  /**
   * 更新报价
   */
  async updateQuotation(id: string, data: {
    expiryDate?: Date;
    tradeTerms?: TradeTerms;
    currency?: string;
    notes?: string;
    paymentTermId?: string; // 添加付款条件ID
    originPortId?: string; // 添加装运港ID
    destinationPortId?: string; // 添加目的港ID
    shippingMethodId?: string; // 添加运输方式ID
    deliveryTermId?: string; // 添加交货条件ID
    bankInfoId?: string; // 添加银行信息ID
    deliveryTime?: string; // 添加交货时间
    deliveryPlace?: string; // 添加交货地点
    paypalEmail?: string; // 添加PayPal邮箱
    status?: QuotationStatus;
    items?: {
      id?: string;
      productId: string;
      quantity: number;
      unitPrice: number;
      totalAmount: number;
      notes?: string;
    }[];
    costBreakdowns?: {
      id?: string;
      costType: CostType;
      description: string;
      amount: number;
      currency: string;
      percentage?: number;
    }[];
  }) {
    // 如果有项目更新，先删除现有的项目再重新创建
    if (data.items) {
      await prisma.quotationItem.deleteMany({
        where: { quotationId: id },
      });
    }
    
    // 如果有成本分解更新，先删除现有的成本分解再重新创建
    if (data.costBreakdowns) {
      await prisma.quotationCostBreakdown.deleteMany({
        where: { quotationId: id },
      });
    }
    
    // 计算总金额
    let totalAmount = 0;
    if (data.costBreakdowns) {
      totalAmount = data.costBreakdowns.reduce((sum, item) => sum + item.amount, 0);
    } else {
      // 如果没有提供新的成本分解，需要从数据库获取现有数据计算
      const existingQuotation = await prisma.quotation.findUnique({
        where: { id },
        include: { costBreakdowns: true },
      });
      
      if (existingQuotation && existingQuotation.costBreakdowns) {
        totalAmount = existingQuotation.costBreakdowns.reduce((sum, item) => sum + item.amount, 0);
      }
    }
    
    // 如果没有提供项目且没有现有项目，则抛出错误
    if (!data.items) {
      const existingQuotation = await prisma.quotation.findUnique({
        where: { id },
        include: { quotationItems: true },
      });
      
      if (existingQuotation && existingQuotation.quotationItems.length === 0) {
        throw new Error('报价必须至少包含一个项目');
      }
    } else if (data.items.length === 0) {
      throw new Error('报价必须至少包含一个项目');
    }
    
    // 处理日期格式，确保是Date对象
    let expiryDate: Date | undefined;
    if (data.expiryDate) {
      expiryDate = data.expiryDate instanceof Date ? data.expiryDate : new Date(data.expiryDate);
      // 验证日期有效性
      if (isNaN(expiryDate.getTime())) {
        throw new Error('无效的到期日期格式');
      }
    }
    
    // 过滤掉空值字段
    const updateData: any = {
      expiryDate: expiryDate,
      tradeTerms: data.tradeTerms,
      currency: data.currency,
      notes: data.notes,
      paymentTermId: data.paymentTermId || undefined, // 添加付款条件ID
      originPortId: data.originPortId || undefined, // 添加装运港ID
      destinationPortId: data.destinationPortId || undefined, // 添加目的港ID
      shippingMethodId: data.shippingMethodId || undefined, // 添加运输方式ID
      deliveryTermId: data.deliveryTermId || undefined, // 添加交货条件ID
      bankInfoId: data.bankInfoId || undefined, // 添加银行信息ID
      deliveryTime: data.deliveryTime ? new Date(data.deliveryTime) : undefined, // 添加交货时间
      deliveryPlace: data.deliveryPlace || undefined, // 添加交货地点
      paypalEmail: data.paypalEmail || undefined, // 添加PayPal邮箱
      status: data.status,
      totalAmount,
      quotationItems: data.items ? {
        create: data.items.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalAmount: item.totalAmount,
          notes: item.notes,
        })),
      } : undefined,
      costBreakdowns: data.costBreakdowns ? {
        create: data.costBreakdowns.map(item => ({
          costType: item.costType,
          description: item.description,
          amount: item.amount,
          currency: item.currency,
          percentage: item.percentage,
        })),
      } : undefined,
    };

    // 过滤掉空值字段
    Object.keys(updateData).forEach(key => {
      if (updateData[key] === "" || updateData[key] === null || updateData[key] === undefined) {
        delete updateData[key];
      }
    });

    const quotation = await prisma.quotation.update({
      where: { id },
      data: updateData,
      include: {
        customer: true,
        quotationItems: {
          include: {
            product: true,
          },
        },
        costBreakdowns: true,
        paymentTerm: true, // 添加付款条件关联
        originPort: true, // 添加装运港关联
        destinationPort: true, // 添加目的港关联
        shippingMethod: true, // 添加运输方式关联
        deliveryTerm: true, // 添加交货条件关联
        bankInfo: true, // 添加银行信息关联
      },
    });
    
    return quotation;
  }
  
  /**
   * 删除报价
   */
  async deleteQuotation(id: string) {
    // 先删除关联的报价项目
    await prisma.quotationItem.deleteMany({
      where: { quotationId: id },
    });
    
    // 再删除关联的成本分解
    await prisma.quotationCostBreakdown.deleteMany({
      where: { quotationId: id },
    });
    
    // 最后删除报价本身
    const quotation = await prisma.quotation.delete({
      where: { id },
    });
    
    return quotation;
  }

  /**
   * 转换报价货币
   */
  async convertQuotationCurrency(quotationId: string, targetCurrency: string) {
    try {
      // 获取报价详情
      const quotation = await prisma.quotation.findUnique({
        where: { id: quotationId },
        include: {
          quotationItems: true,
          costBreakdowns: true,
        },
      });

      if (!quotation) {
        throw new Error('报价未找到');
      }

      // 如果货币相同，无需转换
      if (quotation.currency === targetCurrency) {
        return quotation;
      }

      // 获取汇率
      const exchangeRate = await exchangeRateService.getLatestExchangeRate(
        quotation.currency,
        targetCurrency
      );

      if (!exchangeRate) {
        throw new Error(`未找到从 ${quotation.currency} 到 ${targetCurrency} 的汇率`);
      }

      // 转换报价总金额
      const convertedTotalAmount = quotation.totalAmount * exchangeRate.rate;

      // 转换报价项目金额
      const convertedItems = quotation.quotationItems.map(item => ({
        id: item.id,
        unitPrice: item.unitPrice * exchangeRate.rate,
        totalAmount: item.totalAmount * exchangeRate.rate,
      }));

      // 转换成本分解金额
      const convertedCostBreakdowns = quotation.costBreakdowns.map(cost => ({
        id: cost.id,
        amount: cost.amount * exchangeRate.rate,
      }));

      // 更新报价货币和金额
      const updatedQuotation = await prisma.quotation.update({
        where: { id: quotationId },
        data: {
          currency: targetCurrency,
          totalAmount: convertedTotalAmount,
          quotationItems: {
            update: convertedItems.map(item => ({
              where: { id: item.id },
              data: {
                unitPrice: item.unitPrice,
                totalAmount: item.totalAmount,
              },
            })),
          },
          costBreakdowns: {
            update: convertedCostBreakdowns.map(cost => ({
              where: { id: cost.id },
              data: {
                amount: cost.amount,
              },
            })),
          },
        },
        include: {
          quotationItems: true,
          costBreakdowns: true,
        },
      });

      return updatedQuotation;
    } catch (error) {
      console.error('转换报价货币时出错:', error);
      throw error;
    }
  }
  
  /**
   * 为报价项目计算包含利润的最终价格
   * 确保向客户显示的价格包含合理的利润
   */
  async calculateQuotationWithProfit(quotationId: string) {
    try {
      // 获取报价详情和客户信息
      const quotation = await prisma.quotation.findUnique({
        where: { id: quotationId },
        include: {
          customer: true,
          quotationItems: {
            include: {
              product: true,
            },
          },
        },
      });

      if (!quotation) {
        throw new Error('报价未找到');
      }

      // 获取客户信息
      const customer = quotation.customer;
      
      // 计算总重量和总体积
      let totalWeight = 0;
      let totalVolume = 0;
      
      quotation.quotationItems.forEach(item => {
        const product = item.product;
        if (product) {
          totalWeight += (product.weight || 0) * item.quantity;
          totalVolume += (product.volume || 0) * item.quantity;
        }
      });

      // 使用定价服务计算包含利润的最终价格
      const pricingParams = {
        productCost: quotation.totalAmount, // 基础产品成本
        quantity: quotation.quotationItems.reduce((sum, item) => sum + item.quantity, 0),
        unitPrice: quotation.totalAmount, // 这里简化处理
        totalProductCost: quotation.totalAmount,
        weight: totalWeight,
        volume: totalVolume,
        distance: 12000, // 默认距离，实际应根据起运地和目的地计算
        origin: "上海",
        destination: "纽约",
        tradeTerms: quotation.tradeTerms, // 使用 Prisma 的 TradeTerms 枚举
        destinationCountry: customer?.country || "US",
        productType: "General Products",
        customerCreditLevel: customer?.creditLevel || "B",
        currency: quotation.currency,
      };

      // 计算最终价格
      const pricingResult = quotationPricingService.calculateFinalPrice(pricingParams);
      
      // 返回包含利润的价格信息
      return {
        quotationId: quotation.id,
        finalTotalAmount: pricingResult.finalPrice,
        originalTotalAmount: quotation.totalAmount,
        profitAmount: pricingResult.profitAmount,
        profitMargin: pricingResult.profitMargin,
        items: quotation.quotationItems.map(item => ({
          ...item,
          // 这里可以根据需要调整单个项目的利润计算
          unitPriceWithProfit: item.unitPrice * (1 + pricingResult.profitMargin),
          totalAmountWithProfit: item.totalAmount * (1 + pricingResult.profitMargin),
        })),
      };
    } catch (error) {
      console.error('计算报价利润时出错:', error);
      throw error;
    }
  }
}

// 导出默认实例
export const quotationService = new QuotationService();