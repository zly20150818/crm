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
  Workflow
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";

// Mock data for orders
const mockOrders = [
  {
    id: "ord_001",
    orderNumber: "FOB2024120001",
    customerName: "ABC Trading Co.",
    orderDate: "2024-12-01",
    deliveryDate: "2025-01-15",
    tradeTerms: "FOB",
    status: "IN_PROGRESS",
    currency: "USD",
    totalAmount: 45600.00,
    totalWeight: 2500,
    totalVolume: 15.5,
  },
  {
    id: "ord_002",
    orderNumber: "CIF2024120002",
    customerName: "XYZ Importers Ltd.",
    orderDate: "2024-12-05",
    deliveryDate: "2025-02-20",
    tradeTerms: "CIF",
    status: "AWAITING_EXPORT",
    currency: "USD",
    totalAmount: 78900.00,
    totalWeight: 4200,
    totalVolume: 28.0,
  },
  {
    id: "ord_003",
    orderNumber: "EXW2024120003",
    customerName: "Global Distributors",
    orderDate: "2024-12-10",
    deliveryDate: "2025-01-30",
    tradeTerms: "EXW",
    status: "PENDING",
    currency: "EUR",
    totalAmount: 34500.00,
    totalWeight: 1800,
    totalVolume: 12.0,
  },
  {
    id: "ord_004",
    orderNumber: "DDP2024120004",
    customerName: "Pacific Trading Corp.",
    orderDate: "2024-12-12",
    deliveryDate: "2025-03-05",
    tradeTerms: "DDP",
    status: "COMPLETED",
    currency: "USD",
    totalAmount: 125000.00,
    totalWeight: 7500,
    totalVolume: 45.0,
  },
  {
    id: "ord_005",
    orderNumber: "FOB2024120005",
    customerName: "European Buyers Assoc.",
    orderDate: "2024-12-15",
    deliveryDate: "2025-02-10",
    tradeTerms: "FOB",
    status: "DELIVERED",
    currency: "USD",
    totalAmount: 67800.00,
    totalWeight: 3200,
    totalVolume: 20.5,
  },
];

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

export default function OrderListPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [orders, setOrders] = useState(mockOrders);
  const [filteredOrders, setFilteredOrders] = useState(mockOrders);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [tradeTermsFilter, setTradeTermsFilter] = useState("ALL");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [orderToDelete, setOrderToDelete] = useState<string | null>(null);

  // Filter orders based on search term and filters
  useEffect(() => {
    let result = orders;
    
    // Apply search filter
    if (searchTerm) {
      result = result.filter(order => 
        order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.customerName.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Apply status filter
    if (statusFilter !== "ALL") {
      result = result.filter(order => order.status === statusFilter);
    }
    
    // Apply trade terms filter
    if (tradeTermsFilter !== "ALL") {
      result = result.filter(order => order.tradeTerms === tradeTermsFilter);
    }
    
    setFilteredOrders(result);
  }, [orders, searchTerm, statusFilter, tradeTermsFilter]);

  const handleCreateOrder = () => {
    setIsCreateDialogOpen(true);
    // In a real app, we would navigate to the create page
    // router.push('/orders/create');
  };

  const handleViewOrder = (orderId: string) => {
    router.push(`/orders/${orderId}`);
  };

  const handleEditOrder = (orderId: string) => {
    router.push(`/orders/${orderId}/edit`);
  };

  const handleDeleteOrder = (orderId: string) => {
    setOrderToDelete(orderId);
    setIsDeleteDialogOpen(true);
  };

  const confirmDeleteOrder = () => {
    if (orderToDelete) {
      setOrders(orders.filter(order => order.id !== orderToDelete));
      setIsDeleteDialogOpen(false);
      setOrderToDelete(null);
    }
  };

  return (
    <div className="container mx-auto py-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 space-y-4 md:space-y-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">外贸订单管理</h1>
          <p className="text-muted-foreground">
            管理您的外贸订单，跟踪整个贸易流程
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="搜索订单号或客户..."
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
                <SelectItem value="PENDING">待处理</SelectItem>
                <SelectItem value="CONFIRMED">已确认</SelectItem>
                <SelectItem value="IN_PRODUCTION">生产中</SelectItem>
                <SelectItem value="QUALITY_CHECK">质检中</SelectItem>
                <SelectItem value="AWAITING_EXPORT">待出口</SelectItem>
                <SelectItem value="EXPORTED">已出口</SelectItem>
                <SelectItem value="IN_TRANSIT">运输中</SelectItem>
                <SelectItem value="DELIVERED">已交付</SelectItem>
                <SelectItem value="COMPLETED">已完成</SelectItem>
                <SelectItem value="CANCELLED">已取消</SelectItem>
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
          <Button onClick={handleCreateOrder}>
            <Plus className="mr-2 h-4 w-4" />
            新建订单
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>订单列表</CardTitle>
          <CardDescription>
            {filteredOrders.length} 个订单
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>订单号</TableHead>
                <TableHead>客户</TableHead>
                <TableHead>订单日期</TableHead>
                <TableHead>交期</TableHead>
                <TableHead>贸易条件</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>金额</TableHead>
                <TableHead>重量(kg)</TableHead>
                <TableHead>体积(m³)</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredOrders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-medium">{order.orderNumber}</TableCell>
                  <TableCell>{order.customerName}</TableCell>
                  <TableCell>{order.orderDate}</TableCell>
                  <TableCell>{order.deliveryDate}</TableCell>
                  <TableCell>
                    <TradeTermsBadge terms={order.tradeTerms} />
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={order.status} />
                  </TableCell>
                  <TableCell>
                    {order.currency} {order.totalAmount.toLocaleString()}
                  </TableCell>
                  <TableCell>{order.totalWeight.toLocaleString()}</TableCell>
                  <TableCell>{order.totalVolume}</TableCell>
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
                        <DropdownMenuItem onClick={() => handleViewOrder(order.id)}>
                          <Eye className="mr-2 h-4 w-4" />
                          查看详情
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleEditOrder(order.id)}>
                          <Edit className="mr-2 h-4 w-4" />
                          编辑订单
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleViewOrder(order.id)}>
                          <FileText className="mr-2 h-4 w-4" />
                          查看工作流
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => handleDeleteOrder(order.id)}>
                          <Trash className="mr-2 h-4 w-4" />
                          删除订单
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

      {/* Create Order Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>创建新订单</DialogTitle>
            <DialogDescription>
              输入订单基本信息以创建新的外贸订单。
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
                <label className="text-sm font-medium">交期</label>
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
              router.push('/orders/create');
            }}>
              创建订单
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>确认删除订单</DialogTitle>
            <DialogDescription>
              您确定要删除这个订单吗？此操作不可撤销。
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end space-x-2 pt-4">
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              取消
            </Button>
            <Button variant="destructive" onClick={confirmDeleteOrder}>
              确认删除
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}