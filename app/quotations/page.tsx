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

export default function QuotationListPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [quotations, setQuotations] = useState<any[]>([]);
  const [filteredQuotations, setFilteredQuotations] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [tradeTermsFilter, setTradeTermsFilter] = useState("ALL");
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [quotationToDelete, setQuotationToDelete] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Fetch quotations from API
  useEffect(() => {
    const fetchQuotations = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/quotations?status=${statusFilter}&tradeTerms=${tradeTermsFilter}`);
        const data = await response.json();
        setQuotations(data.quotations);
        setFilteredQuotations(data.quotations);
      } catch (error) {
        console.error('获取报价列表时出错:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchQuotations();
  }, [statusFilter, tradeTermsFilter]);

  // Filter quotations based on search term
  useEffect(() => {
    if (searchTerm) {
      const filtered = quotations.filter(quotation => 
        quotation.quotationNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        quotation.customerName.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredQuotations(filtered);
    } else {
      setFilteredQuotations(quotations);
    }
  }, [searchTerm, quotations]);

  const handleCreateQuotation = () => {
    router.push('/quotations/create/wizard');
  };

  const handleViewQuotation = (quotationId: string) => {
    router.push(`/quotations/${quotationId}`);
  };

  const handleEditQuotation = (quotationId: string) => {
    router.push(`/quotations/create/wizard?editId=${quotationId}`);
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

  const confirmDeleteQuotation = async () => {
    if (quotationToDelete) {
      try {
        const response = await fetch(`/api/quotations?id=${quotationToDelete}`, {
          method: 'DELETE',
        });
        
        if (response.ok) {
          setQuotations(quotations.filter(quotation => quotation.id !== quotationToDelete));
          setIsDeleteDialogOpen(false);
          setQuotationToDelete(null);
        } else {
          console.error('删除报价失败');
        }
      } catch (error) {
        console.error('删除报价时出错:', error);
      }
    }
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

  return (
    <MainLayout>
      <div className="container mx-auto py-6">
        <div className="flex flex-col gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">外贸报价管理</h1>
            <p className="text-muted-foreground">
              管理您的外贸报价，跟踪报价状态和转化情况
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="搜索报价号或客户..."
                className="pl-8 w-full"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-[140px]">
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
                <SelectTrigger className="w-full sm:w-[120px]">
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
            <div className="flex gap-2">
              <Button onClick={handleCreateQuotation} className="w-full sm:w-auto">
                <Plus className="mr-2 h-4 w-4" />
                新建报价
              </Button>
            </div>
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
    </MainLayout>
  );
}