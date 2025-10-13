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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeft,
  Play,
  Pause,
  RotateCcw,
  Package,
  Calendar,
  MapPin,
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  User,
  ExternalLink
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { OrderStatus, TradeTerms } from "@/types/trade";
import { WorkflowStepType } from '@/types/trade';
import WorkflowVisualizationComponent from "@/components/trade/WorkflowVisualizationComponent";

// Mock data for a workflow instance
const mockWorkflow = {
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
  estimatedCompletion: "2025-01-15",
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
      autoTransition: false,
      status: "COMPLETED",
      completedAt: "2024-12-01",
      responsibleUser: "张经理"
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
      autoTransition: false,
      status: "COMPLETED",
      completedAt: "2024-12-02",
      responsibleUser: "李专员"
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
      autoTransition: false,
      status: "COMPLETED",
      completedAt: "2024-12-03",
      responsibleUser: "王法务"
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
      autoTransition: true, // 可自动流转，但需确认
      status: "IN_PROGRESS",
      startedAt: "2024-12-05",
      responsibleUser: "赵生产"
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
      autoTransition: false,
      status: "PENDING",
      responsibleUser: "孙质检"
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
      autoTransition: false,
      status: "PENDING",
      responsibleUser: "钱报关"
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
      autoTransition: false,
      status: "PENDING",
      responsibleUser: "周物流"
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
      autoTransition: false,
      status: "PENDING",
      responsibleUser: "吴单证"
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
      autoTransition: false,
      status: "PENDING",
      responsibleUser: "郑财务"
    }
  ]
};

// Status badge component
const StatusBadge = ({ status }: { status: string }) => {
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

// Step type badge component
const StepTypeBadge = ({ type }: { type: WorkflowStepType }) => {
  const typeConfig: Record<WorkflowStepType, { text: string; variant: "default" | "secondary" | "destructive" | "outline" | "success" | "warning" }> = {
    MANUAL: { text: "手动", variant: "default" },
    SYSTEM: { text: "系统", variant: "secondary" },
    APPROVAL: { text: "审批", variant: "warning" },
    AUTOMATED: { text: "自动", variant: "success" },
  };

  const config = typeConfig[type] || { text: type, variant: "outline" };
  
  return (
    <Badge variant={config.variant}>
      {config.text}
    </Badge>
  );
};

export default function WorkflowVisualizationPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { user } = useAuth();
  const [workflow, setWorkflow] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedStep, setSelectedStep] = useState<any>(null);
  const [viewMode, setViewMode] = useState("graph"); // 'graph' or 'timeline'

  useEffect(() => {
    // In a real app, we would fetch the workflow from the API
    // using the workflow ID from the URL params
    setWorkflow(mockWorkflow);
    setLoading(false);
  }, []);

  const handleBack = () => {
    router.push('/workflow');
  };

  const handleViewOrder = () => {
    router.push(`/orders/${workflow.orderId}`);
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

  if (!workflow) {
    return (
      <div className="container mx-auto py-6">
        <div className="text-center py-10">
          <h2 className="text-xl font-semibold">工作流未找到</h2>
          <Button onClick={handleBack} className="mt-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            返回工作流列表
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
            <h1 className="text-3xl font-bold tracking-tight">工作流可视化</h1>
            <p className="text-muted-foreground">订单: {workflow.orderNumber} - {workflow.customerName}</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={handleViewOrder}>
            查看订单
          </Button>
          <Button>
            <Play className="mr-2 h-4 w-4" />
            启动
          </Button>
          <Button variant="outline">
            <Pause className="mr-2 h-4 w-4" />
            暂停
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        <div className="lg:col-span-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center">
                <Activity className="mr-2 h-5 w-5" />
                工作流程图
              </CardTitle>
              <div className="flex items-center space-x-2">
                <Select value={viewMode} onValueChange={setViewMode}>
                  <SelectTrigger className="w-[120px]">
                    <SelectValue placeholder="视图模式" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="graph">流程图</SelectItem>
                    <SelectItem value="timeline">时间线</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" size="sm">
                  <RotateCcw className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {viewMode === 'graph' ? (
                <div className="h-[600px] w-full">
                  <WorkflowVisualizationComponent
                    steps={workflow.steps.map((step: any) => ({
                      ...step,
                      dependencies: step.dependencies || []
                    }))}
                    onStepClick={(stepId) => {
                      const step = workflow.steps.find((s: any) => s.id === stepId);
                      if (step) {
                        setSelectedStep(step);
                      }
                    }}
                  />
                </div>
              ) : (
                <div className="space-y-4">
                  {workflow.steps.map((step: any, index: number) => (
                    <div 
                      key={step.id} 
                      className={`flex items-start p-4 border rounded-lg ${
                        step.status === 'COMPLETED' ? 'bg-green-50 border-green-200' : 
                        step.status === 'IN_PROGRESS' ? 'bg-blue-50 border-blue-200' : 
                        'bg-gray-50 border-gray-200'
                      }`}
                    >
                      <div className="flex-shrink-0">
                        <div className={`flex h-8 w-8 items-center justify-center rounded-full ${
                          step.status === 'COMPLETED' ? 'bg-green-500' : 
                          step.status === 'IN_PROGRESS' ? 'bg-blue-500' : 
                          'bg-gray-300'
                        }`}>
                          {step.status === 'COMPLETED' ? (
                            <CheckCircle className="h-5 w-5 text-white" />
                          ) : step.status === 'IN_PROGRESS' ? (
                            <Clock className="h-5 w-5 text-white" />
                          ) : (
                            <div className="h-5 w-5 rounded-full bg-gray-100"></div>
                          )}
                        </div>
                        {index !== workflow.steps.length - 1 && (
                          <div className="h-12 w-0.5 bg-gray-200 ml-4 mt-2"></div>
                        )}
                      </div>
                      
                      <div className="ml-4 flex-1">
                        <div className="flex items-center justify-between">
                          <h3 className="font-medium">{step.name}</h3>
                          <div className="flex items-center space-x-2">
                            <StepTypeBadge type={step.type} />
                            <StatusBadge status={step.status} />
                          </div>
                        </div>
                        
                        <p className="text-sm text-muted-foreground mt-1">
                          {step.description}
                        </p>
                        
                        <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                          <div className="flex items-center">
                            <User className="mr-1 h-3 w-3" />
                            <span>{step.responsibleUser}</span>
                          </div>
                          <div className="flex items-center">
                            <Clock className="mr-1 h-3 w-3" />
                            <span>预计 {step.estimatedDuration} 小时</span>
                          </div>
                          {step.completedAt && (
                            <div className="flex items-center col-span-2">
                              <Calendar className="mr-1 h-3 w-3" />
                              <span>完成于: {step.completedAt}</span>
                            </div>
                          )}
                          {step.startedAt && !step.completedAt && (
                            <div className="flex items-center col-span-2">
                              <Clock className="mr-1 h-3 w-3" />
                              <span>开始于: {step.startedAt}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>工作流信息</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">订单</span>
                  <span>{workflow.orderNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">客户</span>
                  <span>{workflow.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">贸易条件</span>
                  <span>{workflow.tradeTerms}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">状态</span>
                  <span>{workflow.status}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">进度</span>
                  <span>{workflow.progress}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">开始日期</span>
                  <span>{workflow.startedAt}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">预计完成</span>
                  <span>{workflow.estimatedCompletion}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>步骤统计</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm">已完成</span>
                  <span className="text-sm font-medium">{workflow.completedSteps}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">进行中</span>
                  <span className="text-sm font-medium">
                    {workflow.steps.filter((s: any) => s.status === 'IN_PROGRESS').length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">待处理</span>
                  <span className="text-sm font-medium">
                    {workflow.steps.filter((s: any) => s.status === 'PENDING').length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">总计</span>
                  <span className="text-sm font-medium">{workflow.totalSteps}</span>
                </div>
                
                <div className="pt-4">
                  <div className="w-full bg-secondary rounded-full h-2.5">
                    <div 
                      className="bg-primary h-2.5 rounded-full" 
                      style={{ width: `${workflow.progress}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>0%</span>
                    <span>{workflow.progress}%</span>
                    <span>100%</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>
                {selectedStep ? selectedStep.name : '当前步骤'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {selectedStep ? (
                <div className="space-y-3">
                  <div>
                    <h3 className="font-medium">{selectedStep.name}</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      {selectedStep.description}
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="flex items-center">
                      <User className="mr-1 h-4 w-4" />
                      <span>负责人</span>
                    </div>
                    <div>{selectedStep.responsibleUser}</div>
                    
                    <div className="flex items-center">
                      <Clock className="mr-1 h-4 w-4" />
                      <span>预计耗时</span>
                    </div>
                    <div>{selectedStep.estimatedDuration} 小时</div>
                    
                    <div className="flex items-center">
                      <Activity className="mr-1 h-4 w-4" />
                      <span>步骤类型</span>
                    </div>
                    <div>
                      <StepTypeBadge type={selectedStep.type} />
                    </div>
                    
                    <div className="flex items-center">
                      <Package className="mr-1 h-4 w-4" />
                      <span>状态</span>
                    </div>
                    <div>
                      <StatusBadge status={selectedStep.status} />
                    </div>
                  </div>
                  
                  {selectedStep.requiredDocuments && selectedStep.requiredDocuments.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium mb-1">所需文档</h4>
                      <div className="flex flex-wrap gap-1">
                        {selectedStep.requiredDocuments.map((doc: string, idx: number) => (
                          <Badge key={idx} variant="secondary" className="text-xs">
                            {doc}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  <div className="pt-2">
                    <Button size="sm" className="w-full">
                      <ExternalLink className="mr-2 h-4 w-4" />
                      查看详情
                    </Button>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex items-center space-x-3">
                    <div className="bg-blue-500 h-10 w-10 rounded-full flex items-center justify-center text-white">
                      <Clock className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-medium">
                        {workflow.steps.find((s: any) => s.status === 'IN_PROGRESS')?.name || '无进行中步骤'}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        负责人: {workflow.steps.find((s: any) => s.status === 'IN_PROGRESS')?.responsibleUser || '未分配'}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}