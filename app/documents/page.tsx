"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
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
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Input 
} from "@/components/ui/input";
import { 
  Search, 
  MoreHorizontal, 
  Plus, 
  FileText,
  Eye,
  Download,
  Trash,
  Folder,
  Calendar,
  User,
  File,
  Filter
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { DocumentType } from "@/types/trade";

// Mock data for documents
const mockDocuments = [
  {
    id: "doc_001",
    fileName: "PI-FOB2024120001.pdf",
    originalName: "Proforma Invoice.pdf",
    fileSize: 1250000, // bytes
    mimeType: "application/pdf",
    documentType: "PROFORMA_INVOICE" as DocumentType,
    description: "形式发票，订单FOB2024120001",
    orderId: "ord_001",
    orderNumber: "FOB2024120001",
    customerId: "cust_001",
    customerName: "ABC Trading Co.",
    uploadedBy: "张经理",
    uploadedAt: "2024-12-02",
    tags: ["发票", "FOB"],
    version: 1,
    isCurrent: true,
  },
  {
    id: "doc_002",
    fileName: "CI-FOB2024120001.pdf",
    originalName: "Commercial Invoice.pdf",
    fileSize: 2100000, // bytes
    mimeType: "application/pdf",
    documentType: "COMMERCIAL_INVOICE" as DocumentType,
    description: "商业发票，订单FOB2024120001",
    orderId: "ord_001",
    orderNumber: "FOB2024120001",
    customerId: "cust_001",
    customerName: "ABC Trading Co.",
    uploadedBy: "李专员",
    uploadedAt: "2024-12-05",
    tags: ["发票", "正式"],
    version: 1,
    isCurrent: true,
  },
  {
    id: "doc_003",
    fileName: "PL-FOB2024120001.pdf",
    originalName: "Packing List.pdf",
    fileSize: 1800000, // bytes
    mimeType: "application/pdf",
    documentType: "PACKING_LIST" as DocumentType,
    description: "装箱单，订单FOB2024120001",
    orderId: "ord_001",
    orderNumber: "FOB2024120001",
    customerId: "cust_001",
    customerName: "ABC Trading Co.",
    uploadedBy: "吴单证",
    uploadedAt: "2024-12-05",
    tags: ["装箱", "物流"],
    version: 1,
    isCurrent: true,
  },
  {
    id: "doc_004",
    fileName: "BL-FOB2024120001.pdf",
    originalName: "Bill of Lading.pdf",
    fileSize: 1500000, // bytes
    mimeType: "application/pdf",
    documentType: "BILL_OF_LADING" as DocumentType,
    description: "提单，订单FOB2024120001",
    orderId: "ord_001",
    orderNumber: "FOB2024120001",
    customerId: "cust_001",
    customerName: "ABC Trading Co.",
    uploadedBy: "周物流",
    uploadedAt: "2024-12-10",
    tags: ["提单", "运输"],
    version: 1,
    isCurrent: true,
  },
  {
    id: "doc_005",
    fileName: "CO-FOB2024120001.pdf",
    originalName: "Certificate of Origin.pdf",
    fileSize: 1200000, // bytes
    mimeType: "application/pdf",
    documentType: "CERTIFICATE_OF_ORIGIN" as DocumentType,
    description: "原产地证书，订单FOB2024120001",
    orderId: "ord_001",
    orderNumber: "FOB2024120001",
    customerId: "cust_001",
    customerName: "ABC Trading Co.",
    uploadedBy: "钱报关",
    uploadedAt: "2024-12-08",
    tags: ["证书", "原产地"],
    version: 1,
    isCurrent: true,
  },
  {
    id: "doc_006",
    fileName: "QP2024120001-Insurance.pdf",
    originalName: "Insurance Certificate.pdf",
    fileSize: 1300000, // bytes
    mimeType: "application/pdf",
    documentType: "INSURANCE_CERTIFICATE" as DocumentType,
    description: "保险证书，报价QP2024120001",
    orderId: "ord_002",
    orderNumber: "CIF2024120002",
    customerId: "cust_002",
    customerName: "XYZ Importers Ltd.",
    uploadedBy: "李专员",
    uploadedAt: "2024-12-06",
    tags: ["保险", "CIF"],
    version: 1,
    isCurrent: true,
  },
];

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

export default function DocumentListPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [documents, setDocuments] = useState(mockDocuments);
  const [filteredDocuments, setFilteredDocuments] = useState(mockDocuments);
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [customerFilter, setCustomerFilter] = useState("ALL");
  const [orderFilter, setOrderFilter] = useState("ALL");
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [documentToDelete, setDocumentToDelete] = useState<string | null>(null);

  // Filter documents based on search term and filters
  useEffect(() => {
    let result = documents;
    
    // Apply search filter
    if (searchTerm) {
      result = result.filter(doc => 
        doc.fileName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doc.originalName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doc.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doc.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doc.orderNumber.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Apply document type filter
    if (typeFilter !== "ALL") {
      result = result.filter(doc => doc.documentType === typeFilter);
    }
    
    // Apply customer filter
    if (customerFilter !== "ALL") {
      result = result.filter(doc => doc.customerId === customerFilter);
    }
    
    // Apply order filter
    if (orderFilter !== "ALL") {
      result = result.filter(doc => doc.orderId === orderFilter);
    }
    
    setFilteredDocuments(result);
  }, [documents, searchTerm, typeFilter, customerFilter, orderFilter]);

  const handleUploadDocument = () => {
    setIsUploadDialogOpen(true);
  };

  const handleViewDocument = (documentId: string) => {
    router.push(`/documents/${documentId}`);
  };

  const handleDownloadDocument = (documentId: string) => {
    // In a real app, we would download the actual document
    console.log(`Downloading document: ${documentId}`);
    alert(`正在下载文档: ${documents.find(doc => doc.id === documentId)?.fileName}`);
  };

  const handleDeleteDocument = (documentId: string) => {
    setDocumentToDelete(documentId);
    setIsDeleteDialogOpen(true);
  };

  const confirmDeleteDocument = () => {
    if (documentToDelete) {
      setDocuments(documents.filter(doc => doc.id !== documentToDelete));
      setIsDeleteDialogOpen(false);
      setDocumentToDelete(null);
    }
  };

  // Get unique customers for filter
  const uniqueCustomers = Array.from(new Set(documents.map(doc => doc.customerId)))
    .map(customerId => {
      const customer = documents.find(doc => doc.customerId === customerId);
      return customer ? { id: customer.customerId, name: customer.customerName } : null;
    })
    .filter(Boolean) as { id: string; name: string }[];

  // Get unique orders for filter
  const uniqueOrders = Array.from(new Set(documents.map(doc => doc.orderId)))
    .map(orderId => {
      const order = documents.find(doc => doc.orderId === orderId);
      return order ? { id: order.orderId, number: order.orderNumber } : null;
    })
    .filter(Boolean) as { id: string; number: string }[];

  return (
    <div className="container mx-auto py-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 space-y-4 md:space-y-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">外贸文档管理</h1>
          <p className="text-muted-foreground">
            管理外贸业务中的各类文档
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="搜索文档..."
              className="pl-8 w-full sm:w-64"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="文档类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">全部类型</SelectItem>
                <SelectItem value="PROFORMA_INVOICE">形式发票</SelectItem>
                <SelectItem value="COMMERCIAL_INVOICE">商业发票</SelectItem>
                <SelectItem value="PACKING_LIST">装箱单</SelectItem>
                <SelectItem value="BILL_OF_LADING">提单</SelectItem>
                <SelectItem value="CERTIFICATE_OF_ORIGIN">原产地证书</SelectItem>
                <SelectItem value="INSURANCE_CERTIFICATE">保险证书</SelectItem>
                <SelectItem value="INSPECTION_CERTIFICATE">检验证书</SelectItem>
                <SelectItem value="CONTRACT">合同</SelectItem>
                <SelectItem value="PAYMENT_RECEIPT">付款凭证</SelectItem>
                <SelectItem value="SHIPPING_ADVICE">装运通知</SelectItem>
                <SelectItem value="OTHER">其他</SelectItem>
              </SelectContent>
            </Select>
            <Select value={customerFilter} onValueChange={setCustomerFilter}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="客户" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">全部客户</SelectItem>
                {uniqueCustomers.map(customer => (
                  <SelectItem key={customer.id} value={customer.id}>
                    {customer.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={orderFilter} onValueChange={setOrderFilter}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="订单" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">全部订单</SelectItem>
                {uniqueOrders.map(order => (
                  <SelectItem key={order.id} value={order.id}>
                    {order.number}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button onClick={handleUploadDocument}>
            <Plus className="mr-2 h-4 w-4" />
            上传文档
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>文档列表</CardTitle>
          <CardDescription>
            {filteredDocuments.length} 个文档
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>文件名</TableHead>
                <TableHead>类型</TableHead>
                <TableHead>客户</TableHead>
                <TableHead>订单</TableHead>
                <TableHead>上传者</TableHead>
                <TableHead>上传时间</TableHead>
                <TableHead>大小</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredDocuments.map((doc) => (
                <TableRow key={doc.id}>
                  <TableCell className="font-medium">
                    <div className="flex items-center">
                      <File className="mr-2 h-4 w-4 text-blue-500" />
                      {doc.fileName}
                    </div>
                    <div className="text-sm text-muted-foreground mt-1">
                      {doc.description}
                    </div>
                  </TableCell>
                  <TableCell>
                    <DocumentTypeBadge type={doc.documentType} />
                  </TableCell>
                  <TableCell>{doc.customerName}</TableCell>
                  <TableCell>{doc.orderNumber}</TableCell>
                  <TableCell>{doc.uploadedBy}</TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      <Calendar className="mr-1 h-3 w-3" />
                      {doc.uploadedAt}
                    </div>
                  </TableCell>
                  <TableCell>{formatFileSize(doc.fileSize)}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">打开菜单</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>操作</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => handleViewDocument(doc.id)}>
                          <Eye className="mr-2 h-4 w-4" />
                          查看详情
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDownloadDocument(doc.id)}>
                          <Download className="mr-2 h-4 w-4" />
                          下载文档
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => handleDeleteDocument(doc.id)}>
                          <Trash className="mr-2 h-4 w-4" />
                          删除文档
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Upload Document Dialog */}
      <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>上传新文档</DialogTitle>
            <DialogDescription>
              选择要上传的文档文件
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div>
              <label className="text-sm font-medium">订单</label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="选择关联订单" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ord_001">FOB2024120001</SelectItem>
                  <SelectItem value="ord_002">CIF2024120002</SelectItem>
                  <SelectItem value="ord_003">EXW2024120003</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="text-sm font-medium">文档类型</label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="选择文档类型" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PROFORMA_INVOICE">形式发票</SelectItem>
                  <SelectItem value="COMMERCIAL_INVOICE">商业发票</SelectItem>
                  <SelectItem value="PACKING_LIST">装箱单</SelectItem>
                  <SelectItem value="BILL_OF_LADING">提单</SelectItem>
                  <SelectItem value="CERTIFICATE_OF_ORIGIN">原产地证书</SelectItem>
                  <SelectItem value="INSURANCE_CERTIFICATE">保险证书</SelectItem>
                  <SelectItem value="INSPECTION_CERTIFICATE">检验证书</SelectItem>
                  <SelectItem value="CONTRACT">合同</SelectItem>
                  <SelectItem value="PAYMENT_RECEIPT">付款凭证</SelectItem>
                  <SelectItem value="SHIPPING_ADVICE">装运通知</SelectItem>
                  <SelectItem value="OTHER">其他</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="text-sm font-medium">选择文件</label>
              <Input 
                type="file" 
                className="mt-1"
              />
            </div>
            
            <div>
              <label className="text-sm font-medium">描述</label>
              <Input 
                type="text" 
                placeholder="文档描述..."
                className="mt-1"
              />
            </div>
          </div>
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setIsUploadDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={() => {
              setIsUploadDialogOpen(false);
              alert('文档上传功能将在完整实现中提供');
            }}>
              上传文档
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>确认删除文档</DialogTitle>
            <DialogDescription>
              您确定要删除这个文档吗？此操作不可撤销。
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end space-x-2 pt-4">
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              取消
            </Button>
            <Button variant="destructive" onClick={confirmDeleteDocument}>
              确认删除
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}