// services/trade/ExcelExportService.ts
import { utils, writeFile } from 'xlsx';
import { Quotation } from '@/types/trade';

export class ExcelExportService {
  /**
   * 导出报价数据为Excel文件
   * @param quotations 报价数组
   * @param filename 文件名
   */
  exportQuotationsToExcel(quotations: any[], filename: string = '报价列表.xlsx'): void {
    try {
      // 准备工作表数据
      const worksheetData = quotations.map(quotation => ({
        '报价编号': quotation.quotationNumber,
        '客户名称': quotation.customerName,
        '报价日期': quotation.quotationDate,
        '到期日期': quotation.expiryDate,
        '贸易条件': quotation.tradeTerms,
        '状态': this.getStatusText(quotation.status),
        '货币': quotation.currency,
        '总金额': quotation.totalAmount,
        '项目数量': quotation.itemsCount,
      }));
      
      // 创建工作簿和工作表
      const worksheet = utils.json_to_sheet(worksheetData);
      const workbook = utils.book_new();
      utils.book_append_sheet(workbook, worksheet, '报价列表');
      
      // 导出文件
      writeFile(workbook, filename);
      
      console.log(`报价数据已导出到 ${filename}`);
    } catch (error) {
      console.error('导出Excel时出错:', error);
    }
  }
  
  /**
   * 导出单个报价的详细信息为Excel文件
   * @param quotation 报价对象
   * @param filename 文件名
   */
  exportQuotationDetailToExcel(quotation: any, filename: string = `报价详情-${quotation.quotationNumber}.xlsx`): void {
    try {
      // 创建工作簿
      const workbook = utils.book_new();
      
      // 1. 报价基本信息工作表
      const basicInfoData = [
        ['字段', '值'],
        ['报价编号', quotation.quotationNumber],
        ['报价日期', quotation.quotationDate],
        ['到期日期', quotation.expiryDate],
        ['贸易条件', quotation.tradeTerms],
        ['状态', this.getStatusText(quotation.status)],
        ['货币', quotation.currency],
        ['总金额', quotation.totalAmount],
        ['客户名称', quotation.customer?.name],
        ['客户公司', quotation.customer?.company_cn || quotation.customer?.company_en],
        ['客户国家', quotation.customer?.country],
      ];
      
      const basicInfoWorksheet = utils.aoa_to_sheet(basicInfoData);
      utils.book_append_sheet(workbook, basicInfoWorksheet, '基本信息');
      
      // 2. 产品明细工作表
      const itemsData = [
        ['产品名称', 'SKU', '数量', '单价', '小计', '备注'],
        ...quotation.items?.map((item: any) => [
          item.productName,
          item.sku,
          item.quantity,
          item.unitPrice,
          item.totalAmount,
          item.notes || ''
        ]) || []
      ];
      
      const itemsWorksheet = utils.aoa_to_sheet(itemsData);
      utils.book_append_sheet(workbook, itemsWorksheet, '产品明细');
      
      // 3. 成本明细工作表（仅管理员可见）
      if (quotation.costBreakdowns && quotation.costBreakdowns.length > 0) {
        const costData = [
          ['成本类型', '描述', '金额', '货币', '占比'],
          ...quotation.costBreakdowns.map((cost: any) => [
            this.getCostTypeText(cost.costType),
            cost.description,
            cost.amount,
            cost.currency,
            cost.percentage ? `${cost.percentage.toFixed(2)}%` : ''
          ])
        ];
        
        const costWorksheet = utils.aoa_to_sheet(costData);
        utils.book_append_sheet(workbook, costWorksheet, '成本明细');
      }
      
      // 导出文件
      writeFile(workbook, filename);
      
      console.log(`报价详情已导出到 ${filename}`);
    } catch (error) {
      console.error('导出报价详情Excel时出错:', error);
    }
  }
  
  /**
   * 获取状态文本
   * @param status 状态值
   * @returns 状态文本
   */
  private getStatusText(status: string): string {
    const statusMap: Record<string, string> = {
      'DRAFT': '草稿',
      'SENT': '已发送',
      'ACCEPTED': '已接受',
      'REJECTED': '已拒绝',
      'EXPIRED': '已过期',
      'CONVERTED': '已转换',
    };
    
    return statusMap[status] || status;
  }
  
  /**
   * 获取成本类型文本
   * @param costType 成本类型
   * @returns 成本类型文本
   */
  private getCostTypeText(costType: string): string {
    const costTypeMap: Record<string, string> = {
      'PRODUCT_COST': '产品成本',
      'DOMESTIC_FREIGHT': '国内运费',
      'EXPORT_DUTY': '出口关税',
      'INSURANCE': '保险费',
      'INTERNATIONAL_FREIGHT': '国际运费',
      'IMPORT_DUTY': '进口关税',
      'HANDLING_FEE': '手续费',
      'OTHER': '其他',
    };
    
    return costTypeMap[costType] || costType;
  }
}

// 导出默认实例
export const excelExportService = new ExcelExportService();