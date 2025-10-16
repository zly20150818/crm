// API route for intelligent quotation calculation
import { NextRequest } from 'next/server';
import { quotationCalculationService, CalculationParams } from '@/services/trade/QuotationCalculationService';
import { TradeTerms } from '@/types/trade';

export async function POST(request: NextRequest) {
  try {
    const params: CalculationParams = await request.json();
    
    // 参数验证
    if (!params.productCost || !params.quantity || !params.unitPrice || !params.totalProductCost) {
      return Response.json({ 
        success: false, 
        error: '缺少必要的产品参数',
        message: '请提供完整的产品成本信息'
      }, { status: 400 });
    }
    
    if (!params.weight || !params.volume || !params.distance) {
      return Response.json({ 
        success: false, 
        error: '缺少必要的物流参数',
        message: '请提供完整的物流信息'
      }, { status: 400 });
    }
    
    if (!params.origin || !params.destination) {
      return Response.json({ 
        success: false, 
        error: '缺少必要的地点参数',
        message: '请提供起运地和目的地信息'
      }, { status: 400 });
    }
    
    if (!params.tradeTerms || !params.destinationCountry || !params.productType) {
      return Response.json({ 
        success: false, 
        error: '缺少必要的贸易参数',
        message: '请提供完整的贸易条件信息'
      }, { status: 400 });
    }
    
    if (!params.customerCreditLevel || !params.currency) {
      return Response.json({ 
        success: false, 
        error: '缺少必要的客户参数',
        message: '请提供客户信用等级和货币信息'
      }, { status: 400 });
    }
    
    // 执行报价计算
    const calculationResult = quotationCalculationService.calculateQuotation(params);
    
    // 获取成本优化建议
    const suggestions = quotationCalculationService.getCostOptimizationSuggestions(
      calculationResult, 
      params
    );
    
    return Response.json({
      success: true,
      data: calculationResult,
      suggestions,
      message: '报价计算成功'
    });
  } catch (error: any) {
    console.error('Quotation calculation error:', error);
    return Response.json({ 
      success: false, 
      error: '报价计算失败',
      message: error instanceof Error ? error.message : '未知错误'
    }, { status: 500 });
  }
}

// Additional endpoint for testing the calculation service
export async function GET(request: NextRequest) {
  // Example calculation parameters
  const exampleParams: CalculationParams = {
    productCost: 80.00,           // 产品单价
    quantity: 500,                // 数量
    unitPrice: 80.00,             // 单价
    totalProductCost: 40000.00,   // 总产品成本
    
    // 物流参数
    weight: 250,                  // 总重量(kg) - 500件 * 0.5kg/件
    volume: 5,                    // 总体积(m³) - 500件 * 0.01m³/件
    distance: 12000,              // 运输距离(km) - 上海到纽约
    origin: "上海",
    destination: "纽约",
    
    // 贸易参数
    tradeTerms: TradeTerms.FOB,   // 贸易条件
    destinationCountry: "美国",
    productType: "LED Products",  // 产品类型
    
    // 客户参数
    customerCreditLevel: "A",     // 客户信用等级
    
    // 其他参数
    currency: "USD",              // 货币
  };
  
  try {
    const calculationResult = quotationCalculationService.calculateQuotation(exampleParams);
    const suggestions = quotationCalculationService.getCostOptimizationSuggestions(
      calculationResult, 
      exampleParams
    );
    
    return Response.json({
      success: true,
      exampleParams,
      data: calculationResult,
      suggestions,
      message: '示例报价计算成功'
    });
  } catch (error: any) {
    console.error('Example calculation error:', error);
    return Response.json({ 
      success: false, 
      error: '示例报价计算失败',
      message: error instanceof Error ? error.message : '未知错误'
    }, { status: 500 });
  }
}