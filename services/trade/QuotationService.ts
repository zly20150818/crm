// services/trade/QuotationService.ts
import { QuotationStatus, TradeTerms, CostType } from '@prisma/client';
import { exchangeRateService } from './ExchangeRateService';
import { quotationPricingService } from './QuotationPricingService';
import { prisma } from '@/lib/prisma';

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
        orders: true, // 修复：使用orders（复数）而不是order（单数）
        paymentTerm: true, // 添加付款条件关联
        originPort: true, // 添加装运港关联
        destinationPort: true, // 添加目的港关联
        shippingMethod: true, // 添加运输方式关联
        deliveryTerm: true, // 添加交货条件关联
        bankInfo: true, // 添加银行信息关联
        exporterInfo: true, // 添加出口商信息关联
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
      // 修复：处理多个关联订单
      associatedOrders: quotation.orders ? quotation.orders.map((order: any) => ({
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
      })) : [],
      exporterInfo: quotation.exporterInfo, // 添加出口商信息
    };
  }
  
  /**
   * 获取客户列表（用于报价创建）
   */
  async getCustomers(search?: string) {
    const customers = await prisma.customer.findMany({
      where: search ? {
        OR: [
          { name: { contains: search } }, // SQLite不支持mode: 'insensitive'
          { company: { contains: search } },
          { company_en: { contains: search } },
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
          { name: { contains: search } }, // SQLite不支持mode: 'insensitive'
          { name_en: { contains: search } },
          { sku: { contains: search } },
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
    
    // 准备更新数据
    const updateData: any = {
      ...(data.expiryDate !== undefined && { expiryDate: data.expiryDate ? new Date(data.expiryDate) : undefined }),
      ...(data.tradeTerms !== undefined && { tradeTerms: data.tradeTerms }),
      ...(data.currency !== undefined && { currency: data.currency }),
      ...(data.notes !== undefined && { notes: data.notes || undefined }),
      ...(data.paymentTermId !== undefined && { paymentTermId: data.paymentTermId || undefined }),
      ...(data.originPortId !== undefined && { originPortId: data.originPortId || undefined }),
      ...(data.destinationPortId !== undefined && { destinationPortId: data.destinationPortId || undefined }),
      ...(data.shippingMethodId !== undefined && { shippingMethodId: data.shippingMethodId || undefined }),
      ...(data.deliveryTermId !== undefined && { deliveryTermId: data.deliveryTermId || undefined }),
      ...(data.bankInfoId !== undefined && { bankInfoId: data.bankInfoId || undefined }),
      ...(data.deliveryTime !== undefined && { deliveryTime: data.deliveryTime ? new Date(data.deliveryTime) : undefined }),
      ...(data.deliveryPlace !== undefined && { deliveryPlace: data.deliveryPlace || undefined }),
      ...(data.paypalEmail !== undefined && { paypalEmail: data.paypalEmail || undefined }),
      ...(data.status !== undefined && { status: data.status }),
      ...(totalAmount !== undefined && { totalAmount }),
    };
    
    // 如果有项目数据，添加到更新数据中
    if (data.items && data.items.length > 0) {
      updateData.quotationItems = {
        create: data.items.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalAmount: item.totalAmount,
          notes: item.notes || undefined,
        })),
      };
    }
    
    // 如果有成本分解数据，添加到更新数据中
    if (data.costBreakdowns && data.costBreakdowns.length > 0) {
      updateData.costBreakdowns = {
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
    Object.keys(updateData).forEach(key => {
      if (updateData[key] === "" || updateData[key] === null) {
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
        paymentTerm: true,
        originPort: true,
        destinationPort: true,
        shippingMethod: true,
        deliveryTerm: true,
        bankInfo: true,
        orders: true, // 修复：使用orders（复数）
      },
    });
    
    return quotation;
  }
  
  /**
   * 删除报价
   */
  async deleteQuotation(id: string) {
    // 先检查是否有相关的订单
    const quotation = await prisma.quotation.findUnique({
      where: { id },
      include: { orders: true }, // 修复：使用orders（复数）
    });
    
    if (!quotation) {
      throw new Error('报价未找到');
    }
    
    // 如果已有订单关联，不能删除
    if (quotation.orders && quotation.orders.length > 0) { // 修复：检查数组长度
      throw new Error('该报价已转换为订单，无法删除');
    }
    
    // 删除报价相关的成本分解
    await prisma.quotationCostBreakdown.deleteMany({
      where: { quotationId: id },
    });
    
    // 删除报价项目
    await prisma.quotationItem.deleteMany({
      where: { quotationId: id },
    });
    
    // 删除报价
    const deletedQuotation = await prisma.quotation.delete({
      where: { id },
    });
    
    return deletedQuotation;
  }
  
  /**
   * 计算包含利润的报价信息
   */
  async calculateQuotationWithProfit(id: string) {
    try {
      // 获取报价详情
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
        },
      });
      
      if (!quotation) {
        throw new Error('报价未找到');
      }
      
      // 计算总成本（不含利润）
      const totalCost = quotation.costBreakdowns?.reduce((sum, item) => sum + item.amount, 0) || 0;
      
      // 获取利润信息（从报价总额中减去成本）
      const profitAmount = quotation.totalAmount - totalCost;
      const profitMargin = totalCost > 0 ? profitAmount / totalCost : 0;
      
      return {
        quotationId: quotation.id,
        totalAmount: quotation.totalAmount,
        totalCost,
        profitAmount,
        profitMargin,
        currency: quotation.currency,
        costBreakdown: quotation.costBreakdowns || [],
      };
    } catch (error) {
      console.error('计算报价利润信息时出错:', error);
      throw error;
    }
  }

  /**
   * 复制报价
   * @param sourceId 源报价ID
   * @param options 复制选项
   */
  async duplicateQuotation(sourceId: string, options?: {
    newCustomerId?: string;
    includeNotes?: boolean;
  }) {
    try {
      console.log('[QuotationService] 开始复制报价, sourceId:', sourceId, 'options:', options);
      
      // 获取源报价详情
      const source = await this.getQuotationById(sourceId);
      console.log('[QuotationService] 源报价数据:', {
        id: source.id,
        quotationNumber: source.quotationNumber,
        customerId: source.customer?.id,
        itemsCount: source.items?.length,
        costBreakdownsCount: source.costBreakdowns?.length
      });
      
      if (!source) {
        throw new Error('源报价未找到');
      }
      
      // 生成新的报价号
      const quotationNumber = `QP${new Date().getFullYear()}${String(Date.now()).slice(-6)}`;
      console.log('[QuotationService] 生成新报价号:', quotationNumber);
      
      // 计算新的有效期（默认30天后）
      const expiryDate = new Date();
      expiryDate.setDate(expiryDate.getDate() + 30);
      
      // 准备备注
      let notes = `复制自报价: ${source.quotationNumber}`;
      if (options?.includeNotes && source.notes) {
        notes += `\n\n原报价备注：\n${source.notes}`;
      }
      
      console.log('[QuotationService] 准备创建新报价...');
      
      // 创建新报价
      const newQuotation = await prisma.quotation.create({
        data: {
          quotationNumber,
          customerId: options?.newCustomerId || source.customer.id,
          quotationDate: new Date(),
          expiryDate,
          status: QuotationStatus.DRAFT,
          tradeTerms: source.tradeTerms,
          currency: source.currency,
          totalAmount: source.totalAmount,
          notes,
          
          // 复制所有贸易相关字段
          paymentTermId: source.paymentTermId,
          shippingMethodId: source.shippingMethodId,
          deliveryTermId: source.deliveryTermId,
          bankInfoId: source.bankInfoId,
          originPortId: source.originPortId,
          destinationPortId: source.destinationPortId,
          // exporterInfoId: source.exporterInfoId, // 注释掉，因为getQuotationById返回的对象没有这个字段
          deliveryTime: source.deliveryTime ? new Date(source.deliveryTime) : undefined,
          deliveryPlace: source.deliveryPlace,
          paypalEmail: source.paypalEmail,
          originCountry: source.originCountry,
          destinationCountry: source.destinationCountry,
          incotermsPlace: source.incotermsPlace,
          // modeOfShipment: source.modeOfShipment, // 注释掉，因为getQuotationById返回的对象没有这个字段
          
          // 复制报价项目
          quotationItems: {
            create: source.items.map(item => ({
              productId: item.productId,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              totalAmount: item.totalAmount,
              notes: item.notes || undefined,
            })),
          },
          
          // 复制成本分解
          costBreakdowns: {
            create: source.costBreakdowns?.map(cost => ({
              costType: cost.costType,
              description: cost.description,
              amount: cost.amount,
              currency: cost.currency,
              percentage: cost.percentage || undefined,
              notes: cost.notes || undefined,
            })) || [],
          },
        },
        include: {
          customer: true,
          quotationItems: {
            include: {
              product: true,
            },
          },
          costBreakdowns: true,
          paymentTerm: true,
          originPort: true,
          destinationPort: true,
          shippingMethod: true,
          deliveryTerm: true,
          bankInfo: true,
        },
      });
      console.log('[QuotationService] 创建成功, 新报价 ID:', newQuotation.id);
      
      return newQuotation;
    } catch (error) {
      console.error('[QuotationService] 复制报价时出错:', error);
      if (error instanceof Error) {
        console.error('[QuotationService] 错误堆栈:', error.stack);
      }
      throw error;
    }
  }
}

export const quotationService = new QuotationService();