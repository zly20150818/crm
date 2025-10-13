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
  Edit,
  Trash,
  Download,
  Calculator
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { QuotationStatus, TradeTerms } from "@/types/trade";

// Mock data for quotations
const mockQuotations = [
  {
    id: "quo_001",
    quotationNumber: "QP2024120001",
    customerName: "ABC Trading Co.",
    quotationDate: "2024-12-01",
    expiryDate: "2024-12-31",
    status: "ACCEPTED" as QuotationStatus,
    tradeTerms: "FOB" as TradeTerms,
    currency: "USD",
    totalAmount: 45600.00,
    itemsCount: 3,
  },
  {
    id: "quo_002",
    quotationNumber: "QP2024120002",
    customerName: "XYZ Importers Ltd.",
    quotationDate: "2024-12-05",
    expiryDate: "2024-12-25",
    status: "SENT" as QuotationStatus,
    tradeTerms: "CIF" as TradeTerms,
    currency: "USD",
    totalAmount: 78900.00,
    itemsCount: 5,
  },
  {
    id: "quo_003",
    quotationNumber: "QP2024120003",
    customerName: "Global Distributors",
    quotationDate: "2024-12-10",
    expiryDate: "2025-01-09",
    status: "DRAFT" as QuotationStatus,
    tradeTerms: "EXW" as TradeTerms,
    currency: "EUR",
    totalAmount: 34500.00,
    itemsCount: 2,
  },
  {
    id: "quo_004",
    quotationNumber: "QP2024120004",
    customerName: "Pacific Trading Corp.",
    quotationDate: "2024-12-12",
    expiryDate: "2024-12-20",
    status: "EXPIRED" as QuotationStatus,
    tradeTerms: "DDP" as TradeTerms,
    currency: "USD",
    totalAmount: 125000.00,
    itemsCount: 7,
  },
  {
    id: "quo_005",
    quotationNumber: "QP2024120005",
    customerName: "European Buyers Assoc.",
    quotationDate: "2024-12-15",
    expiryDate: "2025-01-14",
    status: "CONVERTED" as QuotationStatus,
    tradeTerms: "FOB" as TradeTerms,
    currency: "USD",
    totalAmount: 67800.00,
    itemsCount: 4,
  },
];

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

export default function QuotationListPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [quotations, setQuotations] = useState(mockQuotations);
  const [filteredQuotations, setFilteredQuotations] = useState(mockQuotations);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [tradeTermsFilter, setTradeTermsFilter] = useState("ALL");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [quotationToDelete, setQuotationToDelete] = useState<string | null>(null);

  // Filter quotations based on search term and filters
  useEffect(() => {
    let result = quotations;
    
    // Apply search filter
    if (searchTerm) {
      result = result.filter(quotation => 
        quotation.quotationNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        quotation.customerName.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Apply status filter
    if (statusFilter !== "ALL") {
      result = result.filter(quotation => quotation.status === statusFilter);
    }
    
    // Apply trade terms filter
    if (tradeTermsFilter !== "ALL") {
      result = result.filter(quotation => quotation.tradeTerms === tradeTermsFilter);
    }
    
    setFilteredQuotations(result);
  }, [quotations, searchTerm, statusFilter, tradeTermsFilter]);

  const handleCreateQuotation = () => {
    setIsCreateDialogOpen(true);
    // In a real app, we would navigate to the create page
    // router.push('/quotations/create');
  };

  const handleViewQuotation = (quotationId: string) => {
    router.push(`/quotations/${quotationId}`);
  };

  const handleEditQuotation = (quotationId: string) => {
    router.push(`/quotations/${quotationId}/edit`);
  };

  const handleDeleteQuotation = (quotationId: string) => {
    setQuotationToDelete(quotationId);
    setIsDeleteDialogOpen(true);
  };

  const handleConvertToOrder = (quotationId: string) => {
    // In a real app, we would convert the quotation to an order
    console.log(`Converting quotation ${quotationId} to order`);
    alert(`报价 ${quotationId} 已转换为订单`);
  };

  const confirmDeleteQuotation = () => {
    if (quotationToDelete) {
      setQuotations(quotations.filter(quotation => quotation.id !== quotationToDelete));
      setIsDeleteDialogOpen(false);
      setQuotationToDelete(null);
    }
  };

  return (
    <div className="container mx-auto py-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 space-y-4 md:space-y-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">外贸报价管理</h1>
          <p className="text-muted-foreground">
            管理您的外贸报价，跟踪报价状态和转化情况
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="搜索报价号或客户..."
              className="pl-8 w-full sm:w-64"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="状态筛选" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">全部状态</SelectItem>
                <SelectItem value="DRAFT">草稿</SelectItem>
                <SelectItem value="SENT">已发送</SelectItem>
                <SelectItem value="ACCEPTED">已接受</SelectItem>
                <SelectItem value="REJECTED">已拒绝</SelectItem>
                <SelectItem value="EXPIRED">已过期</SelectItem>
                <SelectItem value="CONVERTED">已转换</SelectItem>
              </SelectContent>
            </Select>
            <Select value={tradeTermsFilter} onValueChange={setTradeTermsFilter}>
              <SelectTrigger className="w-[120px]">
                <SelectValue placeholder="贸易条件" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">全部条件</SelectItem>
                <SelectItem value="FOB">FOB</SelectItem>
                <SelectItem value="CIF">CIF</SelectItem>
                <SelectItem value="EXW">EXW</SelectItem>
                <SelectItem value="DDP">DDP</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button onClick={handleCreateQuotation}>
            <Plus className="mr-2 h-4 w-4" />
            新建报价
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>报价列表</CardTitle>
          <CardDescription>
            {filteredQuotations.length} 个报价
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>报价号</TableHead>
                <TableHead>客户</TableHead>
                <TableHead>报价日期</TableHead>
                <TableHead>到期日</TableHead>
                <TableHead>贸易条件</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>金额</TableHead>
                <TableHead>项目数</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredQuotations.map((quotation) => (
                <TableRow key={quotation.id}>
                  <TableCell className="font-medium">{quotation.quotationNumber}</TableCell>
                  <TableCell>{quotation.customerName}</TableCell>
                  <TableCell>{quotation.quotationDate}</TableCell>
                  <TableCell>{quotation.expiryDate}</TableCell>
                  <TableCell>
                    <TradeTermsBadge terms={quotation.tradeTerms} />
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={quotation.status} />
                  </TableCell>
                  <TableCell>
                    {quotation.currency} {quotation.totalAmount.toLocaleString()}
                  </TableCell>
                  <TableCell>{quotation.itemsCount}</TableCell>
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
                        <DropdownMenuItem onClick={() => handleViewQuotation(quotation.id)}>
                          <Eye className="mr-2 h-4 w-4" />
                          查看详情
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleEditQuotation(quotation.id)}>
                          <Edit className="mr-2 h-4 w-4" />
                          编辑报价
                        </DropdownMenuItem>
                        {quotation.status === 'ACCEPTED' && (
                          <DropdownMenuItem onClick={() => handleConvertToOrder(quotation.id)}>
                            <FileText className="mr-2 h-4 w-4" />
                            转换为订单
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => handleDeleteQuotation(quotation.id)}>
                          <Trash className="mr-2 h-4 w-4" />
                          删除报价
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

      {/* Create Quotation Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>创建新报价</DialogTitle>
            <DialogDescription>
              输入报价基本信息以创建新的外贸报价。
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">客户</label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="选择客户" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="customer1">ABC Trading Co.</SelectItem>
                    <SelectItem value="customer2">XYZ Importers Ltd.</SelectItem>
                    <SelectItem value="customer3">Global Distributors</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium">贸易条件</label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="选择贸易条件" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="FOB">FOB (装运港船上交货)</SelectItem>
                    <SelectItem value="CIF">CIF (成本加保险费、运费)</SelectItem>
                    <SelectItem value="EXW">EXW (工厂交货)</SelectItem>
                    <SelectItem value="DDP">DDP (完税后交货)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium">到期日</label>
                <Input type="date" />
              </div>
            </div>
          </div>
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={() => {
              setIsCreateDialogOpen(false);
              router.push('/quotations/create');
            }}>
              创建报价
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>确认删除报价</DialogTitle>
            <DialogDescription>
              您确定要删除这个报价吗？此操作不可撤销。
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end space-x-2 pt-4">
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              取消
            </Button>
            <Button variant="destructive" onClick={confirmDeleteQuotation}>
              确认删除
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}