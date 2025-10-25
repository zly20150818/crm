// services/trade/TradeEntityExtractorService.ts

import { TradeTerms, DocumentType } from '@/types/trade';

export interface ExtractedEntity {
  type: 'ORDER_NUMBER' | 'CUSTOMER_NAME' | 'PRODUCT_NAME' | 'QUANTITY' | 'AMOUNT' | 'DATE' | 'TRADE_TERMS' | 'DOCUMENT_TYPE' | 'COUNTRY' | 'CURRENCY';
  value: string;
  confidence: number;
  position: { start: number; end: number };
}

export interface ExtractionResult {
  entities: ExtractedEntity[];
  confidence: number;
}

export class TradeEntityExtractorService {
  
  /**
   * 从文本中提取外贸业务实体
   */
  async extractEntities(text: string): Promise<ExtractionResult> {
    const entities: ExtractedEntity[] = [];
    
    // 提取订单号
    entities.push(...this.extractOrderNumbers(text));
    
    // 提取客户名称
    entities.push(...this.extractCustomerNames(text));
    
    // 提取产品名称
    entities.push(...this.extractProductNames(text));
    
    // 提取数量
    entities.push(...this.extractQuantities(text));
    
    // 提取金额
    entities.push(...this.extractAmounts(text));
    
    // 提取日期
    entities.push(...this.extractDates(text));
    
    // 提取贸易条件
    entities.push(...this.extractTradeTerms(text));
    
    // 提取文档类型
    entities.push(...this.extractDocumentTypes(text));
    
    // 提取国家
    entities.push(...this.extractCountries(text));
    
    // 提取货币
    entities.push(...this.extractCurrencies(text));
    
    // 计算整体置信度（基于提取出的实体数量和质量）
    const confidence = Math.min(1.0, entities.length * 0.1 + 0.5);
    
    return {
      entities,
      confidence
    };
  }
  
  /**
   * 提取订单号
   */
  private extractOrderNumbers(text: string): ExtractedEntity[] {
    // 匹配订单号格式：字母+数字，例如 FOB2024120001, CIF2024120002
    const orderNumberRegex = /([A-Z]{2,3}\d{4}\d{6})\b/gi;
    const matches = [...text.matchAll(orderNumberRegex)];
    
    return matches.map(match => ({
      type: 'ORDER_NUMBER',
      value: match[1],
      confidence: 0.95,
      position: { start: match.index!, end: match.index! + match[0].length }
    }));
  }
  
  /**
   * 提取客户名称
   */
  private extractCustomerNames(text: string): ExtractedEntity[] {
    // 简化的客户名称提取，实际应用中可能需要更复杂的NLP
    const commonIndicators = ['客户', 'buyer', 'client', 'company'];
    const results: ExtractedEntity[] = [];
    
    for (const indicator of commonIndicators) {
      if (text.toLowerCase().includes(indicator)) {
        // 这里应该使用更复杂的逻辑来提取客户名称
        // 暂时返回示例
        if (text.toLowerCase().includes('abc')) {
          results.push({
            type: 'CUSTOMER_NAME',
            value: 'ABC Trading Co.',
            confidence: 0.85,
            position: { start: text.toLowerCase().indexOf('abc'), end: text.toLowerCase().indexOf('abc') + 3 }
          });
        }
      }
    }
    
    return results;
  }
  
  /**
   * 提取产品名称
   */
  private extractProductNames(text: string): ExtractedEntity[] {
    const commonProducts = [
      'LED灯具', 'LED灯', '灯泡', '灯具', '电子产品', 
      'LED Products', 'electronic products', 'lighting', 
      'machine', 'equipment', 'parts'
    ];
    
    const results: ExtractedEntity[] = [];
    
    for (const product of commonProducts) {
      const regex = new RegExp(product.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
      const matches = [...text.matchAll(regex)];
      
      for (const match of matches) {
        results.push({
          type: 'PRODUCT_NAME',
          value: match[0],
          confidence: 0.8,
          position: { start: match.index!, end: match.index! + match[0].length }
        });
      }
    }
    
    return results;
  }
  
  /**
   * 提取数量
   */
  private extractQuantities(text: string): ExtractedEntity[] {
    // 匹配数量：数字后跟数量单位或直接数字
    const quantityRegex = /\b(\d{1,4})\b(?=\s*(pcs|pieces|units|sets|kits|items|quantity|quantity:|qty|qty:))/gi;
    const numberRegex = /\b(\d{3,5})\b(?!\s*(usd|cny|eur|jpy|¥|$|€|£|%))/g; // 避免匹配金额
    
    const results: ExtractedEntity[] = [];
    const combinedMatches = [...text.matchAll(quantityRegex), ...text.matchAll(numberRegex)];
    
    for (const match of combinedMatches) {
      const value = parseInt(match[1]);
      // 过滤明显不是数量的数字（如年份、日期的一部分等）
      if (value > 0 && value < 10000) {
        results.push({
          type: 'QUANTITY',
          value: value.toString(),
          confidence: 0.75,
          position: { start: match.index!, end: match.index! + match[0].length }
        });
      }
    }
    
    return results;
  }
  
  /**
   * 提取金额
   */
  private extractAmounts(text: string): ExtractedEntity[] {
    // 匹配金额格式：数字+货币符号或货币代码
    const amountRegex = /(?:\$|¥|€|£|\b(?:USD|CNY|EUR|GBP|JPY)\s*)(\d{1,3}(?:,\d{3})*(?:\.\d{2})?|\d+(?:\.\d{2})?)/gi;
    const altAmountRegex = /(\d{1,3}(?:,\d{3})*(?:\.\d{2})?|\d+(?:\.\d{2})?)\s*(?:\$|usd|cny|eur|gbp|jpy|¥|€|£)/gi;
    
    const results: ExtractedEntity[] = [];
    const matches = [...text.matchAll(amountRegex), ...text.matchAll(altAmountRegex)];
    
    for (const match of matches) {
      const value = match[0].trim();
      results.push({
        type: 'AMOUNT',
        value: value,
        confidence: 0.8,
        position: { start: match.index!, end: match.index! + match[0].length }
      });
    }
    
    return results;
  }
  
  /**
   * 提取日期
   */
  private extractDates(text: string): ExtractedEntity[] {
    // 匹配日期格式：YYYY-MM-DD, DD/MM/YYYY, MM/DD/YYYY 等
    const dateRegex = /\b(\d{4}[-/]\d{1,2}[-/]\d{1,2}|\d{1,2}[-/]\d{1,2}[-/]\d{4})\b/g;
    const results: ExtractedEntity[] = [];
    
    for (const match of text.matchAll(dateRegex)) {
      // 验证是否为有效日期
      const dateStr = match[0];
      const date = new Date(dateStr.replace(/\//g, '-'));
      
      if (!isNaN(date.getTime())) { // 检查是否为有效日期
        results.push({
          type: 'DATE',
          value: dateStr,
          confidence: 0.85,
          position: { start: match.index!, end: match.index! + match[0].length }
        });
      }
    }
    
    return results;
  }
  
  /**
   * 提取贸易条件
   */
  private extractTradeTerms(text: string): ExtractedEntity[] {
    const results: ExtractedEntity[] = [];
    const tradeTermsMap: Record<string, TradeTerms> = {
      'FOB': TradeTerms.FOB,
      'fob': TradeTerms.FOB,
      'CIF': TradeTerms.CIF,
      'cif': TradeTerms.CIF,
      'EXW': TradeTerms.EXW,
      'exw': TradeTerms.EXW,
      'DDP': TradeTerms.DDP,
      'ddp': TradeTerms.DDP,
      'free on board': TradeTerms.FOB,
      'cost insurance freight': TradeTerms.CIF,
      'ex works': TradeTerms.EXW,
      'delivered duty paid': TradeTerms.DDP
    };
    
    for (const [pattern, term] of Object.entries(tradeTermsMap)) {
      const regex = new RegExp(pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
      for (const match of text.matchAll(regex)) {
        results.push({
          type: 'TRADE_TERMS',
          value: term,
          confidence: 0.9,
          position: { start: match.index!, end: match.index! + match[0].length }
        });
      }
    }
    
    return results;
  }
  
  /**
   * 提取文档类型
   */
  private extractDocumentTypes(text: string): ExtractedEntity[] {
    const results: ExtractedEntity[] = [];
    const docTypeMap: Record<string, DocumentType> = {
      'proforma invoice': DocumentType.PROFORMA_INVOICE,
      'commercial invoice': DocumentType.COMMERCIAL_INVOICE,
      'invoice': DocumentType.COMMERCIAL_INVOICE, // 默认发票类型
      'packing list': DocumentType.PACKING_LIST,
      'packing': DocumentType.PACKING_LIST,
      'bill of lading': DocumentType.BILL_OF_LADING,
      'bl': DocumentType.BILL_OF_LADING,
      'lading': DocumentType.BILL_OF_LADING,
      'certificate of origin': DocumentType.CERTIFICATE_OF_ORIGIN,
      'origin certificate': DocumentType.CERTIFICATE_OF_ORIGIN,
      'certificate origin': DocumentType.CERTIFICATE_OF_ORIGIN,
      'co': DocumentType.CERTIFICATE_OF_ORIGIN,
      'insurance certificate': DocumentType.INSURANCE_CERTIFICATE,
      'insurance': DocumentType.INSURANCE_CERTIFICATE,
      'inspection certificate': DocumentType.INSPECTION_CERTIFICATE,
      'inspection': DocumentType.INSPECTION_CERTIFICATE,
      'contract': DocumentType.CONTRACT,
      'payment receipt': DocumentType.PAYMENT_RECEIPT,
      'receipt': DocumentType.PAYMENT_RECEIPT,
      'shipping advice': DocumentType.SHIPPING_ADVICE,
      'shipping': DocumentType.SHIPPING_ADVICE,
      'other': DocumentType.OTHER
    };
    
    for (const [pattern, docType] of Object.entries(docTypeMap)) {
      const regex = new RegExp(pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
      for (const match of text.matchAll(regex)) {
        results.push({
          type: 'DOCUMENT_TYPE',
          value: docType,
          confidence: 0.85,
          position: { start: match.index!, end: match.index! + match[0].length }
        });
      }
    }
    
    return results;
  }
  
  /**
   * 提取国家
   */
  private extractCountries(text: string): ExtractedEntity[] {
    const results: ExtractedEntity[] = [];
    const countries = [
      'China', '中国', 'USA', '美国', 'United States', 'Germany', '德国', 
      'UK', '英国', 'United Kingdom', 'France', '法国', 'Japan', '日本',
      'Canada', '加拿大', 'Australia', '澳大利亚', 'South Korea', '韩国',
      'Italy', '意大利', 'Spain', '西班牙', 'Netherlands', '荷兰',
      'Russia', '俄罗斯', 'India', '印度', 'Brazil', '巴西'
    ];
    
    for (const country of countries) {
      const regex = new RegExp(country.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
      for (const match of text.matchAll(regex)) {
        results.push({
          type: 'COUNTRY',
          value: country,
          confidence: 0.8,
          position: { start: match.index!, end: match.index! + match[0].length }
        });
      }
    }
    
    return results;
  }
  
  /**
   * 提取货币
   */
  private extractCurrencies(text: string): ExtractedEntity[] {
    const results: ExtractedEntity[] = [];
    const currencies = ['USD', 'CNY', 'EUR', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'HKD'];
    
    for (const currency of currencies) {
      const regex = new RegExp(`\\b${currency}\\b`, 'gi');
      for (const match of text.matchAll(regex)) {
        results.push({
          type: 'CURRENCY',
          value: currency,
          confidence: 0.85,
          position: { start: match.index!, end: match.index! + match[0].length }
        });
      }
    }
    
    // 也匹配货币符号
    const symbolRegex = /[\$¥€£]/g;
    for (const match of text.matchAll(symbolRegex)) {
      let currencyCode = '';
      switch (match[0]) {
        case '$': currencyCode = 'USD'; break;
        case '¥': currencyCode = 'CNY'; break;
        case '€': currencyCode = 'EUR'; break;
        case '£': currencyCode = 'GBP'; break;
        default: currencyCode = 'OTHER';
      }
      
      results.push({
        type: 'CURRENCY',
        value: currencyCode,
        confidence: 0.7,
        position: { start: match.index!, end: match.index! + match[0].length }
      });
    }
    
    return results;
  }
}

// 导出默认实例
export const tradeEntityExtractorService = new TradeEntityExtractorService();