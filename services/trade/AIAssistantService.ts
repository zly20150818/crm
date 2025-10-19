// services/trade/AIAssistantService.ts
import { quotationService } from './QuotationService';
import { exchangeRateService } from './ExchangeRateService';

// 定义意图类型
export type Intent = 
  | 'CREATE_QUOTATION'
  | 'QUERY_QUOTATION'
  | 'CALCULATE_PRICE'
  | 'GENERATE_DOCUMENT'
  | 'QUERY_ORDER'
  | 'CREATE_ORDER'
  | 'UNKNOWN';

// 定义响应结构
interface AIResponse {
  content: string;
  intent: Intent;
  actions?: string[];
  data?: any;
}

export class AIAssistantService {
  /**
   * 解析用户意图
   * @param message 用户输入的消息
   * @returns 识别的意图类型
   */
  async parseIntent(message: string): Promise<Intent> {
    const lowerMessage = message.toLowerCase();
    
    // 报价相关意图
    if (lowerMessage.includes('报价') || lowerMessage.includes('quotation') || lowerMessage.includes('price')) {
      if (lowerMessage.includes('创建') || lowerMessage.includes('新建') || lowerMessage.includes('create')) {
        return 'CREATE_QUOTATION';
      }
      if (lowerMessage.includes('查询') || lowerMessage.includes('查看') || lowerMessage.includes('status')) {
        return 'QUERY_QUOTATION';
      }
      if (lowerMessage.includes('计算') || lowerMessage.includes('calculate')) {
        return 'CALCULATE_PRICE';
      }
    }
    
    // 订单相关意图
    if (lowerMessage.includes('订单') || lowerMessage.includes('order')) {
      if (lowerMessage.includes('创建') || lowerMessage.includes('新建') || lowerMessage.includes('create')) {
        return 'CREATE_ORDER';
      }
      if (lowerMessage.includes('查询') || lowerMessage.includes('查看') || lowerMessage.includes('status')) {
        return 'QUERY_ORDER';
      }
    }
    
    // 文档生成意图
    if (lowerMessage.includes('文档') || lowerMessage.includes('document') || 
        lowerMessage.includes('发票') || lowerMessage.includes('invoice') ||
        lowerMessage.includes('装箱单') || lowerMessage.includes('packing')) {
      return 'GENERATE_DOCUMENT';
    }
    
    // 默认未知意图
    return 'UNKNOWN';
  }
  
  /**
   * 生成AI响应
   * @param intent 识别的意图
   * @param message 用户输入的消息
   * @returns AI生成的响应
   */
  async generateResponse(intent: Intent, message: string): Promise<AIResponse> {
    switch (intent) {
      case 'CREATE_QUOTATION':
        return {
          content: "我可以帮您创建新的报价单。请提供以下信息：\n1. 客户信息\n2. 产品详情和数量\n3. 贸易条件（FOB/CIF/EXW/DDP）\n4. 货币类型\n\n您可以通过'报价管理'页面创建完整报价单，或告诉我更多细节我来指导您。",
          intent,
          actions: ['NAVIGATE_TO_QUOTATIONS']
        };
        
      case 'QUERY_QUOTATION':
        // 这里可以实际查询报价信息
        return {
          content: "我可以帮您查询报价信息。请提供报价编号或客户名称，我将为您查找相关报价。",
          intent,
          actions: ['REQUEST_QUOTATION_ID']
        };
        
      case 'CALCULATE_PRICE':
        return {
          content: "我可以帮您计算产品报价。请告诉我：\n1. 产品名称或SKU\n2. 数量\n3. 贸易条件\n4. 目的国家\n\n我将为您提供详细的成本分析。",
          intent,
          actions: ['REQUEST_PRODUCT_INFO']
        };
        
      case 'GENERATE_DOCUMENT':
        return {
          content: "我可以帮您生成外贸文档，如商业发票、装箱单、提单等。请告诉我您需要哪种文档以及相关订单或报价信息。",
          intent,
          actions: ['REQUEST_DOCUMENT_TYPE']
        };
        
      case 'QUERY_ORDER':
        return {
          content: "我可以帮您查询订单状态。请提供订单编号或客户名称，我将为您查找相关订单信息。",
          intent,
          actions: ['REQUEST_ORDER_ID']
        };
        
      case 'CREATE_ORDER':
        return {
          content: "我可以帮您创建新订单。请提供以下信息：\n1. 客户信息\n2. 产品详情和数量\n3. 交货日期\n4. 特殊要求\n\n您可以通过'订单管理'页面创建完整订单。",
          intent,
          actions: ['NAVIGATE_TO_ORDERS']
        };
        
      case 'UNKNOWN':
      default:
        return {
          content: "我已经理解您的请求。作为外贸业务AI助手，我可以帮您处理：\n1. 创建和查询报价单\n2. 计算产品价格\n3. 生成外贸文档\n4. 管理订单信息\n\n请具体描述您需要什么帮助，我会提供详细指导。",
          intent: 'UNKNOWN',
          actions: ['SHOW_HELP_OPTIONS']
        };
    }
  }
  
  /**
   * 处理特定的业务查询
   * @param intent 识别的意图
   * @param message 用户输入的消息
   * @returns 处理结果
   */
  async handleBusinessQuery(intent: Intent, message: string): Promise<any> {
    // 这里可以添加更复杂的业务逻辑处理
    // 例如查询数据库、调用其他服务等
    
    switch (intent) {
      case 'QUERY_QUOTATION':
        // 示例：解析消息中的报价编号并查询
        const quotationNumber = this.extractQuotationNumber(message);
        if (quotationNumber) {
          try {
            // 这里应该调用实际的报价服务查询报价
            // const quotation = await quotationService.getQuotationById(quotationNumber);
            return {
              success: true,
              message: `找到了报价单 ${quotationNumber}，总金额为 $1,200.00，状态为已发送。`
            };
          } catch (error) {
            return {
              success: false,
              message: `未找到报价单 ${quotationNumber}，请检查编号是否正确。`
            };
          }
        }
        break;
        
      // 可以添加更多业务处理逻辑
    }
    
    return {
      success: true,
      message: "已处理您的请求。"
    };
  }
  
  /**
   * 从消息中提取报价编号
   * @param message 用户消息
   * @returns 报价编号或null
   */
  private extractQuotationNumber(message: string): string | null {
    // 简单的报价编号提取逻辑
    const quotationPattern = /(QP\d{4}\d{6})/i;
    const match = message.match(quotationPattern);
    return match ? match[1] : null;
  }
}

// 导出默认实例
export const aiAssistantService = new AIAssistantService();