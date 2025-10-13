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
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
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
  Truck,
  FileCheck,
  Workflow,
  AlertTriangle,
  CheckCircle,
  Clock,
  MessageCircle,
  Plus,
  Trash2
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";

// Mock data for a single order
const mockOrder = {
  id: "ord_001",
  orderNumber: "FOB2024120001",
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
  orderDate: "2024-12-01",
  deliveryDate: "2025-01-15",
  tradeTerms: "FOB",
  status: "IN_PROGRESS",
  currency: "USD",
  totalAmount: 45600.00,
  totalWeight: 2500,
  totalVolume: 15.5,
  incotermsPlace: "上海港",
  originCountry: "中国",
  destinationCountry: "美国",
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
  payments: [
    {
      id: "pay_001",
      amount: 13680.00,
      currency: "USD",
      paymentDate: "2024-12-02",
      paymentMethod: "T_T",
      transactionRef: "TT-2024-120001",
      notes: "预付款30%"
    }
  ],
  workflow: {
    currentStep: "PRODUCTION_START",
    status: "IN_PROGRESS",
    startedAt: "2024-12-05",
    steps: [
      {
        id: "step-inquiry",
        name: "客户询盘",
        status: "COMPLETED",
        completedAt: "2024-12-01",
        responsibleUser: "张经理"
      },
      {
        id: "step-quotation",
        name: "产品报价",
        status: "COMPLETED",
        completedAt: "2024-12-02",
        responsibleUser: "李专员"
      },
      {
        id: "step-contract",
        name: "合同签署",
        status: "COMPLETED",
        completedAt: "2024-12-03",
        responsibleUser: "王法务"
      },
      {
        id: "step-production",
        name: "生产安排",
        status: "IN_PROGRESS",
        startedAt: "2024-12-05",
        responsibleUser: "赵生产"
      },
      {
        id: "step-inspection",
        name: "质检包装",
        status: "PENDING",
        responsibleUser: "孙质检"
      },
      {
        id: "step-export-clearance",
        name: "报关出口",
        status: "PENDING",
        responsibleUser: "钱报关"
      },
      {
        id: "step-shipping",
        name: "装船离港",
        status: "PENDING",
        responsibleUser: "周物流"
      },
      {
        id: "step-document-send",
        name: "单证寄送",
        status: "PENDING",
        responsibleUser: "吴单证"
      },
      {
        id: "step-payment",
        name: "收款确认",
        status: "PENDING",
        responsibleUser: "郑财务"
      }
    ]
  },
  documents: [
    {
      id: "doc_001",
      fileName: "PI-FOB2024120001.pdf",
      type: "PROFORMA_INVOICE",
      uploadedAt: "2024-12-02",
      uploadedBy: "李专员"
    },
    {
      id: "doc_002",
      fileName: "CI-FOB2024120001.pdf",
      type: "COMMERCIAL_INVOICE",
      uploadedAt: "2024-12-05",
      uploadedBy: "吴单证"
    },
    {
      id: "doc_003",
      fileName: "PL-FOB2024120001.pdf",
      type: "PACKING_LIST",
      uploadedAt: "2024-12-05",
      uploadedBy: "吴单证"
    }
  ]
};

// Status badge component
const StatusBadge = ({ status }: { status: string }) => {
  const statusConfig: Record<string, { text: string; variant: "default" | "secondary" | "destructive" | "outline" | "success" | "warning" }> = {
    PENDING: { text: "待处理", variant: "secondary" },
    CONFIRMED: { text: "已确认", variant: "default" },
    IN_PRODUCTION: { text: "生产中", variant: "default" },
    QUALITY_CHECK: { text: "质检中", variant: "default" },
    AWAITING_EXPORT: { text: "待出口", variant: "default" },
    EXPORTED: { text: "已出口", variant: "success" },
    IN_TRANSIT: { text: "运输中", variant: "default" },
    DELIVERED: { text: "已交付", variant: "success" },
    COMPLETED: { text: "已完成", variant: "success" },
    CANCELLED: { text: "已取消", variant: "destructive" },
  };

  const config = statusConfig[status] || { text: status, variant: "outline" };
  
  return (
    <Badge variant={config.variant}>
      {config.text}
    </Badge>
  );
};

// Trade terms badge component
const TradeTermsBadge = ({ terms }: { terms: string }) => {
  const termConfig: Record<string, { text: string; variant: "default" | "secondary" | "destructive" | "outline" | "success" | "warning" }> = {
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

// Step status badge component
const StepStatusBadge = ({ status }: { status: string }) => {
  const statusConfig: Record<string, { text: string; variant: "default" | "secondary" | "destructive" | "outline" | "success" | "warning" }> = {
    PENDING: { text: "待处理", variant: "secondary" },
    IN_PROGRESS: { text: "进行中", variant: "default" },
    COMPLETED: { text: "已完成", variant: "success" },
    FAILED: { text: "失败", variant: "destructive" },
  };

  const config = statusConfig[status] || { text: status, variant: "outline" };
  
  return (
    <Badge variant={config.variant}>
      {config.text}
    </Badge>
  );
};

export default function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { user } = useAuth();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showDocumentUpload, setShowDocumentUpload] = useState(false);
  const [documentFile, setDocumentFile] = useState<File | null>(null);
  const [documentType, setDocumentType] = useState("");

  useEffect(() => {
    // In a real app, we would fetch the order from the API
    // using the order ID from the URL params
    setOrder(mockOrder);
    setLoading(false);
  }, []);

  const handleBack = () => {
    router.push('/orders');
  };

  const handleEditOrder = () => {
    router.push(`/orders/${order.id}/edit`);
  };

  const handleViewWorkflow = () => {
    router.push(`/orders/${order.id}/workflow`);
  };

  const handleDownloadDocument = (documentId: string) => {
    // In a real app, we would download the actual document
    console.log(`Downloading document: ${documentId}`);
  };

  const handleDocumentUpload = () => {
    if (!documentFile || !documentType) {
      alert('请选择文件类型和上传文件');
      return;
    }
    
    // In a real app, we would upload the document to the server
    console.log(`Uploading document: ${documentFile.name} as type ${documentType}`);
    setShowDocumentUpload(false);
    setDocumentFile(null);
    setDocumentType("");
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

  if (!order) {
    return (
      <div className="container mx-auto py-6">
        <div className="text-center py-10">
          <h2 className="text-xl font-semibold">订单未找到</h2>
          <Button onClick={handleBack} className="mt-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            返回订单列表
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
            <h1 className="text-3xl font-bold tracking-tight">{order.orderNumber}</h1>
            <p className="text-muted-foreground">客户: {order.customerName}</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <StatusBadge status={order.status} />
          <TradeTermsBadge terms={order.tradeTerms} />
          <Button onClick={handleEditOrder}>
            <Edit className="mr-2 h-4 w-4" />
            编辑
          </Button>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">概览</TabsTrigger>
          <TabsTrigger value="items">订单项目</TabsTrigger>
          <TabsTrigger value="workflow">工作流</TabsTrigger>
          <TabsTrigger value="payments">付款记录</TabsTrigger>
          <TabsTrigger value="documents">文档</TabsTrigger>
          <TabsTrigger value="communication">沟通记录</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">订单总额</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{order.currency} {order.totalAmount.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">贸易条件: {order.tradeTerms}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">总重量</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{order.totalWeight.toLocaleString()} kg</div>
                <p className="text-xs text-muted-foreground">体积: {order.totalVolume} m³</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">订单日期</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{order.orderDate}</div>
                <p className="text-xs text-muted-foreground">已下单</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">交期</CardTitle>
                <Truck className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{order.deliveryDate}</div>
                <p className="text-xs text-muted-foreground">预计交付</p>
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
                    <span>{order.customer.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">公司</span>
                    <span>{order.customer.company}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">邮箱</span>
                    <span>{order.customer.email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">电话</span>
                    <span>{order.customer.phone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">国家</span>
                    <span>{order.customer.country}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">地址</span>
                    <span>{order.customer.address}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">信用等级</span>
                    <Badge variant={order.customer.creditLevel === 'A' ? 'success' : 'default'}>
                      {order.customer.creditLevel}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <FileCheck className="mr-2 h-4 w-4" />
                  订单信息
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">订单号</span>
                    <span>{order.orderNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">贸易条件</span>
                    <TradeTermsBadge terms={order.tradeTerms} />
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">起运国</span>
                    <span>{order.originCountry}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">目的国</span>
                    <span>{order.destinationCountry}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">贸易术语地点</span>
                    <span>{order.incotermsPlace}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">付款条件</span>
                    <span>{order.paymentTerms}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {order.notes && (
            <Card>
              <CardHeader>
                <CardTitle>备注</CardTitle>
              </CardHeader>
              <CardContent>
                <p>{order.notes}</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="items">
          <Card>
            <CardHeader>
              <CardTitle>订单项目</CardTitle>
              <CardDescription>订单包含的产品和数量明细</CardDescription>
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
                  {order.items.map((item: any) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.productName}</TableCell>
                      <TableCell>{item.sku}</TableCell>
                      <TableCell>{item.quantity.toLocaleString()}</TableCell>
                      <TableCell>{order.currency} {item.unitPrice.toFixed(2)}</TableCell>
                      <TableCell>{order.currency} {item.totalAmount.toFixed(2)}</TableCell>
                      <TableCell>{item.notes}</TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="font-semibold">
                    <TableCell colSpan={4} className="text-right">总计</TableCell>
                    <TableCell>{order.currency} {order.totalAmount.toFixed(2)}</TableCell>
                    <TableCell></TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="workflow">
          <div className="grid gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center">
                  <Workflow className="mr-2 h-4 w-4" />
                  工作流状态
                </CardTitle>
                <div className="flex items-center space-x-2">
                  <StatusBadge status={order.workflow.status} />
                  <Button variant="outline" onClick={handleViewWorkflow}>
                    <Eye className="mr-2 h-4 w-4" />
                    查看流程图
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Clock className="mr-2 h-4 w-4" />
                    <span>工作流开始于: {order.workflow.startedAt}</span>
                  </div>
                  
                  <div className="relative">
                    {/* Progress line */}
                    <div className="absolute left-4 top-0 h-full w-0.5 bg-gray-200 -z-10 ml-2.5"></div>
                    
                    {order.workflow.steps.map((step: any, index: number) => (
                      <div key={step.id} className="relative flex items-start pb-6 last:pb-0">
                        <div className={`absolute left-0 flex h-8 w-8 items-center justify-center rounded-full ${step.status === 'COMPLETED' ? 'bg-green-500' : step.status === 'IN_PROGRESS' ? 'bg-blue-500 animate-pulse' : 'bg-gray-300'}`}>
                          {step.status === 'COMPLETED' ? (
                            <CheckCircle className="h-5 w-5 text-white" />
                          ) : step.status === 'IN_PROGRESS' ? (
                            <Clock className="h-5 w-5 text-white" />
                          ) : (
                            <div className="h-5 w-5 rounded-full bg-gray-100"></div>
                          )}
                        </div>
                        
                        <div className="ml-12 flex-1">
                          <div className="flex items-center justify-between">
                            <h3 className="font-medium">{step.name}</h3>
                            <StepStatusBadge status={step.status} />
                          </div>
                          
                          <p className="text-sm text-muted-foreground mt-1">
                            负责人: {step.responsibleUser}
                          </p>
                          
                          {step.completedAt && (
                            <p className="text-xs text-muted-foreground mt-1">
                              完成于: {step.completedAt}
                            </p>
                          )}
                          
                          {step.startedAt && !step.completedAt && (
                            <p className="text-xs text-muted-foreground mt-1">
                              开始于: {step.startedAt}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="payments">
          <Card>
            <CardHeader>
              <CardTitle>付款记录</CardTitle>
              <CardDescription>订单的付款情况明细</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>金额</TableHead>
                    <TableHead>货币</TableHead>
                    <TableHead>付款日期</TableHead>
                    <TableHead>付款方式</TableHead>
                    <TableHead>交易参考号</TableHead>
                    <TableHead>备注</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {order.payments.map((payment: any) => (
                    <TableRow key={payment.id}>
                      <TableCell className="font-medium">{order.currency} {payment.amount.toFixed(2)}</TableCell>
                      <TableCell>{payment.currency}</TableCell>
                      <TableCell>{payment.paymentDate}</TableCell>
                      <TableCell>
                        {payment.paymentMethod === 'T_T' ? '电汇' : 
                         payment.paymentMethod === 'L_C' ? '信用证' : 
                         payment.paymentMethod === 'D_P' ? '承兑交单' : 
                         payment.paymentMethod === 'D_A' ? '付款交单' : 
                         payment.paymentMethod}
                      </TableCell>
                      <TableCell>{payment.transactionRef}</TableCell>
                      <TableCell>{payment.notes}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="documents">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>文档管理</CardTitle>
              <Button onClick={() => setShowDocumentUpload(true)}>
                <Plus className="mr-2 h-4 w-4" />
                上传文档
              </Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>文件名</TableHead>
                    <TableHead>类型</TableHead>
                    <TableHead>上传时间</TableHead>
                    <TableHead>上传人</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {order.documents.map((document: any) => (
                    <TableRow key={document.id}>
                      <TableCell className="font-medium">{document.fileName}</TableCell>
                      <TableCell>
                        {document.type === 'PROFORMA_INVOICE' ? '形式发票' :
                         document.type === 'COMMERCIAL_INVOICE' ? '商业发票' :
                         document.type === 'PACKING_LIST' ? '装箱单' :
                         document.type === 'BILL_OF_LADING' ? '提单' :
                         document.type}
                      </TableCell>
                      <TableCell>{document.uploadedAt}</TableCell>
                      <TableCell>{document.uploadedBy}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm">
                          <Download className="h-4 w-4" onClick={() => handleDownloadDocument(document.id)} />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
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
                      <p className="text-sm mt-1">关于订单FOB2024120001的生产进度确认</p>
                      <p className="text-xs text-muted-foreground mt-2">2024-12-05 10:30</p>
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
                      <p className="text-sm mt-1">确认收到生产通知，期待按时交货</p>
                      <p className="text-xs text-muted-foreground mt-2">2024-12-05 11:15</p>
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
                      <p className="text-sm mt-1">已安排质检，预计明天完成</p>
                      <p className="text-xs text-muted-foreground mt-2">2024-12-06 09:45</p>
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

      {/* Document Upload Dialog */}
      <Dialog open={showDocumentUpload} onOpenChange={setShowDocumentUpload}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>上传文档</DialogTitle>
            <DialogDescription>
              为订单 {order.orderNumber} 上传相关文档
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div>
              <Label>文档类型</Label>
              <select 
                value={documentType} 
                onChange={(e) => setDocumentType(e.target.value)}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm p-2 border"
              >
                <option value="">选择文档类型</option>
                <option value="PROFORMA_INVOICE">形式发票</option>
                <option value="COMMERCIAL_INVOICE">商业发票</option>
                <option value="PACKING_LIST">装箱单</option>
                <option value="BILL_OF_LADING">提单</option>
                <option value="CERTIFICATE_OF_ORIGIN">原产地证书</option>
                <option value="INSURANCE_CERTIFICATE">保险证书</option>
                <option value="INSPECTION_CERTIFICATE">检验证书</option>
                <option value="CONTRACT">合同</option>
                <option value="PAYMENT_RECEIPT">付款凭证</option>
                <option value="SHIPPING_ADVICE">装运通知</option>
                <option value="OTHER">其他</option>
              </select>
            </div>
            
            <div>
              <Label>选择文件</Label>
              <Input 
                type="file" 
                onChange={(e) => setDocumentFile(e.target.files?.[0] || null)}
                className="mt-1"
              />
            </div>
          </div>
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => {
              setShowDocumentUpload(false);
              setDocumentFile(null);
              setDocumentType("");
            }}>
              取消
            </Button>
            <Button onClick={handleDocumentUpload}>
              上传文档
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}