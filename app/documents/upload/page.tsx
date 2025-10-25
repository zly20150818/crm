"use client";

import { useState } from "react";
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
  Input 
} from "@/components/ui/input";
import { 
  Label 
} from "@/components/ui/label";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Textarea 
} from "@/components/ui/textarea";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { 
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import {
  ArrowLeft,
  Plus,
  Search,
  Package,
  Trash2,
  Calendar,
  MapPin,
  File,
  Upload,
  Tag
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { DocumentType } from "@/types/trade";

// Mock data for orders
const mockOrders = [
  { id: "ord_001", orderNumber: "FOB2024120001", customerName: "ABC Trading Co.", tradeTerms: "FOB" },
  { id: "ord_002", orderNumber: "CIF2024120002", customerName: "XYZ Importers Ltd.", tradeTerms: "CIF" },
  { id: "ord_003", orderNumber: "EXW2024120003", customerName: "Global Distributors", tradeTerms: "EXW" },
  { id: "ord_004", orderNumber: "DDP2024120004", customerName: "Pacific Trading Corp.", tradeTerms: "DDP" },
  { id: "ord_005", orderNumber: "FOB2024120005", customerName: "European Buyers Assoc.", tradeTerms: "FOB" },
];

// Mock data for customers
const mockCustomers = [
  { id: "cust_001", name: "ABC Trading Co.", company: "ABC Trading Company Ltd.", country: "美国", creditLevel: "A" },
  { id: "cust_002", name: "XYZ Importers Ltd.", company: "XYZ Importers Limited", country: "德国", creditLevel: "B" },
  { id: "cust_003", name: "Global Distributors", company: "Global Distribution Corp", country: "英国", creditLevel: "A" },
  { id: "cust_004", name: "Pacific Trading Corp.", company: "Pacific Trading Corporation", country: "日本", creditLevel: "C" },
  { id: "cust_005", name: "European Buyers Assoc.", company: "European Buyers Association", country: "法国", creditLevel: "A" },
];

export default function UploadDocumentPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [documentData, setDocumentData] = useState({
    orderId: "",
    orderNumber: "",
    customer: null as any,
    documentType: "OTHER" as DocumentType,
    description: "",
    tags: [] as string[],
    file: null as File | null,
  });
  const [newTag, setNewTag] = useState("");
  const [openOrderPopover, setOpenOrderPopover] = useState(false);
  const [openCustomerPopover, setOpenCustomerPopover] = useState(false);
  const [searchOrder, setSearchOrder] = useState("");
  const [searchCustomer, setSearchCustomer] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileError, setFileError] = useState("");

  const filteredOrders = mockOrders.filter(order =>
    order.orderNumber.toLowerCase().includes(searchOrder.toLowerCase()) ||
    order.customerName.toLowerCase().includes(searchOrder.toLowerCase())
  );

  const filteredCustomers = mockCustomers.filter(customer =>
    customer.name.toLowerCase().includes(searchCustomer.toLowerCase()) ||
    customer.company.toLowerCase().includes(searchCustomer.toLowerCase())
  );

  const handleOrderSelect = (order: any) => {
    setDocumentData({ 
      ...documentData, 
      orderId: order.id,
      orderNumber: order.orderNumber,
      customer: mockCustomers.find(c => c.name === order.customerName) || null
    });
    setOpenOrderPopover(false);
    setSearchOrder("");
  };

  const handleCustomerSelect = (customer: any) => {
    setDocumentData({ ...documentData, customer });
    setOpenCustomerPopover(false);
    setSearchCustomer("");
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setDocumentData({ ...documentData, file });
    
    if (file) {
      // Check file type
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg', 'text/plain', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      if (!allowedTypes.includes(file.type)) {
        setFileError('不支持的文件类型。请上传PDF、图片、文本或Word文档。');
        setPreviewUrl(null);
        return;
      }
      
      // Check file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        setFileError('文件大小不能超过10MB。');
        setPreviewUrl(null);
        return;
      }
      
      setFileError('');
      
      // Create preview URL for images
      if (file.type.startsWith('image/')) {
        setPreviewUrl(URL.createObjectURL(file));
      } else {
        setPreviewUrl(null);
      }
    } else {
      setPreviewUrl(null);
    }
  };

  const handleAddTag = () => {
    if (!newTag.trim()) return;
    
    // Check if tag already exists
    if (documentData.tags.includes(newTag)) {
      alert('标签已存在');
      return;
    }
    
    setDocumentData({
      ...documentData,
      tags: [...documentData.tags, newTag.trim()]
    });
    setNewTag("");
  };

  const handleRemoveTag = (tag: string) => {
    setDocumentData({
      ...documentData,
      tags: documentData.tags.filter(t => t !== tag)
    });
  };

  const handleSubmit = () => {
    if (!documentData.orderId) {
      alert('请选择关联订单');
      return;
    }

    if (!documentData.documentType) {
      alert('请选择文档类型');
      return;
    }

    if (!documentData.file) {
      alert('请选择要上传的文件');
      return;
    }

    if (fileError) {
      alert(fileError);
      return;
    }

    // In a real app, we would send the document data to the API
    console.log('Uploading document:', {
      ...documentData,
      fileName: documentData.file.name,
      fileSize: documentData.file.size,
      mimeType: documentData.file.type
    });

    // Simulate successful upload
    alert(`文档 "${documentData.file.name}" 上传成功！`);
    router.push('/documents');
  };

  const handleBack = () => {
    router.push('/documents');
  };

  return (
    <div className="container mx-auto py-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <Button variant="outline" onClick={handleBack}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            返回
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">上传文档</h1>
            <p className="text-muted-foreground">上传外贸业务相关文档</p>
          </div>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline" onClick={handleBack}>
            取消
          </Button>
          <Button onClick={handleSubmit}>
            <Upload className="mr-2 h-4 w-4" />
            上传文档
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <File className="mr-2 h-4 w-4" />
                文档信息
              </CardTitle>
              <CardDescription>填写文档的基本信息</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="order">关联订单</Label>
                <Popover open={openOrderPopover} onOpenChange={setOpenOrderPopover}>
                  <PopoverTrigger asChild>
                    <Button 
                      variant="outline" 
                      className={`w-full justify-start ${!documentData.orderId ? "text-muted-foreground" : ""}`}
                    >
                      {documentData.orderNumber ? (
                        <>{documentData.orderNumber} - {documentData.customer?.name || '未知客户'}</>
                      ) : (
                        <>
                          <Search className="mr-2 h-4 w-4" />
                          选择关联订单...
                        </>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="p-0" align="start">
                    <Command>
                      <CommandInput 
                        placeholder="搜索订单..." 
                        value={searchOrder}
                        onValueChange={setSearchOrder}
                      />
                      <CommandEmpty>未找到订单</CommandEmpty>
                      <CommandGroup>
                        {filteredOrders.map((order) => (
                          <CommandItem
                            key={order.id}
                            value={order.orderNumber}
                            onSelect={() => handleOrderSelect(order)}
                          >
                            <div>
                              <div>{order.orderNumber}</div>
                              <div className="text-xs text-muted-foreground">{order.customerName} ({order.tradeTerms})</div>
                            </div>
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>
              
              {documentData.customer && (
                <div>
                  <Label>客户信息</Label>
                  <div className="mt-1 p-3 bg-secondary rounded-md">
                    <div className="font-medium">{documentData.customer.name}</div>
                    <div className="text-sm text-muted-foreground">{documentData.customer.company}</div>
                    <div className="text-sm text-muted-foreground">{documentData.customer.country}</div>
                  </div>
                </div>
              )}
              
              <div>
                <Label htmlFor="documentType">文档类型</Label>
                <Select 
                  value={documentData.documentType} 
                  onValueChange={(value) => setDocumentData({ ...documentData, documentType: value as DocumentType })}
                >
                  <SelectTrigger>
                    <SelectValue />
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
                <Label htmlFor="description">文档描述</Label>
                <Textarea
                  id="description"
                  value={documentData.description}
                  onChange={(e) => setDocumentData({ ...documentData, description: e.target.value })}
                  placeholder="文档的详细描述..."
                />
              </div>
              
              <div>
                <Label>标签</Label>
                <div className="flex gap-2 mt-1">
                  <Input
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    placeholder="添加标签..."
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddTag();
                      }
                    }}
                  />
                  <Button type="button" onClick={handleAddTag}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {documentData.tags.map((tag, index) => (
                    <div 
                      key={index} 
                      className="bg-secondary px-2 py-1 rounded-md text-sm flex items-center"
                    >
                      {tag}
                      <button 
                        onClick={() => handleRemoveTag(tag)}
                        className="ml-1 h-3 w-3 rounded-full bg-background flex items-center justify-center"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                  {documentData.tags.length === 0 && (
                    <span className="text-sm text-muted-foreground">暂无标签</span>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Upload className="mr-2 h-4 w-4" />
                上传文件
              </CardTitle>
              <CardDescription>选择要上传的文档文件</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-center w-full">
                  <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer bg-secondary hover:bg-secondary/80">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <Upload className="w-10 h-10 mb-3 text-muted-foreground" />
                      <p className="mb-2 text-sm text-muted-foreground">
                        <span className="font-semibold">点击上传</span> 或拖拽文件到此处
                      </p>
                      <p className="text-xs text-muted-foreground">支持PDF、图片、文档等格式 (最大10MB)</p>
                    </div>
                    <Input 
                      id="file-upload" 
                      type="file" 
                      className="hidden" 
                      onChange={handleFileChange}
                      accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.txt"
                    />
                  </label>
                </div>
                
                {fileError && (
                  <div className="text-red-500 text-sm">{fileError}</div>
                )}
                
                {documentData.file && !fileError && (
                  <div className="mt-4 p-4 border rounded-lg">
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="font-medium">{documentData.file.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {(documentData.file.size / 1024 / 1024).toFixed(2)} MB • {documentData.file.type}
                        </div>
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => {
                          setDocumentData({...documentData, file: null});
                          setPreviewUrl(null);
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    {previewUrl && (
                      <div className="mt-4">
                        <img 
                          src={previewUrl} 
                          alt="文件预览" 
                          className="max-h-64 max-w-full rounded-md border"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>上传摘要</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">订单</span>
                  <span>{documentData.orderNumber || '-'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">客户</span>
                  <span>{documentData.customer?.name || '-'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">文档类型</span>
                  <span>
                    {documentData.documentType === 'PROFORMA_INVOICE' && '形式发票'}
                    {documentData.documentType === 'COMMERCIAL_INVOICE' && '商业发票'}
                    {documentData.documentType === 'PACKING_LIST' && '装箱单'}
                    {documentData.documentType === 'BILL_OF_LADING' && '提单'}
                    {documentData.documentType === 'CERTIFICATE_OF_ORIGIN' && '原产地证'}
                    {documentData.documentType === 'INSURANCE_CERTIFICATE' && '保险证'}
                    {documentData.documentType === 'INSPECTION_CERTIFICATE' && '检验证'}
                    {documentData.documentType === 'CONTRACT' && '合同'}
                    {documentData.documentType === 'PAYMENT_RECEIPT' && '付款凭证'}
                    {documentData.documentType === 'SHIPPING_ADVICE' && '装运通知'}
                    {documentData.documentType === 'OTHER' && '其他'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">文件</span>
                  <span>{documentData.file?.name ? '已选择' : '未选择'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">标签数量</span>
                  <span>{documentData.tags.length}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>文档命名建议</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-muted-foreground space-y-2">
                <p>根据您的选择，建议使用以下命名格式：</p>
                {documentData.orderNumber && documentData.documentType && (
                  <div className="mt-2 p-3 bg-secondary rounded-md font-mono">
                    {documentData.documentType === 'PROFORMA_INVOICE' && `PI-${documentData.orderNumber}.pdf`}
                    {documentData.documentType === 'COMMERCIAL_INVOICE' && `CI-${documentData.orderNumber}.pdf`}
                    {documentData.documentType === 'PACKING_LIST' && `PL-${documentData.orderNumber}.pdf`}
                    {documentData.documentType === 'BILL_OF_LADING' && `BL-${documentData.orderNumber}.pdf`}
                    {documentData.documentType === 'CERTIFICATE_OF_ORIGIN' && `CO-${documentData.orderNumber}.pdf`}
                    {documentData.documentType === 'INSURANCE_CERTIFICATE' && `INS-${documentData.orderNumber}.pdf`}
                    {documentData.documentType === 'INSPECTION_CERTIFICATE' && `INSPECT-${documentData.orderNumber}.pdf`}
                    {documentData.documentType === 'CONTRACT' && `CONTRACT-${documentData.orderNumber}.pdf`}
                    {documentData.documentType === 'PAYMENT_RECEIPT' && `PAY-${documentData.orderNumber}.pdf`}
                    {documentData.documentType === 'SHIPPING_ADVICE' && `SA-${documentData.orderNumber}.pdf`}
                    {documentData.documentType === 'OTHER' && `DOC-${documentData.orderNumber}.pdf`}
                  </div>
                )}
                <p className="mt-2">命名格式：[文档类型缩写]-[订单号].[文件扩展名]</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}