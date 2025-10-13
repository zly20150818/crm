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
  Edit,
  Eye,
  Calendar,
  MapPin,
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  Package,
  DollarSign,
  Settings
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { TradeTerms, WorkflowStepType } from "@/types/trade";

// Mock data for workflow templates
const mockTemplates = [
  {
    id: "tmpl_001",
    name: "FOB标准工作流模板",
    description: "适用于FOB贸易条件的标准外贸流程模板",
    tradeTerms: "FOB" as TradeTerms,
    isActive: true,
    stepCount: 9,
    createdDate: "2024-11-01",
    updatedDate: "2024-11-15",
    steps: [
      {
        id: "step-inquiry",
        name: "客户询盘",
        description: "接收和处理客户询盘",
        stepNumber: 1,
        type: "MANUAL" as WorkflowStepType,
        estimatedDuration: 2, // 2小时
        requiredDocuments: [],
        dependencies: [],
        autoTransition: false
      },
      {
        id: "step-quotation",
        name: "产品报价",
        description: "根据询盘生成详细报价",
        stepNumber: 2,
        type: "MANUAL" as WorkflowStepType,
        estimatedDuration: 4, // 4小时
        requiredDocuments: [],
        dependencies: ["step-inquiry"],
        autoTransition: false
      },
      {
        id: "step-contract",
        name: "合同签署",
        description: "与客户签署正式销售合同",
        stepNumber: 3,
        type: "MANUAL" as WorkflowStepType,
        estimatedDuration: 24, // 1天
        requiredDocuments: ["proforma_invoice"],
        dependencies: ["step-quotation"],
        autoTransition: false
      },
      {
        id: "step-production",
        name: "生产安排",
        description: "根据合同安排生产计划",
        stepNumber: 4,
        type: "MANUAL" as WorkflowStepType,
        estimatedDuration: 168, // 1周
        requiredDocuments: ["purchase_order"],
        dependencies: ["step-contract"],
        autoTransition: true // 可自动流转，但需确认
      },
      {
        id: "step-inspection",
        name: "质检包装",
        description: "产品生产完成后进行质检和包装",
        stepNumber: 5,
        type: "MANUAL" as WorkflowStepType,
        estimatedDuration: 8, // 8小时
        requiredDocuments: ["quality_certificate", "packing_list"],
        dependencies: ["step-production"],
        autoTransition: false
      },
      {
        id: "step-export-clearance",
        name: "报关出口",
        description: "办理出口报关手续",
        stepNumber: 6,
        type: "MANUAL" as WorkflowStepType,
        estimatedDuration: 24, // 1天
        requiredDocuments: ["commercial_invoice", "packing_list", "certificate_of_origin"],
        dependencies: ["step-inspection"],
        autoTransition: false
      },
      {
        id: "step-shipping",
        name: "装船离港",
        description: "货物装船并离开装运港",
        stepNumber: 7,
        type: "MANUAL" as WorkflowStepType,
        estimatedDuration: 1, // 1小时
        requiredDocuments: ["bill_of_lading"],
        dependencies: ["step-export-clearance"],
        autoTransition: false
      },
      {
        id: "step-document-send",
        name: "单证寄送",
        description: "向客户寄送全套单证",
        stepNumber: 8,
        type: "MANUAL" as WorkflowStepType,
        estimatedDuration: 2, // 2小时
        requiredDocuments: ["all_export_documents"],
        dependencies: ["step-shipping"],
        autoTransition: false
      },
      {
        id: "step-payment",
        name: "收款确认",
        description: "确认客户付款，完成交易",
        stepNumber: 9,
        type: "MANUAL" as WorkflowStepType,
        estimatedDuration: 24, // 1天
        requiredDocuments: ["payment_confirmation"],
        dependencies: ["step-document-send"],
        autoTransition: false
      }
    ]
  },
  {
    id: "tmpl_002",
    name: "CIF标准工作流模板",
    description: "适用于CIF贸易条件的标准外贸流程模板",
    tradeTerms: "CIF" as TradeTerms,
    isActive: true,
    stepCount: 9,
    createdDate: "2024-11-05",
    updatedDate: "2024-11-10",
    steps: []
  },
  {
    id: "tmpl_003",
    name: "EXW标准工作流模板",
    description: "适用于EXW贸易条件的标准外贸流程模板",
    tradeTerms: "EXW" as TradeTerms,
    isActive: false,
    stepCount: 4,
    createdDate: "2024-11-10",
    updatedDate: "2024-11-12",
    steps: []
  },
  {
    id: "tmpl_004",
    name: "DDP标准工作流模板",
    description: "适用于DDP贸易条件的标准外贸流程模板",
    tradeTerms: "DDP" as TradeTerms,
    isActive: true,
    stepCount: 10,
    createdDate: "2024-11-12",
    updatedDate: "2024-11-20",
    steps: []
  }
];

// Status badge component
const StatusBadge = ({ isActive }: { isActive: boolean }) => {
  return (
    <Badge variant={isActive ? "success" : "secondary"}>
      {isActive ? "启用" : "禁用"}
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

export default function WorkflowTemplateListPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [templates, setTemplates] = useState(mockTemplates);
  const [filteredTemplates, setFilteredTemplates] = useState(mockTemplates);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [tradeTermsFilter, setTradeTermsFilter] = useState("ALL");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  // Filter templates based on search term and filters
  useEffect(() => {
    let result = templates;
    
    // Apply search filter
    if (searchTerm) {
      result = result.filter(tmpl => 
        tmpl.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tmpl.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Apply status filter
    if (statusFilter !== "ALL") {
      result = result.filter(tmpl => 
        statusFilter === "ACTIVE" ? tmpl.isActive : !tmpl.isActive
      );
    }
    
    // Apply trade terms filter
    if (tradeTermsFilter !== "ALL") {
      result = result.filter(tmpl => tmpl.tradeTerms === tradeTermsFilter);
    }
    
    setFilteredTemplates(result);
  }, [templates, searchTerm, statusFilter, tradeTermsFilter]);

  const handleViewTemplate = (templateId: string) => {
    router.push(`/workflow/templates/${templateId}`);
  };

  const handleEditTemplate = (templateId: string) => {
    router.push(`/workflow/templates/${templateId}/edit`);
  };

  const handleCreateTemplate = () => {
    setIsCreateDialogOpen(true);
  };

  const handleUseTemplate = (templateId: string) => {
    // In a real app, this would create a workflow instance based on the template
    alert(`使用模板 ${templateId} 创建新工作流`);
  };

  return (
    <div className="container mx-auto py-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 space-y-4 md:space-y-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">工作流模板管理</h1>
          <p className="text-muted-foreground">
            管理外贸业务的标准工作流模板
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="搜索模板..."
              className="pl-8 w-full sm:w-64"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[120px]">
                <SelectValue placeholder="状态筛选" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">全部状态</SelectItem>
                <SelectItem value="ACTIVE">启用</SelectItem>
                <SelectItem value="INACTIVE">禁用</SelectItem>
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
          <Button onClick={handleCreateTemplate}>
            <Plus className="mr-2 h-4 w-4" />
            新建模板
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>模板列表</CardTitle>
          <CardDescription>
            {filteredTemplates.length} 个工作流模板
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>模板名称</TableHead>
                <TableHead>贸易条件</TableHead>
                <TableHead>步骤数</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>创建日期</TableHead>
                <TableHead>更新日期</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTemplates.map((tmpl) => (
                <TableRow key={tmpl.id}>
                  <TableCell className="font-medium">
                    <div>
                      <div>{tmpl.name}</div>
                      <div className="text-sm text-muted-foreground mt-1">
                        {tmpl.description}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <TradeTermsBadge terms={tmpl.tradeTerms} />
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{tmpl.stepCount} 步骤</Badge>
                  </TableCell>
                  <TableCell>
                    <StatusBadge isActive={tmpl.isActive} />
                  </TableCell>
                  <TableCell>{tmpl.createdDate}</TableCell>
                  <TableCell>{tmpl.updatedDate}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end space-x-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => handleViewTemplate(tmpl.id)}
                      >
                        <Eye className="mr-2 h-4 w-4" />
                        查看
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => handleEditTemplate(tmpl.id)}
                      >
                        <Edit className="mr-2 h-4 w-4" />
                        编辑
                      </Button>
                      <Button 
                        size="sm" 
                        onClick={() => handleUseTemplate(tmpl.id)}
                      >
                        使用
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Create Template Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>创建新工作流模板</DialogTitle>
            <DialogDescription>
              定义新的工作流模板，用于标准化外贸流程
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div>
              <label className="text-sm font-medium">模板名称</label>
              <Input
                placeholder="输入模板名称，如：FOB标准工作流模板"
              />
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
              <label className="text-sm font-medium">描述</label>
              <Input
                placeholder="输入模板描述..."
              />
            </div>
          </div>
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={() => {
              setIsCreateDialogOpen(false);
              router.push('/workflow/templates/create');
            }}>
              创建模板
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}