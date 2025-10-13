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
  Download,
  FileText,
  Package,
  Calendar,
  MapPin,
  User,
  File,
  AlertTriangle,
  CheckCircle,
  Clock,
  MessageCircle,
  Plus,
  Trash2,
  Tag
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { DocumentType } from "@/types/trade";

// Mock data for a single document
const mockDocument = {
  id: "doc_001",
  fileName: "PI-FOB2024120001.pdf",
  originalName: "Proforma Invoice.pdf",
  fileSize: 1250000, // bytes
  mimeType: "application/pdf",
  documentType: "PROFORMA_INVOICE" as DocumentType,
  description: "形式发票，订单FOB2024120001",
  orderId: "ord_001",
  orderNumber: "FOB2024120001",
  order: {
    id: "ord_001",
    orderNumber: "FOB2024120001",
    customerName: "ABC Trading Co.",
    orderDate: "2024-12-01",
    deliveryDate: "2025-01-15",
    tradeTerms: "FOB",
    status: "IN_PROGRESS",
    currency: "USD",
    totalAmount: 45600.00,
  },
  customerId: "cust_001",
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
  uploadedBy: "张经理",
  uploadedByUser: {
    id: "user_001",
    firstName: "张",
    lastName: "经理",
    email: "zhang.manager@company.com"
  },
  uploadedAt: "2024-12-02T10:30:00Z",
  tags: ["发票", "FOB", "2024"],
  version: 1,
  isCurrent: true,
  versions: [
    { id: "v1", version: 1, uploadedAt: "2024-12-02T10:30:00Z", uploadedBy: "张经理" },
  ],
  relatedDocuments: [
    { id: "doc_002", fileName: "CI-FOB2024120001.pdf", type: "COMMERCIAL_INVOICE", uploadedAt: "2024-12-05" },
    { id: "doc_003", fileName: "PL-FOB2024120001.pdf", type: "PACKING_LIST", uploadedAt: "2024-12-05" },
  ]
};

// Document type badge component
const DocumentTypeBadge = ({ type }: { type: DocumentType }) => {
  const typeConfig: Record<DocumentType, { text: string; variant: "default" | "secondary" | "destructive" | "outline" | "success" | "warning" }> = {
    PROFORMA_INVOICE: { text: "形式发票", variant: "default" },
    COMMERCIAL_INVOICE: { text: "商业发票", variant: "default" },
    PACKING_LIST: { text: "装箱单", variant: "default" },
    BILL_OF_LADING: { text: "提单", variant: "default" },
    CERTIFICATE_OF_ORIGIN: { text: "原产地证", variant: "default" },
    INSURANCE_CERTIFICATE: { text: "保险证", variant: "default" },
    INSPECTION_CERTIFICATE: { text: "检验证", variant: "default" },
    CONTRACT: { text: "合同", variant: "default" },
    PAYMENT_RECEIPT: { text: "付款凭证", variant: "default" },
    SHIPPING_ADVICE: { text: "装运通知", variant: "default" },
    OTHER: { text: "其他", variant: "default" },
  };

  const config = typeConfig[type] || { text: type, variant: "outline" };
  
  return (
    <Badge variant={config.variant}>
      {config.text}
    </Badge>
  );
};

// Format file size for display
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// Format date for display
const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleString('zh-CN');
};

export default function DocumentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { user } = useAuth();
  const [document, setDocument] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showRenameDialog, setShowRenameDialog] = useState(false);
  const [showAddTagDialog, setShowAddTagDialog] = useState(false);
  const [newTagName, setNewTagName] = useState("");
  const [newFileName, setNewFileName] = useState("");

  useEffect(() => {
    // In a real app, we would fetch the document from the API
    // using the document ID from the URL params
    setDocument(mockDocument);
    setLoading(false);
  }, []);

  const handleBack = () => {
    router.push('/documents');
  };

  const handleDownloadDocument = () => {
    // In a real app, we would download the actual document
    console.log(`Downloading document: ${document.fileName}`);
    alert(`正在下载文档: ${document.fileName}`);
  };

  const handleRenameDocument = () => {
    if (!newFileName.trim()) {
      alert('请输入新的文件名');
      return;
    }
    
    // In a real app, we would update the document name via API
    console.log(`Renaming document to: ${newFileName}`);
    alert(`文档已重命名为: ${newFileName}`);
    setDocument({
      ...document,
      fileName: newFileName
    });
    setShowRenameDialog(false);
    setNewFileName("");
  };

  const handleAddTag = () => {
    if (!newTagName.trim()) {
      alert('请输入标签名称');
      return;
    }
    
    // Check if tag already exists
    if (document.tags.includes(newTagName)) {
      alert('标签已存在');
      return;
    }
    
    // In a real app, we would update the document tags via API
    setDocument({
      ...document,
      tags: [...document.tags, newTagName]
    });
    setNewTagName("");
    setShowAddTagDialog(false);
  };

  const handleRemoveTag = (tag: string) => {
    // In a real app, we would update the document tags via API
    setDocument({
      ...document,
      tags: document.tags.filter((t: string) => t !== tag)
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

  if (!document) {
    return (
      <div className="container mx-auto py-6">
        <div className="text-center py-10">
          <h2 className="text-xl font-semibold">文档未找到</h2>
          <Button onClick={handleBack} className="mt-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            返回文档列表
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
            <h1 className="text-3xl font-bold tracking-tight">{document.fileName}</h1>
            <p className="text-muted-foreground">{document.originalName}</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <DocumentTypeBadge type={document.documentType} />
          <Button onClick={handleDownloadDocument}>
            <Download className="mr-2 h-4 w-4" />
            下载
          </Button>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">概览</TabsTrigger>
          <TabsTrigger value="versions">版本历史</TabsTrigger>
          <TabsTrigger value="related">相关文档</TabsTrigger>
          <TabsTrigger value="order">关联订单</TabsTrigger>
          <TabsTrigger value="communication">沟通记录</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">文档类型</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  <DocumentTypeBadge type={document.documentType} />
                </div>
                <p className="text-xs text-muted-foreground">文档分类</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">文件大小</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatFileSize(document.fileSize)}</div>
                <p className="text-xs text-muted-foreground">文件体积</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">上传时间</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatDate(document.uploadedAt)}</div>
                <p className="text-xs text-muted-foreground">上传时间</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">上传者</CardTitle>
                <User className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{document.uploadedBy}</div>
                <p className="text-xs text-muted-foreground">上传人员</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <MapPin className="mr-2 h-4 w-4" />
                  关联信息
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">订单号</span>
                    <span>{document.orderNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">客户</span>
                    <span>{document.customerName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">原始文件名</span>
                    <span>{document.originalName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">MIME类型</span>
                    <span>{document.mimeType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">版本</span>
                    <span>{document.version}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">当前版本</span>
                    <span>{document.isCurrent ? '是' : '否'}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>标签</CardTitle>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setShowAddTagDialog(true)}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {document.tags.map((tag: string, index: number) => (
                    <Badge key={index} variant="secondary" className="flex items-center">
                      {tag}
                      <button 
                        onClick={() => handleRemoveTag(tag)}
                        className="ml-1 h-3 w-3 rounded-full bg-background flex items-center justify-center"
                      >
                        ×
                      </button>
                    </Badge>
                  ))}
                  {document.tags.length === 0 && (
                    <p className="text-sm text-muted-foreground">暂无标签</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {document.description && (
            <Card>
              <CardHeader>
                <CardTitle>描述</CardTitle>
              </CardHeader>
              <CardContent>
                <p>{document.description}</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="versions">
          <Card>
            <CardHeader>
              <CardTitle>版本历史</CardTitle>
              <CardDescription>文档的所有版本记录</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>版本</TableHead>
                    <TableHead>上传时间</TableHead>
                    <TableHead>上传者</TableHead>
                    <TableHead>文件名</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {document.versions.map((version: any) => (
                    <TableRow key={version.id}>
                      <TableCell className="font-medium">v{version.version}</TableCell>
                      <TableCell>{formatDate(version.uploadedAt)}</TableCell>
                      <TableCell>{version.uploadedBy}</TableCell>
                      <TableCell>{document.fileName.replace(/\.\w+$/, '')}_v{version.version}{document.fileName.match(/\.\w+$/)}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" disabled={version.version === document.version}>
                          {version.version === document.version ? '当前版本' : '查看'}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="related">
          <Card>
            <CardHeader>
              <CardTitle>相关文档</CardTitle>
              <CardDescription>与此文档相关的其他文档</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>文件名</TableHead>
                    <TableHead>类型</TableHead>
                    <TableHead>上传时间</TableHead>
                    <TableHead>关联订单</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {document.relatedDocuments.map((doc: any) => (
                    <TableRow key={doc.id}>
                      <TableCell className="font-medium">{doc.fileName}</TableCell>
                      <TableCell>
                        <DocumentTypeBadge type={doc.type as DocumentType} />
                      </TableCell>
                      <TableCell>{doc.uploadedAt}</TableCell>
                      <TableCell>{document.orderNumber}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" onClick={() => router.push(`/documents/${doc.id}`)}>
                          查看
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="order">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <FileText className="mr-2 h-4 w-4" />
                关联订单信息
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm text-muted-foreground">订单号</Label>
                    <p className="font-medium">{document.order.orderNumber}</p>
                  </div>
                  <div>
                    <Label className="text-sm text-muted-foreground">客户</Label>
                    <p className="font-medium">{document.order.customerName}</p>
                  </div>
                  <div>
                    <Label className="text-sm text-muted-foreground">订单日期</Label>
                    <p>{document.order.orderDate}</p>
                  </div>
                  <div>
                    <Label className="text-sm text-muted-foreground">交期</Label>
                    <p>{document.order.deliveryDate}</p>
                  </div>
                  <div>
                    <Label className="text-sm text-muted-foreground">贸易条件</Label>
                    <p><DocumentTypeBadge type={document.order.tradeTerms as DocumentType} /></p>
                  </div>
                  <div>
                    <Label className="text-sm text-muted-foreground">状态</Label>
                    <p>{document.order.status}</p>
                  </div>
                  <div className="col-span-2">
                    <Label className="text-sm text-muted-foreground">金额</Label>
                    <p className="font-medium">{document.order.currency} {document.order.totalAmount.toLocaleString()}</p>
                  </div>
                </div>
                
                <Button onClick={() => router.push(`/orders/${document.order.id}`)}>
                  查看订单详情
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="communication">
          <Card>
            <CardHeader>
              <CardTitle>沟通记录</CardTitle>
              <CardDescription>关于此文档的沟通历史</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex space-x-4">
                  <div className="flex-shrink-0">
                    <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center text-white">
                      {document.uploadedByUser.firstName[0]}
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="bg-secondary rounded-lg p-4">
                      <p className="font-medium">{document.uploadedByUser.firstName} {document.uploadedByUser.lastName}</p>
                      <p className="text-sm mt-1">形式发票PI-FOB2024120001已上传，请查收</p>
                      <p className="text-xs text-muted-foreground mt-2">{formatDate(document.uploadedAt)}</p>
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
                      <p className="text-sm mt-1">收到发票，确认信息无误</p>
                      <p className="text-xs text-muted-foreground mt-2">2024-12-02 15:22</p>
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

      {/* Rename Document Dialog */}
      <Dialog open={showRenameDialog} onOpenChange={setShowRenameDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>重命名文档</DialogTitle>
            <DialogDescription>
              输入新的文档文件名
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="fileName">文件名</Label>
            <Input
              id="fileName"
              value={newFileName}
              onChange={(e) => setNewFileName(e.target.value)}
              placeholder="输入新的文件名..."
            />
          </div>
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => {
              setShowRenameDialog(false);
              setNewFileName("");
            }}>
              取消
            </Button>
            <Button onClick={handleRenameDocument}>
              重命名
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Tag Dialog */}
      <Dialog open={showAddTagDialog} onOpenChange={setShowAddTagDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>添加标签</DialogTitle>
            <DialogDescription>
              为文档添加标签以便分类和搜索
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="tagName">标签名称</Label>
            <Input
              id="tagName"
              value={newTagName}
              onChange={(e) => setNewTagName(e.target.value)}
              placeholder="输入标签名称..."
            />
          </div>
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => {
              setShowAddTagDialog(false);
              setNewTagName("");
            }}>
              取消
            </Button>
            <Button onClick={handleAddTag}>
              添加标签
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}