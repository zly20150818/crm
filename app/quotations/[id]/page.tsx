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
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from "@/components/ui/tabs";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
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
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { QuotationStatus, TradeTerms, CostType } from "@/types/trade";
import { quotationCalculationService } from "@/services/trade/QuotationCalculationService";
import { MainLayout } from "@/components/layout/main-layout";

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
  const [quotation, setQuotation] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [pricingInfo, setPricingInfo] = useState<any>(null); // 添加定价信息状态
  
  // 使用React.use解包params
  const { id: quotationId } = use(params);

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
      router.push(`/quotations/create/wizard?editId=${quotationId}`);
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

  const handleConvertToOrder = () => {
    // 这里应该实现转换为订单的逻辑
    alert('转换为订单功能将在后续版本中实现');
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
  const handleSend = () => {
    alert('发送报价功能将在后续版本中实现');
  };

  // 导出报价
  const handleExport = () => {
    alert('导出报价功能将在后续版本中实现');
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
      <div className="container mx-auto py-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <Button variant="outline" onClick={handleBack}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              返回
            </Button>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">报价详情: {quotation.quotationNumber}</h1>
              <p className="text-muted-foreground">查看和管理报价信息</p>
            </div>
          </div>
          <div className="flex space-x-2">
            <Button variant="outline" onClick={handleEdit}>
              <Pencil className="mr-2 h-4 w-4" />
              编辑
            </Button>
            <Button variant="outline" onClick={handleSend}>
              <Send className="mr-2 h-4 w-4" />
              发送
            </Button>
            <Button variant="outline" onClick={handleExport}>
              <FileDown className="mr-2 h-4 w-4" />
              导出
            </Button>
            <Button variant="outline" onClick={handleCurrencyConvert}>
              <Calculator className="mr-2 h-4 w-4" />
              货币转换
            </Button>
            <Button variant="outline" onClick={handleConvertToOrder}>
              <Copy className="mr-2 h-4 w-4" />
              转订单
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              <Trash2 className="mr-2 h-4 w-4" />
              删除
            </Button>
          </div>
        </div>

        <Tabs defaultValue="overview">
          <TabsList>
            <TabsTrigger value="overview">概览</TabsTrigger>
            <TabsTrigger value="items">报价项目</TabsTrigger>
            <TabsTrigger value="calculation">成本计算</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <div className="grid gap-6 md:grid-cols-3">
              <div className="md:col-span-2 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <FileText className="mr-2 h-4 w-4" />
                      客户信息
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">客户名称</span>
                        <span>{quotation.customer?.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">公司</span>
                        <span>{quotation.customer?.company_cn || quotation.customer?.company_en}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">国家</span>
                        <span>{quotation.customer?.country}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">信用等级</span>
                        <span>{quotation.customer?.creditLevel || 'N/A'}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Package className="mr-2 h-4 w-4" />
                      报价项目
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>产品名称</TableHead>
                          <TableHead>SKU</TableHead>
                          <TableHead>数量</TableHead>
                          <TableHead>单价</TableHead>
                          <TableHead>小计</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {quotation.items?.map((item: any) => (
                          <TableRow key={item.id}>
                            <TableCell>{item.productName}</TableCell>
                            <TableCell>{item.sku}</TableCell>
                            <TableCell>{item.quantity.toLocaleString()}</TableCell>
                            <TableCell>
                              {quotation.currency} {
                                // 如果有定价信息，显示包含利润的价格
                                pricingInfo 
                                  ? (item.totalAmount / item.quantity * (1 + pricingInfo.profitMargin)).toFixed(2)
                                  : item.unitPrice.toFixed(2)
                              }
                            </TableCell>
                            <TableCell>
                              {quotation.currency} {
                                // 如果有定价信息，显示包含利润的价格
                                pricingInfo 
                                  ? (item.totalAmount * (1 + pricingInfo.profitMargin)).toFixed(2)
                                  : item.totalAmount.toFixed(2)
                              }
                            </TableCell>
                          </TableRow>
                        ))}
                        <TableRow className="font-semibold">
                          <TableCell colSpan={4} className="text-right">总计</TableCell>
                          <TableCell>
                            {quotation.currency} {
                              // 如果有定价信息，显示包含利润的总价格
                              pricingInfo 
                                ? pricingInfo.finalTotalAmount.toFixed(2)
                                : quotation.items?.reduce((sum: number, item: any) => sum + item.totalAmount, 0).toFixed(2)
                            }
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <FileText className="mr-2 h-4 w-4" />
                      报价信息
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">报价号</span>
                        <span>{quotation.quotationNumber}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">状态</span>
                        <StatusBadge status={quotation.status} />
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">贸易条件</span>
                        <TradeTermsBadge terms={quotation.tradeTerms} />
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">报价日期</span>
                        <span>{quotation.quotationDate}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">到期日</span>
                        <span>{quotation.expiryDate}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">货币</span>
                        <span>{quotation.currency}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">起运国</span>
                        <span>{quotation.originCountry || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">目的国</span>
                        <span>{quotation.destinationCountry || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">贸易术语地点</span>
                        <span>{quotation.incotermsPlace || 'N/A'}</span>
                      </div>
                      {/* 显示付款条件 */}
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">付款条件</span>
                        <span>
                          {quotation.paymentTerm?.name || quotation.paymentTermId || 'N/A'}
                          {quotation.paymentTerm?.name_en && ` (${quotation.paymentTerm.name_en})`}
                        </span>
                      </div>
                      {/* 显示最终价格信息 */}
                      {pricingInfo && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">最终报价</span>
                          <span className="font-bold text-primary">
                            {quotation.currency} {pricingInfo.finalTotalAmount.toFixed(2)}
                          </span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {quotation.notes && (
                  <Card>
                    <CardHeader>
                      <CardTitle>备注</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p>{quotation.notes}</p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="items">
            <Card>
              <CardHeader>
                <CardTitle>报价项目详情</CardTitle>
                <CardDescription>报价中包含的所有产品和费用</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>产品名称</TableHead>
                      <TableHead>SKU</TableHead>
                      <TableHead>数量</TableHead>
                      <TableHead>单位</TableHead>
                      <TableHead>单价</TableHead>
                      <TableHead>小计</TableHead>
                      <TableHead>备注</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {quotation.items?.map((item: any) => (
                      <TableRow key={item.id}>
                        <TableCell>{item.productName}</TableCell>
                        <TableCell>{item.sku}</TableCell>
                        <TableCell>{item.quantity.toLocaleString()}</TableCell>
                        <TableCell>{item.unit}</TableCell>
                        <TableCell>
                          {quotation.currency} {
                            // 如果有定价信息，显示包含利润的价格
                            pricingInfo 
                              ? (item.totalAmount / item.quantity * (1 + pricingInfo.profitMargin)).toFixed(2)
                              : item.unitPrice.toFixed(2)
                          }
                        </TableCell>
                        <TableCell>
                          {quotation.currency} {
                            // 如果有定价信息，显示包含利润的价格
                            pricingInfo 
                              ? (item.totalAmount * (1 + pricingInfo.profitMargin)).toFixed(2)
                              : item.totalAmount.toFixed(2)
                          }
                        </TableCell>
                        <TableCell>{item.notes || 'N/A'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="calculation">
            <div className="grid gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Calculator className="mr-2 h-4 w-4" />
                    智能报价计算
                  </CardTitle>
                  <CardDescription>基于贸易条件和运输距离的自动成本计算</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h3 className="font-medium mb-2">报价信息</h3>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">报价编号</span>
                            <span>{quotation.quotationNumber}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">报价日期</span>
                            <span>{quotation.quotationDate}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">有效期至</span>
                            <span>{quotation.expiryDate}</span>
                          </div>
                        </div>
                      </div>
                      <div>
                        <h3 className="font-medium mb-2">总金额</h3>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between items-center">
                            <span className="text-muted-foreground">总报价金额</span>
                            <span className="text-2xl font-bold text-primary">
                              {quotation.currency} {
                                // 如果有定价信息，显示包含利润的总价格
                                pricingInfo 
                                  ? pricingInfo.finalTotalAmount.toFixed(2)
                                  : quotation.totalAmount.toFixed(2)
                              }
                            </span>
                          </div>
                          {pricingInfo && (
                            <div className="text-xs text-muted-foreground">
                              <p>成本: {quotation.currency} {pricingInfo.originalTotalAmount.toFixed(2)}</p>
                              <p>利润: {quotation.currency} {pricingInfo.profitAmount.toFixed(2)} ({(pricingInfo.profitMargin * 100).toFixed(1)}%)</p>
                            </div>
                          )}
                          <p className="text-xs text-muted-foreground mt-2">
                            * 此报价包含所有相关费用，有效期至{quotation.expiryDate}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="font-medium mb-2">费用说明</h3>
                      {user?.role === 'admin' ? (
                        // 管理员可以看到完整成本分解
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>成本类型</TableHead>
                              <TableHead>说明</TableHead>
                              <TableHead>金额</TableHead>
                              <TableHead>占比</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {quotation.costBreakdowns?.map((cost: any) => (
                              <TableRow key={cost.id}>
                                <TableCell>
                                  <CostTypeBadge type={cost.costType} />
                                </TableCell>
                                <TableCell>{cost.description}</TableCell>
                                <TableCell>{cost.currency} {cost.amount.toFixed(2)}</TableCell>
                                <TableCell>{cost.percentage?.toFixed(1) || 'N/A'}%</TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      ) : (
                        // 客户只能看到简化的费用说明
                        <div className="space-y-2 text-sm">
                          <p className="text-muted-foreground">
                            此报价已包含产品成本、运输费用、关税、保险费、手续费及其他相关费用。
                          </p>
                          <p className="text-muted-foreground">
                            我们致力于提供完整、透明的报价，确保您收到物有所值的产品和服务。
                          </p>
                          <div className="bg-secondary p-3 rounded-md mt-2">
                            <p className="text-sm font-medium">报价优势</p>
                            <ul className="list-disc list-inside text-xs space-y-1 mt-1">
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
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
}