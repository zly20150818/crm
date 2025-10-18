// services/trade/PdfGenerationService.ts
import { Quotation } from '@/types/trade';

// 由于项目中没有安装jspdf，我们先创建一个模拟的PDF生成服务
// 在实际应用中，您需要安装jspdf和jspdf-autotable:
// npm install jspdf jspdf-autotable

export class PdfGenerationService {
  /**
   * 生成报价单PDF
   * @param quotation 报价对象
   * @returns PDF文件的Blob对象
   */
  async generateQuotationPdf(quotation: any): Promise<Blob | null> {
    try {
      // 在实际应用中，这里会使用jspdf生成PDF
      // 由于项目中没有安装相关依赖，我们先返回一个模拟的PDF内容
      
      // 创建PDF内容的文本表示
      const pdfContent = this.generateQuotationPdfContent(quotation);
      
      // 在实际应用中，这里会创建真正的PDF文件
      // const doc = new jsPDF();
      // ... 添加内容到PDF
      // return doc.output('blob');
      
      // 模拟PDF生成
      const blob = new Blob([pdfContent], { type: 'application/pdf' });
      return blob;
    } catch (error) {
      console.error('生成PDF时出错:', error);
      return null;
    }
  }
  
  /**
   * 生成报价单PDF内容（文本格式）
   * @param quotation 报价对象
   * @returns PDF内容字符串
   */
  generateQuotationPdfContent(quotation: any): string {
    let content = `外贸报价单\n\n`;
    content += `报价编号: ${quotation.quotationNumber}\n`;
    content += `报价日期: ${quotation.quotationDate}\n`;
    content += `有效期至: ${quotation.expiryDate}\n`;
    content += `贸易条件: ${quotation.tradeTerms}\n`;
    content += `货币: ${quotation.currency}\n\n`;
    
    content += `客户信息:\n`;
    content += `客户名称: ${quotation.customer?.name}\n`;
    content += `公司: ${quotation.customer?.company_cn || quotation.customer?.company_en}\n`;
    content += `国家: ${quotation.customer?.country}\n\n`;
    
    content += `产品明细:\n`;
    content += `------------------------------------------------------------\n`;
    content += `产品名称\t\t\tSKU\t\t数量\t单价\t\t小计\n`;
    content += `------------------------------------------------------------\n`;
    
    quotation.items?.forEach((item: any) => {
      content += `${item.productName}\t\t${item.sku}\t${item.quantity}\t${quotation.currency} ${item.unitPrice.toFixed(2)}\t${quotation.currency} ${item.totalAmount.toFixed(2)}\n`;
    });
    
    content += `------------------------------------------------------------\n`;
    content += `总计: ${quotation.currency} ${quotation.totalAmount.toFixed(2)}\n\n`;
    
    if (quotation.notes) {
      content += `备注:\n${quotation.notes}\n\n`;
    }
    
    content += `此报价由${process.env.COMPANY_NAME || '上海国际贸易有限公司'}提供\n`;
    content += `如需更多信息，请联系我们。\n`;
    
    return content;
  }
  
  /**
   * 下载PDF文件
   * @param blob PDF文件的Blob对象
   * @param filename 文件名
   */
  downloadPdf(blob: Blob, filename: string): void {
    // 创建下载链接
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    
    // 触发下载
    document.body.appendChild(a);
    a.click();
    
    // 清理
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
  
  /**
   * 生成文件名
   * @param quotationNumber 报价编号
   * @returns 文件名
   */
  generateFilename(quotationNumber: string): string {
    return `报价单-${quotationNumber}.pdf`;
  }
}

// 导出默认实例
export const pdfGenerationService = new PdfGenerationService();