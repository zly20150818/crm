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
  Plus, 
  Eye,
  Calendar,
  MapPin,
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  Package,
  DollarSign
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { TradeTerms, OrderStatus } from "@/types/trade";

// Mock data for workflows
const mockWorkflows = [
  {
    id: "wf_001",
    orderId: "ord_001",
    orderNumber: "FOB2024120001",
    customerName: "ABC Trading Co.",
    tradeTerms: "FOB" as TradeTerms,
    status: "IN_PROGRESS" as OrderStatus,
    startedAt: "2024-12-05",
    completedSteps: 3,
    totalSteps: 9,
    currentStep: "PRODUCTION_START",
    progress: 33,
    estimatedCompletion: "2025-01-15"
  },
  {
    id: "wf_002",
    orderId: "ord_002",
    orderNumber: "CIF2024120002",
    customerName: "XYZ Importers Ltd.",
    tradeTerms: "CIF" as TradeTerms,
    status: "IN_PROGRESS" as OrderStatus,
    startedAt: "2024-12-06",
    completedSteps: 5,
    totalSteps: 9,
    currentStep: "QUALITY_INSPECTION",
    progress: 56,
    estimatedCompletion: "2025-02-20"
  },
  {
    id: "wf_003",
    orderId: "ord_003",
    orderNumber: "EXW2024120003",
    customerName: "Global Distributors",
    tradeTerms: "EXW" as TradeTerms,
    status: "PENDING" as OrderStatus,
    startedAt: "2024-12-10",
    completedSteps: 0,
    totalSteps: 4,
    currentStep: "INQUIRY",
    progress: 0,
    estimatedCompletion: "2025-01-30"
  },
  {
    id: "wf_004",
    orderId: "ord_004",
    orderNumber: "DDP2024120004",
    customerName: "Pacific Trading Corp.",
    tradeTerms: "DDP" as TradeTerms,
    status: "COMPLETED" as OrderStatus,
    startedAt: "2024-12-12",
    completedSteps: 9,
    totalSteps: 9,
    currentStep: "PAYMENT_CONFIRMATION",
    progress: 100,
    estimatedCompletion: "2024-12-25"
  },
  {
    id: "wf_005",
    orderId: "ord_005",
    orderNumber: "FOB2024120005",
    customerName: "European Buyers Assoc.",
    tradeTerms: "FOB" as TradeTerms,
    status: "DELIVERED" as OrderStatus,
    startedAt: "2024-12-15",
    completedSteps: 8,
    totalSteps: 9,
    currentStep: "DELIVERY_CONFIRMATION",
    progress: 89,
    estimatedCompletion: "2025-02-10"
  }
];

// Status badge component
const StatusBadge = ({ status }: { status: OrderStatus }) => {
  const statusConfig: Record<OrderStatus, { text: string; variant: "default" | "secondary" | "destructive" | "outline" | "success" | "warning" }> = {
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

// Progress bar component
const ProgressBar = ({ progress }: { progress: number }) => {
  return (
    <div className="w-full bg-secondary rounded-full h-2.5">
      <div 
        className="bg-primary h-2.5 rounded-full transition-all duration-500" 
        style={{ width: `${progress}%` }}
      ></div>
    </div>
  );
};

export default function WorkflowOverviewPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [workflows, setWorkflows] = useState(mockWorkflows);
  const [filteredWorkflows, setFilteredWorkflows] = useState(mockWorkflows);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [tradeTermsFilter, setTradeTermsFilter] = useState("ALL");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  // Filter workflows based on search term and filters
  useEffect(() => {
    let result = workflows;
    
    // Apply search filter
    if (searchTerm) {
      result = result.filter(wf => 
        wf.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        wf.customerName.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Apply status filter
    if (statusFilter !== "ALL") {
      result = result.filter(wf => wf.status === statusFilter);
    }
    
    // Apply trade terms filter
    if (tradeTermsFilter !== "ALL") {
      result = result.filter(wf => wf.tradeTerms === tradeTermsFilter);
    }
    
    setFilteredWorkflows(result);
  }, [workflows, searchTerm, statusFilter, tradeTermsFilter]);

  const handleViewWorkflow = (workflowId: string) => {
    router.push(`/workflow/${workflowId}/visualization`);
  };

  const handleViewOrder = (orderId: string) => {
    router.push(`/orders/${orderId}`);
  };

  const handleCreateWorkflow = () => {
    setIsCreateDialogOpen(true);
  };

  return (
    <div className="container mx-auto py-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 space-y-4 md:space-y-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">外贸工作流管理</h1>
          <p className="text-muted-foreground">
            管理和监控外贸订单的工作流程
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="搜索工作流..."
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
          <Button onClick={handleCreateWorkflow}>
            <Plus className="mr-2 h-4 w-4" />
            新建工作流
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>工作流列表</CardTitle>
          <CardDescription>
            {filteredWorkflows.length} 个工作流
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>订单号</TableHead>
                <TableHead>客户</TableHead>
                <TableHead>贸易条件</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>进度</TableHead>
                <TableHead>开始日期</TableHead>
                <TableHead>预计完成</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredWorkflows.map((wf) => (
                <TableRow key={wf.id}>
                  <TableCell className="font-medium">{wf.orderNumber}</TableCell>
                  <TableCell>{wf.customerName}</TableCell>
                  <TableCell>
                    <TradeTermsBadge terms={wf.tradeTerms} />
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={wf.status} />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <ProgressBar progress={wf.progress} />
                      <span className="text-sm">{wf.progress}%</span>
                    </div>
                  </TableCell>
                  <TableCell>{wf.startedAt}</TableCell>
                  <TableCell>{wf.estimatedCompletion}</TableCell>
                  <TableCell className="text-right">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => handleViewWorkflow(wf.id)}
                    >
                      <Eye className="mr-2 h-4 w-4" />
                      查看流程
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Create Workflow Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>创建新工作流</DialogTitle>
            <DialogDescription>
              为现有订单创建新的工作流，或创建空白模板
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div>
              <label className="text-sm font-medium">选择订单</label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="选择关联订单" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ord_001">FOB2024120001 - ABC Trading Co.</SelectItem>
                  <SelectItem value="ord_002">CIF2024120002 - XYZ Importers Ltd.</SelectItem>
                  <SelectItem value="ord_003">EXW2024120003 - Global Distributors</SelectItem>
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
          </div>
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={() => {
              setIsCreateDialogOpen(false);
              alert('工作流创建功能将在完整实现中提供');
            }}>
              创建工作流
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}