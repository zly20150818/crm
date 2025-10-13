"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from "@/components/ui/tabs";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { 
  Input 
} from "@/components/ui/input";
import { 
  Label 
} from "@/components/ui/label";
import {
  ArrowLeft,
  Eye,
  Edit,
  Download,
  FileText,
  Package,
  DollarSign,
  Calendar,
  MapPin,
  Calculator,
  AlertTriangle,
  CheckCircle,
  Clock,
  MessageCircle,
  Plus,
  Trash2
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { QuotationStatus, TradeTerms, CostType, Order } from "@/types/trade";

// Mock data for a single quotation
const mockQuotation = {
  id: "quo_001",
  quotationNumber: "QP2024120001",
  customerName: "ABC Trading Co.",
  customer: {
    id: "cust_001",
    name: "ABC Trading Co.",
    company: "ABC Trading Company Ltd.",
    phone: "+1 234 567 890",
    email: "contact@abctrading.com",
    country: "美国",
    address: "123 Main Street, New York, NY 10001",
    creditLevel: "A",
  },
  quotationDate: "2024-12-01",
  expiryDate: "2024-12-31",
  tradeTerms: "FOB" as TradeTerms,
  status: "ACCEPTED" as QuotationStatus,
  currency: "USD",
  totalAmount: 45600.00,
  originCountry: "中国",
  destinationCountry: "美国",
  incotermsPlace: "上海港",
  paymentTerms: "30% TT in advance, 70% against B/L copy",
  notes: "客户要求特殊包装，需要防潮处理",
  items: [
    {
      id: "item_001",
      productId: "prod_001",
      productName: "高品质LED灯具",
      sku: "LED-LT-20W",
      quantity: 500,
      unitPrice: 80.00,
      totalAmount: 40000.00,
      notes: "白色款，带遥控器"
    },
    {
      id: "item_002",
      productId: "prod_002",
      productName: "LED驱动电源",
      sku: "LED-PS-20W",
      quantity: 500,
      unitPrice: 10.00,
      totalAmount: 5000.00,
      notes: "与灯具配套"
    },
    {
      id: "item_003",
      productId: "prod_003",
      productName: "安装支架",
      sku: "LED-MNT-001",
      quantity: 500,
      unitPrice: 1.20,
      totalAmount: 600.00,
      notes: "不锈钢材质"
    }
  ],
  costBreakdowns: [
    {
      id: "cost_001",
      costType: "PRODUCT_COST" as CostType,
      description: "产品成本",
      amount: 35000.00,
      currency: "USD",
      percentage: 76.7
    },
    {
      id: "cost_002",
      costType: "DOMESTIC_FREIGHT" as CostType,
      description: "国内运费",
      amount: 2500.00,
      currency: "USD",
      percentage: 5.5
    },
    {
      id: "cost_003",
      costType: "EXPORT_DUTY" as CostType,
      description: "出口关税",
      amount: 1200.00,
      currency: "USD",
      percentage: 2.6
    },
    {
      id: "cost_004",
      costType: "INSURANCE" as CostType,
      description: "保险费",
      amount: 800.00,
      currency: "USD",
      percentage: 1.8
    },
    {
      id: "cost_005",
      costType: "HANDLING_FEE" as CostType,
      description: "手续费",
      amount: 1500.00,
      currency: "USD",
      percentage: 3.3
    },
    {
      id: "cost_006",
      costType: "OTHER" as CostType,
      description: "其他费用",
      amount: 4600.00,
      currency: "USD",
      percentage: 10.1
    }
  ],
  associatedOrder: {
    id: "ord_001",
    orderNumber: "FOB2024120001"
  } as Order
};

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
  const [showConvertDialog, setShowConvertDialog] = useState(false);

  useEffect(() => {
    // In a real app, we would fetch the quotation from the API
    // using the quotation ID from the URL params
    setQuotation(mockQuotation);
    setLoading(false);
  }, []);

  const handleBack = () => {
    router.push('/quotations');
  };

  const handleEditQuotation = () => {
    router.push(`/quotations/${quotation.id}/edit`);
  };

  const handleConvertToOrder = () => {
    setShowConvertDialog(true);
  };

  const confirmConvertToOrder = () => {
    // In a real app, we would convert the quotation to an order via API
    console.log(`Converting quotation ${quotation.id} to order`);
    alert(`报价已成功转换为订单: ${quotation.associatedOrder.orderNumber}`);
    setShowConvertDialog(false);
    // Refresh the quotation status
    setQuotation({
      ...quotation,
      status: "CONVERTED"
    });
  };

  if (loading) {
    return (
      <div className="container mx-auto py-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          <div className="h-96 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (!quotation) {
    return (
      <div className="container mx-auto py-6">
        <div className="text-center py-10">
          <h2 className="text-xl font-semibold">报价未找到</h2>
          <Button onClick={handleBack} className="mt-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            返回报价列表
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <Button variant="outline" onClick={handleBack}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            返回
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{quotation.quotationNumber}</h1>
            <p className="text-muted-foreground">客户: {quotation.customerName}</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <StatusBadge status={quotation.status} />
          <TradeTermsBadge terms={quotation.tradeTerms} />
          <Button onClick={handleEditQuotation}>
            <Edit className="mr-2 h-4 w-4" />
            编辑
          </Button>
          {quotation.status === 'ACCEPTED' && (
            <Button onClick={handleConvertToOrder}>
              <FileText className="mr-2 h-4 w-4" />
              转换为订单
            </Button>
          )}
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">概览</TabsTrigger>
          <TabsTrigger value="items">报价项目</TabsTrigger>
          <TabsTrigger value="costBreakdown">成本分解</TabsTrigger>
          <TabsTrigger value="calculation">智能计算</TabsTrigger>
          <TabsTrigger value="communication">沟通记录</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">报价总额</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{quotation.currency} {quotation.totalAmount.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">贸易条件: {quotation.tradeTerms}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">项目数量</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{quotation.items.length}</div>
                <p className="text-xs text-muted-foreground">产品种类</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">报价日期</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{quotation.quotationDate}</div>
                <p className="text-xs text-muted-foreground">已发送</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">到期日</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{quotation.expiryDate}</div>
                <p className="text-xs text-muted-foreground">有效期</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <MapPin className="mr-2 h-4 w-4" />
                  客户信息
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">客户名称</span>
                    <span>{quotation.customer.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">公司</span>
                    <span>{quotation.customer.company}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">邮箱</span>
                    <span>{quotation.customer.email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">电话</span>
                    <span>{quotation.customer.phone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">国家</span>
                    <span>{quotation.customer.country}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">地址</span>
                    <span>{quotation.customer.address}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">信用等级</span>
                    <Badge variant={quotation.customer.creditLevel === 'A' ? 'success' : 'default'}>
                      {quotation.customer.creditLevel}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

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
                    <span className="text-muted-foreground">贸易条件</span>
                    <TradeTermsBadge terms={quotation.tradeTerms} />
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">起运国</span>
                    <span>{quotation.originCountry}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">目的国</span>
                    <span>{quotation.destinationCountry}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">贸易术语地点</span>
                    <span>{quotation.incotermsPlace}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">付款条件</span>
                    <span>{quotation.paymentTerms}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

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
        </TabsContent>

        <TabsContent value="items">
          <Card>
            <CardHeader>
              <CardTitle>报价项目</CardTitle>
              <CardDescription>报价包含的产品和数量明细</CardDescription>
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
                    <TableHead>备注</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {quotation.items.map((item: any) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.productName}</TableCell>
                      <TableCell>{item.sku}</TableCell>
                      <TableCell>{item.quantity.toLocaleString()}</TableCell>
                      <TableCell>{quotation.currency} {item.unitPrice.toFixed(2)}</TableCell>
                      <TableCell>{quotation.currency} {item.totalAmount.toFixed(2)}</TableCell>
                      <TableCell>{item.notes}</TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="font-semibold">
                    <TableCell colSpan={4} className="text-right">总计</TableCell>
                    <TableCell>{quotation.currency} {quotation.totalAmount.toFixed(2)}</TableCell>
                    <TableCell></TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="costBreakdown">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Calculator className="mr-2 h-4 w-4" />
                成本分解
              </CardTitle>
              <CardDescription>报价中各项成本的详细分解</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>成本类型</TableHead>
                    <TableHead>描述</TableHead>
                    <TableHead>金额</TableHead>
                    <TableHead>占比</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {quotation.costBreakdowns.map((cost: any) => (
                    <TableRow key={cost.id}>
                      <TableCell>
                        <CostTypeBadge type={cost.costType} />
                      </TableCell>
                      <TableCell>{cost.description}</TableCell>
                      <TableCell>{quotation.currency} {cost.amount.toFixed(2)}</TableCell>
                      <TableCell>{cost.percentage?.toFixed(1)}%</TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="font-semibold">
                    <TableCell colSpan={2} className="text-right">总计</TableCell>
                    <TableCell>{quotation.currency} {quotation.totalAmount.toFixed(2)}</TableCell>
                    <TableCell>100.0%</TableCell>
                  </TableRow>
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
                      <h3 className="font-medium mb-2">计算参数</h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">贸易条件</span>
                          <span>{quotation.tradeTerms}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">起运地</span>
                          <span>{quotation.incotermsPlace}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">目的地</span>
                          <span>{quotation.destinationCountry}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">总重量</span>
                          <span>2500 kg</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">总体积</span>
                          <span>15.5 m³</span>
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="font-medium mb-2">计算结果</h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">基础产品成本</span>
                          <span>{quotation.currency} 35,000.00</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">国内运费</span>
                          <span>{quotation.currency} 2,500.00</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">出口关税</span>
                          <span>{quotation.currency} 1,200.00</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">保险费</span>
                          <span>{quotation.currency} 800.00</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">其他费用</span>
                          <span>{quotation.currency} 6,100.00</span>
                        </div>
                        <div className="border-t pt-2 mt-2 font-semibold flex justify-between">
                          <span>总报价</span>
                          <span>{quotation.currency} 45,600.00</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-secondary/30 p-4 rounded-lg">
                    <h3 className="font-medium mb-2">计算说明</h3>
                    <p className="text-sm text-muted-foreground">
                      本报价基于以下计算模型：
                    </p>
                    <ul className="list-disc list-inside text-sm text-muted-foreground mt-2 space-y-1">
                      <li>产品成本：根据产品规格和数量计算</li>
                      <li>国内运费：根据重量、体积和运输距离计算</li>
                      <li>出口关税：根据产品类型和目的国计算</li>
                      <li>保险费：通常为基础金额的1-3%</li>
                      <li>其他费用：包括手续费、银行费用等</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="communication">
          <Card>
            <CardHeader>
              <CardTitle>沟通记录</CardTitle>
              <CardDescription>与客户的沟通历史</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex space-x-4">
                  <div className="flex-shrink-0">
                    <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center text-white">
                      {user?.firstName?.[0]}
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="bg-secondary rounded-lg p-4">
                      <p className="font-medium">张经理</p>
                      <p className="text-sm mt-1">关于报价QP2024120001的详细说明</p>
                      <p className="text-xs text-muted-foreground mt-2">2024-12-01 10:30</p>
                    </div>
                  </div>
                </div>
                
                <div className="flex space-x-4">
                  <div className="flex-shrink-0">
                    <div className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground">
                      C
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="bg-primary text-primary-foreground rounded-lg p-4">
                      <p className="font-medium">ABC Trading Co.</p>
                      <p className="text-sm mt-1">收到报价，需要内部讨论，下周回复</p>
                      <p className="text-xs text-muted-foreground mt-2">2024-12-02 11:15</p>
                    </div>
                  </div>
                </div>
                
                <div className="flex space-x-4">
                  <div className="flex-shrink-0">
                    <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center text-white">
                      {user?.firstName?.[0]}
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="bg-secondary rounded-lg p-4">
                      <p className="font-medium">李专员</p>
                      <p className="text-sm mt-1">确认报价有效期至12月31日，如有需要可适当延长</p>
                      <p className="text-xs text-muted-foreground mt-2">2024-12-03 09:45</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="mt-6 flex space-x-2">
                <Input placeholder="输入消息..." />
                <Button>
                  <MessageCircle className="mr-2 h-4 w-4" />
                  发送
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Convert to Order Dialog */}
      <Dialog open={showConvertDialog} onOpenChange={setShowConvertDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>确认转换为订单</DialogTitle>
            <DialogDescription>
              您确定要将此报价转换为订单吗？此操作将创建一个新的订单记录。
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <div className="bg-secondary/30 p-4 rounded-lg">
              <p className="font-medium">报价信息:</p>
              <p className="text-sm mt-1">报价号: {quotation.quotationNumber}</p>
              <p className="text-sm">客户: {quotation.customerName}</p>
              <p className="text-sm">金额: {quotation.currency} {quotation.totalAmount.toFixed(2)}</p>
            </div>
          </div>
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setShowConvertDialog(false)}>
              取消
            </Button>
            <Button onClick={confirmConvertToOrder}>
              确认转换
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}