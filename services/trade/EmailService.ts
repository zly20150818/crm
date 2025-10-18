// services/trade/EmailService.ts
import { Quotation } from '@/types/trade';

export class EmailService {
  /**
   * 发送报价邮件给客户
   * @param quotation 报价对象
   * @param recipientEmail 收件人邮箱
   * @param subject 邮件主题
   * @param template 邮件模板
   */
  async sendQuotationEmail(
    quotation: any,
    recipientEmail: string,
    subject: string,
    template: 'standard' | 'detailed' = 'standard'
  ): Promise<boolean> {
    try {
      // 在实际应用中，这里会调用真实的邮件发送服务
      // 比如使用 nodemailer、SendGrid、AWS SES 等
      
      console.log(`发送报价邮件给: ${recipientEmail}`);
      console.log(`邮件主题: ${subject}`);
      console.log(`报价编号: ${quotation.quotationNumber}`);
      console.log(`报价金额: ${quotation.currency} ${quotation.totalAmount}`);
      
      // 模拟邮件发送延迟
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // 模拟发送成功
      console.log('邮件发送成功');
      return true;
    } catch (error) {
      console.error('发送邮件时出错:', error);
      return false;
    }
  }
  
  /**
   * 生成报价邮件内容
   * @param quotation 报价对象
   * @param template 模板类型
   */
  generateQuotationEmailContent(quotation: any, template: 'standard' | 'detailed' = 'standard'): string {
    if (template === 'standard') {
      return `
        <html>
          <body>
            <h2>外贸报价单 - ${quotation.quotationNumber}</h2>
            <p>尊敬的 ${quotation.customer?.name}，</p>
            <p>感谢您的询价。我们很高兴为您提供以下产品报价：</p>
            
            <table border="1" cellpadding="5" cellspacing="0">
              <thead>
                <tr>
                  <th>产品名称</th>
                  <th>数量</th>
                  <th>单价</th>
                  <th>小计</th>
                </tr>
              </thead>
              <tbody>
                ${quotation.items?.map((item: any) => `
                  <tr>
                    <td>${item.productName}</td>
                    <td>${item.quantity}</td>
                    <td>${quotation.currency} ${item.unitPrice.toFixed(2)}</td>
                    <td>${quotation.currency} ${item.totalAmount.toFixed(2)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
            
            <p><strong>总计: ${quotation.currency} ${quotation.totalAmount.toFixed(2)}</strong></p>
            
            <p>此报价有效期至: ${quotation.expiryDate}</p>
            <p>贸易条件: ${quotation.tradeTerms}</p>
            
            <p>如有任何疑问，请随时与我们联系。</p>
            
            <p>此致<br/>${process.env.COMPANY_NAME || '上海国际贸易有限公司'}</p>
          </body>
        </html>
      `;
    } else {
      // 详细模板包含更多贸易信息
      return `
        <html>
          <body>
            <h2>外贸报价单 - ${quotation.quotationNumber}</h2>
            <p>尊敬的 ${quotation.customer?.name}，</p>
            <p>感谢您的询价。我们很高兴为您提供以下产品报价：</p>
            
            <h3>客户信息</h3>
            <p>公司: ${quotation.customer?.company_cn || quotation.customer?.company_en}</p>
            <p>国家: ${quotation.customer?.country}</p>
            
            <h3>产品明细</h3>
            <table border="1" cellpadding="5" cellspacing="0">
              <thead>
                <tr>
                  <th>产品名称</th>
                  <th>SKU</th>
                  <th>数量</th>
                  <th>单价</th>
                  <th>小计</th>
                </tr>
              </thead>
              <tbody>
                ${quotation.items?.map((item: any) => `
                  <tr>
                    <td>${item.productName}</td>
                    <td>${item.sku}</td>
                    <td>${item.quantity}</td>
                    <td>${quotation.currency} ${item.unitPrice.toFixed(2)}</td>
                    <td>${quotation.currency} ${item.totalAmount.toFixed(2)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
            
            <p><strong>总计: ${quotation.currency} ${quotation.totalAmount.toFixed(2)}</strong></p>
            
            <h3>贸易信息</h3>
            <p>报价日期: ${quotation.quotationDate}</p>
            <p>有效期至: ${quotation.expiryDate}</p>
            <p>贸易条件: ${quotation.tradeTerms}</p>
            <p>货币: ${quotation.currency}</p>
            ${quotation.originPort ? `<p>装运港: ${quotation.originPort?.name}</p>` : ''}
            ${quotation.destinationPort ? `<p>目的港: ${quotation.destinationPort?.name}</p>` : ''}
            ${quotation.shippingMethod ? `<p>运输方式: ${quotation.shippingMethod?.name}</p>` : ''}
            ${quotation.paymentTerm ? `<p>付款条件: ${quotation.paymentTerm?.name}</p>` : ''}
            
            <p>如有任何疑问，请随时与我们联系。</p>
            
            <p>此致<br/>${process.env.COMPANY_NAME || '上海国际贸易有限公司'}</p>
          </body>
        </html>
      `;
    }
  }
}

// 导出默认实例
export const emailService = new EmailService();