"use client";

import { useState, useEffect, use } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  ArrowLeft,
  Eye,
  FileText,
  Package,
  Calculator,
  MoreHorizontal,
  Pencil,
  Trash2,
  Copy,
  Send,
  FileDown,
  Edit,
  Save,
  X,
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { QuotationStatus, TradeTerms, CostType } from "@/types/trade";
import { quotationCalculationService } from "@/services/trade/QuotationCalculationService";
import { emailService } from "@/services/trade/EmailService";
import { pdfGenerationService } from "@/services/trade/PdfGenerationService";
import { excelExportService } from "@/services/trade/ExcelExportService";
import { MainLayout } from "@/components/layout/main-layout";

// 添加自定义样式
const styles = `
  .quotation-header {
    background: linear-gradient(135deg, #f0f4f8, #e2e8f0);
    border-radius: 0.5rem;
    padding: 1.5rem;
    margin-bottom: 1.5rem;
  }
  
  .quotation-title {
    font-size: 2rem;
    font-weight: 700;
    color: #1e293b;
    margin-bottom: 0.5rem;
  }
  
  .quotation-subtitle {
    color: #64748b;
    font-size: 1rem;
  }
  
  .info-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 1.5rem;
    margin-bottom: 1.5rem;
  }
  
  .info-card {
    background: white;
    border-radius: 0.5rem;
    padding: 1.25rem;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    border: 1px solid #e2e8f0;
  }
  
  .info-card-title {
    font-size: 1.125rem;
    font-weight: 600;
    color: #1e293b;
    margin-bottom: 1rem;
    display: flex;
    align-items: center;
  }
  
  .info-card-title svg {
    margin-right: 0.5rem;
  }
  
  .info-item {
    display: flex;
    justify-content: space-between;
    margin-bottom: 0.75rem;
    padding-bottom: 0.75rem;
    border-bottom: 1px solid #f1f5f9;
  }
  
  .info-item:last-child {
    margin-bottom: 0;
    padding-bottom: 0;
    border-bottom: none;
  }
  
  .info-label {
    color: #64748b;
    font-size: 0.875rem;
  }
  
  .info-value {
    font-weight: 500;
    color: #1e293b;
  }
  
  .total-amount {
    font-size: 1.5rem;
    font-weight: 700;
    color: #0ea5e9;
  }
  
  .items-table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 1rem;
  }
  
  .items-table th {
    background-color: #f8fafc;
    padding: 0.75rem 1rem;
    text-align: left;
    font-weight: 600;
    color: #1e293b;
    border-bottom: 2px solid #e2e8f0;
  }
  
  .items-table td {
    padding: 0.75rem 1rem;
    border-bottom: 1px solid #f1f5f9;
  }
  
  .items-table tr:last-child td {
    border-bottom: none;
  }
  
  .items-table tr:hover {
    background-color: #f8fafc;
  }
  
  .text-right {
    text-align: right;
  }
  
  .text-center {
    text-align: center;
  }
  
  .section-divider {
    border-top: 1px solid #e2e8f0;
    margin: 2rem 0;
  }
  
  .action-buttons {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    margin-top: 1.5rem;
  }
  
  .price-input {
    width: 100px;
  }
  
  .edit-actions {
    display: flex;
    gap: 0.5rem;
    justify-content: flex-end;
  }
  
  @media (max-width: 768px) {
    .quotation-header {
      padding: 1rem;
    }
    
    .quotation-title {
      font-size: 1.5rem;
    }
    
    .info-grid {
      grid-template-columns: 1fr;
    }
    
    .action-buttons {
      flex-direction: column;
    }
    
    .action-buttons > * {
      width: 100%;
    }
  }
`;

// Status badge component
const StatusBadge = ({ status }: { status: QuotationStatus }) => {
  const statusConfig: Record<QuotationStatus, { text: string; variant: "default" | "secondary" | "destructive" | "outline" | "success" | "warning" }> = {
    DRAFT: { text: "草稿", variant: "secondary" },
    SENT: { text: "已发送", variant: "default" },
    ACCEPTED: { text: "已接受", variant: "success" },
    REJECTED: { text: "已拒绝", variant: "destructive" },
    EXPIRED: { text: "已过期", variant: "outline" },
    CONVERTED: { text: "已转换", variant: "success" },
  };

  const config = statusConfig[status] || { text: status, variant: "outline" };
  
  return (
    <Badge variant={config.variant}>
      {config.text}
    </Badge>
  );
};

// Trade terms badge component
const TradeTermsBadge = ({ terms }: { terms: TradeTerms }) => {
  const termConfig: Record<TradeTerms, { text: string; variant: "default" | "secondary" | "destructive" | "outline" | "success" | "warning" }> = {
    FOB: { text: "FOB", variant: "default" },
    CIF: { text: "CIF", variant: "default" },
    EXW: { text: "EXW", variant: "default" },
    DDP: { text: "DDP", variant: "default" },
  };

  const config = termConfig[terms] || { text: terms, variant: "outline" };
  
  return (
    <Badge variant={config.variant}>
      {config.text}
    </Badge>
  );
};

// Cost type badge component
const CostTypeBadge = ({ type }: { type: CostType }) => {
  const typeConfig: Record<CostType, { text: string; variant: "default" | "secondary" | "destructive" | "outline" | "success" | "warning" }> = {
    PRODUCT_COST: { text: "产品成本", variant: "default" },
    DOMESTIC_FREIGHT: { text: "国内运费", variant: "default" },
    EXPORT_DUTY: { text: "出口关税", variant: "default" },
    INSURANCE: { text: "保险费", variant: "default" },
    INTERNATIONAL_FREIGHT: { text: "国际运费", variant: "default" },
    IMPORT_DUTY: { text: "进口关税", variant: "default" },
    HANDLING_FEE: { text: "手续费", variant: "default" },
    OTHER: { text: "其他", variant: "default" },
  };

  const config = typeConfig[type] || { text: type, variant: "outline" };
  
  return (
    <Badge variant={config.variant}>
      {config.text}
    </Badge>
  );
};

export default function QuotationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { user } = useAuth();
  
  // 使用React.use()解包params Promise
  const { id: quotationId } = use(params);
  
  const [quotation, setQuotation] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [pricingInfo, setPricingInfo] = useState<any>(null);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editingPrice, setEditingPrice] = useState<number>(0);
  const [bulkAdjustment, setBulkAdjustment] = useState<number>(0);
  const [isAdjustingAll, setIsAdjustingAll] = useState(false);

  useEffect(() => {
    const fetchQuotation = async () => {
      try {
        const response = await fetch(`/api/quotations/${quotationId}`);
        const data = await response.json();
        setQuotation(data);
        setLoading(false);
        
        // 获取包含利润的定价信息
        const pricingResponse = await fetch(`/api/quotations/${quotationId}/pricing`);
        if (pricingResponse.ok) {
          const pricingData = await pricingResponse.json();
          setPricingInfo(pricingData);
        }
      } catch (error) {
        console.error('获取报价详情时出错:', error);
        setLoading(false);
      }
    };

    if (quotationId) {
      fetchQuotation();
    }
  }, [quotationId]);

  const handleBack = () => {
    router.push('/quotations');
  };

  const handleEdit = () => {
    if (quotationId) {
      router.push(`/quotations/create?editId=${quotationId}`);
    }
  };

  const handleDelete = async () => {
    if (quotationId && confirm('确定要删除这个报价吗？')) {
      try {
        const response = await fetch(`/api/quotations?id=${quotationId}`, {
          method: 'DELETE',
        });
        
        if (response.ok) {
          alert('报价删除成功！');
          router.push('/quotations');
        } else {
          const errorData = await response.json();
          alert(`报价删除失败: ${errorData.error}`);
        }
      } catch (error) {
        console.error('删除报价时出错:', error);
        alert('报价删除失败，请查看控制台了解详情');
      }
    }
  };

  // 货币转换处理
  const handleCurrencyConvert = async () => {
    const targetCurrency = prompt('请输入目标货币代码 (如: USD, EUR, CNY):');
    if (!targetCurrency) return;
    
    if (!confirm(`确定要将报价货币从 ${quotation.currency} 转换为 ${targetCurrency} 吗？`)) {
      return;
    }
    
    if (quotationId) {
      try {
        const response = await fetch(`/api/quotations/${quotationId}/convert-currency`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ targetCurrency }),
        });
        
        if (response.ok) {
          alert('货币转换成功！');
          // 重新加载报价数据
          const fetchQuotation = async () => {
            try {
              const response = await fetch(`/api/quotations/${quotationId}`);
              const data = await response.json();
              setQuotation(data);
            } catch (error) {
              console.error('获取报价详情时出错:', error);
            }
          };
          
          fetchQuotation();
        } else {
          const errorData = await response.json();
          alert(`货币转换失败: ${errorData.error}`);
        }
      } catch (error) {
          console.error('货币转换时出错:', error);
          alert('货币转换失败，请查看控制台了解详情');
      }
    }
  };

  // 发送报价
  const handleSend = async () => {
    if (!quotation) return;
    
    try {
      // 获取客户邮箱
      const customerEmail = quotation.customer?.email;
      if (!customerEmail) {
        alert('客户邮箱信息缺失，无法发送报价');
        return;
      }
      
      // 生成邮件内容
      const emailContent = emailService.generateQuotationEmailContent(quotation, 'detailed');
      
      // 发送邮件
      const success = await emailService.sendQuotationEmail(
        quotation,
        customerEmail,
        `报价单 - ${quotation.quotationNumber}`,
        'detailed'
      );
      
      if (success) {
        alert('报价已成功发送给客户');
        
        // 更新报价状态为已发送
        if (quotationId) {
          try {
            const response = await fetch(`/api/quotations/${quotationId}`, {
              method: 'PUT',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({ status: 'SENT' }),
            });
            
            if (response.ok) {
              // 重新加载报价数据以更新状态显示
              const updatedResponse = await fetch(`/api/quotations/${quotationId}`);
              const updatedData = await updatedResponse.json();
              setQuotation(updatedData);
            }
          } catch (error) {
            console.error('更新报价状态时出错:', error);
          }
        }
      } else {
        alert('发送报价失败，请查看控制台了解详情');
      }
    } catch (error) {
      console.error('发送报价时出错:', error);
      alert('发送报价时出现错误，请查看控制台了解详情');
    }
  };

  // 导出报价
  const handleExport = async () => {
    if (!quotation) return;
    
    try {
      // 生成PDF
      const pdfBlob = await pdfGenerationService.generateQuotationPdf(quotation);
      
      if (pdfBlob) {
        // 下载PDF
        const filename = pdfGenerationService.generateFilename(quotation.quotationNumber);
        pdfGenerationService.downloadPdf(pdfBlob, filename);
        alert('报价单PDF已生成并下载');
      } else {
        // 如果PDF生成失败，导出为Excel
        excelExportService.exportQuotationDetailToExcel(quotation);
        alert('报价单已导出为Excel文件');
      }
    } catch (error) {
      console.error('导出报价时出错:', error);
      alert('导出报价时出现错误，请查看控制台了解详情');
    }
  };

  // 导出为Excel
  const handleExportToExcel = () => {
    if (!quotation) return;
    
    try {
      excelExportService.exportQuotationDetailToExcel(quotation);
      alert('报价单已导出为Excel文件');
    } catch (error) {
      console.error('导出Excel时出错:', error);
      alert('导出Excel时出现错误，请查看控制台了解详情');
    }
  };

  // 添加导出按钮到UI
  const renderExportButtons = () => {
    return (
      <>
        <Button variant="outline" onClick={handleExport}>
          <FileDown className="mr-2 h-4 w-4" />
          导出PDF
        </Button>
        <Button variant="outline" onClick={handleExportToExcel}>
          <FileDown className="mr-2 h-4 w-4" />
          导出Excel
        </Button>
      </>
    );
  };

  // 更新转订单功能
  const handleConvertToOrder = async () => {
    if (!quotation) return;
    
    if (!confirm(`确定要将报价 ${quotation.quotationNumber} 转换为订单吗？`)) {
      return;
    }
    
    try {
      // 发送请求到API创建订单
      const orderData = {
        customerId: quotation.customerId,
        customer: quotation.customer,
        orderDate: new Date().toISOString().split('T')[0],
        tradeTerms: quotation.tradeTerms,
        currency: quotation.currency,
        totalAmount: quotation.totalAmount,
        notes: `由报价 ${quotation.quotationNumber} 转换`,
        items: quotation.items?.map((item: any) => ({
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalAmount: item.totalAmount,
          notes: item.notes || ''
        })) || [],
        // 复制相关贸易信息
        originPortId: quotation.originPortId,
        destinationPortId: quotation.destinationPortId,
        shippingMethodId: quotation.shippingMethodId,
        deliveryTermId: quotation.deliveryTermId,
        paymentTermId: quotation.paymentTermId,
      };
      
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      });
      
      if (response.ok) {
        const newOrder = await response.json();
        alert(`订单创建成功: ${newOrder.orderNumber}`);
        
        // 不再修改报价状态，允许多次转订单
        
        // 跳转到订单详情页面
        router.push(`/orders/${newOrder.id}`);
      } else {
        const errorData = await response.json();
        alert(`订单创建失败: ${errorData.error}`);
      }
    } catch (error) {
      console.error('转换为订单时出错:', error);
      alert('转换为订单时出现错误，请查看控制台了解详情');
    }
  };

  // 复制报价功能
  const handleDuplicateQuotation = async () => {
    console.log('[handleDuplicateQuotation] 开始执行', { quotation: !!quotation, quotationId });
    
    if (!quotation || !quotationId) {
      console.error('[handleDuplicateQuotation] 缺少必要数据', { quotation: !!quotation, quotationId });
      alert('报价数据未加载，请稍后再试');
      return;
    }
    
    console.log('[handleDuplicateQuotation] 显示确认对话框...');
    if (!confirm(`确定要复制报价 ${quotation.quotationNumber} 吗？`)) {
      console.log('[handleDuplicateQuotation] 用户取消操作');
      return;
    }
    
    console.log('[handleDuplicateQuotation] 用户确认，开始调用 API...');
    
    try {
      const response = await fetch(`/api/quotations/${quotationId}/duplicate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          includeNotes: true, // 包含备注
        }),
      });
      
      console.log('[handleDuplicateQuotation] API 响应状态:', response.status);
      
      if (response.ok) {
        const result = await response.json();
        console.log('[handleDuplicateQuotation] 复制成功:', result);
        alert(`报价复制成功！\n新报价号: ${result.quotation.quotationNumber}`);
        
        // 跳转到新报价的详情页
        router.push(`/quotations/${result.quotation.id}`);
      } else {
        const errorData = await response.json();
        console.error('[handleDuplicateQuotation] API 返回错误:', errorData);
        alert(`复制报价失败: ${errorData.error}\n详情: ${errorData.details || ''}`);
      }
    } catch (error) {
      console.error('[handleDuplicateQuotation] 复制报价时出错:', error);
      alert('复制报价时出现错误，请查看控制台了解详情');
    }
  };

  // 开始编辑单个商品价格
  const startEditingPrice = (itemId: string, currentPrice: number) => {
    setEditingItemId(itemId);
    setEditingPrice(currentPrice);
  };

  // 保存单个商品价格修改
  const savePriceEdit = async () => {
    if (!editingItemId || !quotation) return;
    
    try {
      // 更新报价项目
      const updatedItems = quotation.items.map((item: any) => 
        item.id === editingItemId 
          ? { 
              ...item, 
              unitPrice: editingPrice,
              totalAmount: editingPrice * item.quantity
            } 
          : item
      );
      
      // 发送更新请求
      const response = await fetch(`/api/quotations/${quotationId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ items: updatedItems }),
      });
      
      if (response.ok) {
        // 重新加载报价数据
        const updatedResponse = await fetch(`/api/quotations/${quotationId}`);
        const updatedData = await updatedResponse.json();
        setQuotation(updatedData);
        setEditingItemId(null);
        alert('价格更新成功！');
      } else {
        const errorData = await response.json();
        alert(`价格更新失败: ${errorData.error}`);
      }
    } catch (error) {
      console.error('更新价格时出错:', error);
      alert('价格更新失败，请查看控制台了解详情');
    }
  };

  // 取消编辑
  const cancelEdit = () => {
    setEditingItemId(null);
  };

  // 开始批量调价
  const startBulkAdjustment = () => {
    setIsAdjustingAll(true);
    setBulkAdjustment(0);
  };

  // 应用批量调价
  const applyBulkAdjustment = async () => {
    if (!quotation || bulkAdjustment === 0) return;
    
    try {
      // 计算调整后的价格
      const adjustmentFactor = 1 + (bulkAdjustment / 100);
      const updatedItems = quotation.items.map((item: any) => ({
        ...item,
        unitPrice: parseFloat((item.unitPrice * adjustmentFactor).toFixed(2)),
        totalAmount: parseFloat((item.unitPrice * adjustmentFactor * item.quantity).toFixed(2))
      }));
      
      // 发送更新请求
      const response = await fetch(`/api/quotations/${quotationId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ items: updatedItems }),
      });
      
      if (response.ok) {
        // 重新加载报价数据
        const updatedResponse = await fetch(`/api/quotations/${quotationId}`);
        const updatedData = await updatedResponse.json();
        setQuotation(updatedData);
        setIsAdjustingAll(false);
        alert('批量调价成功！');
      } else {
        const errorData = await response.json();
        alert(`批量调价失败: ${errorData.error}`);
      }
    } catch (error) {
      console.error('批量调价时出错:', error);
      alert('批量调价失败，请查看控制台了解详情');
    }
  };

  // 取消批量调价
  const cancelBulkAdjustment = () => {
    setIsAdjustingAll(false);
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="container mx-auto py-6">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            <div className="h-96 bg-gray-200 rounded"></div>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!quotation) {
    return (
      <MainLayout>
        <div className="container mx-auto py-6">
          <div className="text-center py-10">
            <h2 className="text-xl font-semibold">报价未找到</h2>
            <Button onClick={() => router.push('/quotations')} className="mt-4">
              <ArrowLeft className="mr-2 h-4 w-4" />
              返回报价列表
            </Button>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <style jsx>{styles}</style>
      <div className="container mx-auto py-6">
        {/* 优化的标题区域 */}
        <div className="quotation-header">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="quotation-title">报价详情: {quotation.quotationNumber}</h1>
              <p className="quotation-subtitle">查看和管理报价信息</p>
            </div>
            <div className="mt-4 md:mt-0">
              <StatusBadge status={quotation.status} />
            </div>
          </div>
          
          <div className="action-buttons">
            <Button variant="outline" onClick={handleBack}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              返回
            </Button>
            <Button variant="outline" onClick={handleDuplicateQuotation}>
              <Copy className="mr-2 h-4 w-4" />
              复制报价
            </Button>
            <Button variant="outline" onClick={handleEdit}>
              <Pencil className="mr-2 h-4 w-4" />
              编辑
            </Button>
            <Button variant="outline" onClick={handleSend}>
              <Send className="mr-2 h-4 w-4" />
              发送
            </Button>
            {renderExportButtons()}
            <Button variant="outline" onClick={handleCurrencyConvert}>
              <Calculator className="mr-2 h-4 w-4" />
              货币转换
            </Button>
            <Button 
              variant="outline" 
              onClick={handleConvertToOrder}
            >
              <FileText className="mr-2 h-4 w-4" />
              转订单
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              <Trash2 className="mr-2 h-4 w-4" />
              删除
            </Button>
          </div>
        </div>

        {/* 优化的信息展示区域 */}
        <div className="info-grid">
          {/* 客户信息卡片 */}
          <div className="info-card">
            <div className="info-card-title">
              <FileText className="h-5 w-5" />
              客户信息
            </div>
            <div className="space-y-3">
              <div className="info-item">
                <span className="info-label">客户名称</span>
                <span className="info-value">{quotation.customer?.name}</span>
              </div>
              <div className="info-item">
                <span className="info-label">公司</span>
                <span className="info-value">{quotation.customer?.company_cn || quotation.customer?.company_en}</span>
              </div>
              <div className="info-item">
                <span className="info-label">国家</span>
                <span className="info-value">{quotation.customer?.country}</span>
              </div>
              <div className="info-item">
                <span className="info-label">信用等级</span>
                <span className="info-value">{quotation.customer?.creditLevel || 'N/A'}</span>
              </div>
            </div>
          </div>

          {/* 报价信息卡片 */}
          <div className="info-card">
            <div className="info-card-title">
              <Calculator className="h-5 w-5" />
              报价信息
            </div>
            <div className="space-y-3">
              <div className="info-item">
                <span className="info-label">报价号</span>
                <span className="info-value">{quotation.quotationNumber}</span>
              </div>
              <div className="info-item">
                <span className="info-label">贸易条件</span>
                <span className="info-value">
                  <TradeTermsBadge terms={quotation.tradeTerms} />
                </span>
              </div>
              <div className="info-item">
                <span className="info-label">报价日期</span>
                <span className="info-value">{quotation.quotationDate}</span>
              </div>
              <div className="info-item">
                <span className="info-label">到期日</span>
                <span className="info-value">{quotation.expiryDate}</span>
              </div>
              <div className="info-item">
                <span className="info-label">货币</span>
                <span className="info-value">{quotation.currency}</span>
              </div>
              <div className="info-item">
                <span className="info-label">总金额</span>
                <span className="total-amount">
                  {quotation.currency} {
                    // 如果有定价信息，显示包含利润的总价格
                    (pricingInfo?.finalTotalAmount != null)
                      ? pricingInfo.finalTotalAmount.toFixed(2)
                      : quotation.totalAmount.toFixed(2)
                  }
                </span>
              </div>
            </div>
          </div>

          {/* 贸易信息卡片 */}
          <div className="info-card">
            <div className="info-card-title">
              <Package className="h-5 w-5" />
              贸易信息
            </div>
            <div className="space-y-3">
              <div className="info-item">
                <span className="info-label">装运港</span>
                <span className="info-value">{quotation.originPort?.name || quotation.originPortId || 'N/A'}</span>
              </div>
              <div className="info-item">
                <span className="info-label">目的港</span>
                <span className="info-value">{quotation.destinationPort?.name || quotation.destinationPortId || 'N/A'}</span>
              </div>
              <div className="info-item">
                <span className="info-label">运输方式</span>
                <span className="info-value">{quotation.shippingMethod?.name || quotation.shippingMethodId || 'N/A'}</span>
              </div>
              <div className="info-item">
                <span className="info-label">交货条件</span>
                <span className="info-value">{quotation.deliveryTerm?.name || quotation.deliveryTermId || 'N/A'}</span>
              </div>
              <div className="info-item">
                <span className="info-label">付款条件</span>
                <span className="info-value">
                  {quotation.paymentTerm?.name || quotation.paymentTermId || 'N/A'}
                  {quotation.paymentTerm?.name_en && ` (${quotation.paymentTerm.name_en})`}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 报价项目表格 */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div>
                <CardTitle className="flex items-center">
                  <Package className="mr-2 h-5 w-5" />
                  报价项目
                </CardTitle>
                <CardDescription>报价中包含的所有产品和费用</CardDescription>
              </div>
              <div className="mt-2 md:mt-0">
                {isAdjustingAll ? (
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      value={bulkAdjustment}
                      onChange={(e) => setBulkAdjustment(parseFloat(e.target.value) || 0)}
                      placeholder="调整百分比"
                      className="w-24"
                    />
                    <span>%</span>
                    <Button size="sm" onClick={applyBulkAdjustment}>
                      <Save className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="outline" onClick={cancelBulkAdjustment}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <Button size="sm" onClick={startBulkAdjustment}>
                    <Edit className="mr-2 h-4 w-4" />
                    批量调价
                  </Button>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>产品名称</TableHead>
                  <TableHead>SKU</TableHead>
                  <TableHead>数量</TableHead>
                  <TableHead>单位</TableHead>
                  <TableHead className="text-right">单价</TableHead>
                  <TableHead className="text-right">小计</TableHead>
                  <TableHead>备注</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {quotation.items?.map((item: any) => (
                  <TableRow key={item.id}>
                    <TableCell>{item.productName}</TableCell>
                    <TableCell>{item.sku}</TableCell>
                    <TableCell>{item.quantity.toLocaleString()}</TableCell>
                    <TableCell>{item.unit}</TableCell>
                    <TableCell className="text-right">
                      {editingItemId === item.id ? (
                        <Input
                          type="number"
                          value={editingPrice}
                          onChange={(e) => setEditingPrice(parseFloat(e.target.value) || 0)}
                          className="price-input"
                        />
                      ) : (
                        `${quotation.currency} ${
                          // 如果有定价信息，显示包含利润的价格
                          (pricingInfo?.profitMargin != null)
                            ? (item.totalAmount / item.quantity * (1 + pricingInfo.profitMargin)).toFixed(2)
                            : item.unitPrice.toFixed(2)
                        }`
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {quotation.currency} {
                        // 如果有定价信息，显示包含利润的价格
                        (pricingInfo?.profitMargin != null)
                          ? (item.totalAmount * (1 + pricingInfo.profitMargin)).toFixed(2)
                          : item.totalAmount.toFixed(2)
                      }
                    </TableCell>
                    <TableCell>{item.notes || 'N/A'}</TableCell>
                    <TableCell className="text-right">
                      {editingItemId === item.id ? (
                        <div className="edit-actions">
                          <Button size="sm" onClick={savePriceEdit}>
                            <Save className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="outline" onClick={cancelEdit}>
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <Button 
                          size="sm" 
                          variant="outline" 
                          onClick={() => startEditingPrice(item.id, item.unitPrice)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
                <TableRow className="font-semibold bg-muted/50">
                  <TableCell colSpan={6} className="text-right">总计</TableCell>
                  <TableCell className="text-right">
                    {quotation.currency} {
                      // 如果有定价信息，显示包含利润的总价格
                      (pricingInfo?.finalTotalAmount != null)
                        ? pricingInfo.finalTotalAmount.toFixed(2)
                        : quotation.totalAmount.toFixed(2)
                    }
                  </TableCell>
                  <TableCell></TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* 成本计算 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Calculator className="mr-2 h-5 w-5" />
              智能报价计算
            </CardTitle>
            <CardDescription>基于贸易条件和运输距离的自动成本计算</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-medium mb-3 text-lg">报价信息</h3>
                  <div className="space-y-3">
                    <div className="info-item">
                      <span className="info-label">报价编号</span>
                      <span className="info-value">{quotation.quotationNumber}</span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">报价日期</span>
                      <span className="info-value">{quotation.quotationDate}</span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">有效期至</span>
                      <span className="info-value">{quotation.expiryDate}</span>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="font-medium mb-3 text-lg">总金额</h3>
                  <div className="space-y-3">
                    <div className="info-item">
                      <span className="info-label">总报价金额</span>
                      <span className="total-amount">
                        {quotation.currency} {
                          // 如果有定价信息，显示包含利润的总价格
                          (pricingInfo?.finalTotalAmount != null)
                            ? pricingInfo.finalTotalAmount.toFixed(2)
                            : quotation.totalAmount.toFixed(2)
                        }
                      </span>
                    </div>
                    {pricingInfo && pricingInfo.originalTotalAmount != null && (
                      <div className="text-sm text-muted-foreground">
                        <div className="info-item">
                          <span className="info-label">成本</span>
                          <span className="info-value">
                            {quotation.currency} {pricingInfo.originalTotalAmount.toFixed(2)}
                          </span>
                        </div>
                        {pricingInfo.profitAmount != null && pricingInfo.profitMargin != null && (
                          <div className="info-item">
                            <span className="info-label">利润</span>
                            <span className="info-value">
                              {quotation.currency} {pricingInfo.profitAmount.toFixed(2)} ({(pricingInfo.profitMargin * 100).toFixed(1)}%)
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                    <p className="text-sm text-muted-foreground mt-3">
                      * 此报价包含所有相关费用，有效期至{quotation.expiryDate}
                    </p>
                  </div>
                </div>
              </div>

              <div className="section-divider"></div>

              <div>
                <h3 className="font-medium mb-3 text-lg">费用说明</h3>
                {user?.role === 'admin' ? (
                  // 管理员可以看到完整成本分解
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>成本类型</TableHead>
                        <TableHead>说明</TableHead>
                        <TableHead className="text-right">金额</TableHead>
                        <TableHead className="text-right">占比</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {quotation.costBreakdowns?.map((cost: any) => (
                        <TableRow key={cost.id}>
                          <TableCell>
                            <CostTypeBadge type={cost.costType} />
                          </TableCell>
                          <TableCell>{cost.description}</TableCell>
                          <TableCell className="text-right">
                            {cost.currency} {cost.amount.toFixed(2)}
                          </TableCell>
                          <TableCell className="text-right">
                            {cost.percentage?.toFixed(1) || 'N/A'}%
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  // 客户只能看到简化的费用说明
                  <div className="space-y-4">
                    <p className="text-muted-foreground">
                      此报价已包含产品成本、运输费用、关税、保险费、手续费及其他相关费用。
                    </p>
                    <p className="text-muted-foreground">
                      我们致力于提供完整、透明的报价，确保您收到物有所值的产品和服务。
                    </p>
                    <div className="bg-secondary p-4 rounded-md">
                      <p className="font-medium mb-2">报价优势</p>
                      <ul className="list-disc list-inside space-y-1 text-sm">
                        <li>专业的产品质量保证</li>
                        <li>高效的物流配送服务</li>
                        <li>完善的售后服务支持</li>
                        <li>灵活的付款条件</li>
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}