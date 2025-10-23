// app/api/new-quotations/route.ts
// 新报价模块的API路由

import { NextResponse } from 'next/server';
import { newQuotationService } from '@/services/trade/NewQuotationService';
import { TradeTerms } from '@/types/trade';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // 检查是否为多产品报价
    if (body.products && Array.isArray(body.products)) {
      // 验证必需参数
      const requiredFields = [
        'inlandFreight', 'customsFee', 'portCharges', 
        'otherDomesticFees', 'profitRate', 'tradeTerms', 'currency'
      ];
      
      for (const field of requiredFields) {
        if (body[field] === undefined) {
          return NextResponse.json(
            { error: `Missing required field: ${field}` },
            { status: 400 }
          );
        }
      }
      
      // 验证贸易术语
      if (!Object.values(TradeTerms).includes(body.tradeTerms)) {
        return NextResponse.json(
          { error: 'Invalid trade terms' },
          { status: 400 }
        );
      }
      
      // 验证每个产品
      for (const product of body.products) {
        const productRequiredFields = [
          'productName', 'productCost', 'quantity', 
          'packagingCost', 'vatRate', 'exportTaxRefundRate'
        ];
        
        for (const field of productRequiredFields) {
          if (product[field] === undefined) {
            return NextResponse.json(
              { error: `Missing required field in product: ${field}` },
              { status: 400 }
            );
          }
        }
      }
      
      // 计算多产品FOB报价
      const result = newQuotationService.calculateMultiProductFOBQuotation({
        products: body.products.map((p: any) => ({
          productName: p.productName,
          productCost: Number(p.productCost),
          quantity: Number(p.quantity),
          packagingCost: Number(p.packagingCost),
          vatRate: Number(p.vatRate),
          exportTaxRefundRate: Number(p.exportTaxRefundRate)
        })),
        inlandFreight: Number(body.inlandFreight),
        customsFee: Number(body.customsFee),
        portCharges: Number(body.portCharges),
        otherDomesticFees: Number(body.otherDomesticFees),
        profitRate: Number(body.profitRate),
        profitAmount: body.profitAmount ? Number(body.profitAmount) : undefined,
        tradeTerms: body.tradeTerms,
        currency: body.currency
      });
      
      // 如果需要计算其他贸易术语的报价
      let otherTermsPrice = null;
      if (body.freight && body.targetTradeTerms) {
        otherTermsPrice = newQuotationService.calculateOtherTermsQuotation(
          result.totalAmount,
          Number(body.freight),
          body.insuranceRate ? Number(body.insuranceRate) : undefined,
          body.targetTradeTerms
        );
      }
      
      return NextResponse.json({
        success: true,
        data: {
          ...result,
          otherTermsPrice,
        }
      });
    } else {
      // 单产品报价逻辑
      // 验证必需参数
      const requiredFields = [
        'productCost', 'quantity', 'packagingCost', 
        'inlandFreight', 'customsFee', 'portCharges', 
        'otherDomesticFees', 'vatRate', 'exportTaxRefundRate', 
        'profitRate', 'tradeTerms', 'currency'
      ];
      
      for (const field of requiredFields) {
        if (body[field] === undefined) {
          return NextResponse.json(
            { error: `Missing required field: ${field}` },
            { status: 400 }
          );
        }
      }
      
      // 验证贸易术语
      if (!Object.values(TradeTerms).includes(body.tradeTerms)) {
        return NextResponse.json(
          { error: 'Invalid trade terms' },
          { status: 400 }
        );
      }
      
      // 计算FOB报价
      const result = newQuotationService.calculateFOBQuotation({
        productCost: Number(body.productCost),
        quantity: Number(body.quantity),
        packagingCost: Number(body.packagingCost),
        inlandFreight: Number(body.inlandFreight),
        customsFee: Number(body.customsFee),
        portCharges: Number(body.portCharges),
        otherDomesticFees: Number(body.otherDomesticFees),
        vatRate: Number(body.vatRate),
        exportTaxRefundRate: Number(body.exportTaxRefundRate),
        profitRate: Number(body.profitRate),
        profitAmount: body.profitAmount ? Number(body.profitAmount) : undefined,
        tradeTerms: body.tradeTerms,
        currency: body.currency
      });
      
      // 如果需要计算其他贸易术语的报价
      let otherTermsPrice = null;
      if (body.freight && body.targetTradeTerms) {
        otherTermsPrice = newQuotationService.calculateOtherTermsQuotation(
          result.totalAmount,
          Number(body.freight),
          body.insuranceRate ? Number(body.insuranceRate) : undefined,
          body.targetTradeTerms
        );
      }
      
      return NextResponse.json({
        success: true,
        data: {
          ...result,
          otherTermsPrice,
          suggestions: newQuotationService.getCostOptimizationSuggestions(result)
        }
      });
    }
  } catch (error) {
    console.error('Error calculating quotation:', error);
    return NextResponse.json(
      { error: 'Failed to calculate quotation' },
      { status: 500 }
    );
  }
}

// GET方法用于获取示例数据或测试
export async function GET() {
  return NextResponse.json({
    message: 'New Quotation Service API',
    examples: {
      singleProduct: {
        productCost: 25.00,
        quantity: 5000,
        packagingCost: 1.50,
        inlandFreight: 1000,
        customsFee: 500,
        portCharges: 300,
        otherDomesticFees: 300,
        vatRate: 0.13,
        exportTaxRefundRate: 0.13,
        profitRate: 0.10,
        tradeTerms: 'FOB',
        currency: 'USD'
      },
      multiProduct: {
        products: [
          {
            productName: 'T恤',
            productCost: 25.00,
            quantity: 5000,
            packagingCost: 1.50,
            vatRate: 0.13,
            exportTaxRefundRate: 0.13
          },
          {
            productName: '牛仔裤',
            productCost: 35.00,
            quantity: 3000,
            packagingCost: 2.00,
            vatRate: 0.13,
            exportTaxRefundRate: 0.13
          }
        ],
        inlandFreight: 2000,
        customsFee: 1000,
        portCharges: 500,
        otherDomesticFees: 500,
        profitRate: 0.10,
        tradeTerms: 'FOB',
        currency: 'USD'
      }
    }
  });
}