// 定义外贸相关的类型和接口

// 成本价类型枚举
export enum CostPriceType {
  INCLUDE_TAX = 'INCLUDE_TAX',    // 含税价
  EXCLUDE_TAX = 'EXCLUDE_TAX'     // 不含税价
}

// 贸易条件枚举
export enum TradeTerms {
  FOB = 'FOB',  // Free On Board - 装运港船上交货
  CIF = 'CIF',  // Cost Insurance Freight - 成本加保险费、运费
  EXW = 'EXW',  // Ex Works - 工厂交货
  DDP = 'DDP',  // Delivered Duty Paid - 完税后交货
}

// 订单状态枚举
export enum OrderStatus {
  PENDING = 'PENDING',           // 待处理
  CONFIRMED = 'CONFIRMED',       // 已确认
  IN_PRODUCTION = 'IN_PRODUCTION', // 生产中
  QUALITY_CHECK = 'QUALITY_CHECK', // 质检中
  AWAITING_EXPORT = 'AWAITING_EXPORT', // 等待出口
  EXPORTED = 'EXPORTED',         // 已出口
  IN_TRANSIT = 'IN_TRANSIT',     // 运输中
  DELIVERED = 'DELIVERED',       // 已交付
  COMPLETED = 'COMPLETED',       // 已完成
  CANCELLED = 'CANCELLED',       // 已取消
}

// 付款方式枚举
export enum PaymentMethod {
  T_T = 'T_T',           // 电汇
  L_C = 'L_C',           // 信用证
  D_P = 'D_P',           // 承兑交单
  D_A = 'D_A',           // 付款交单
  WESTERN_UNION = 'WESTERN_UNION', // 西联汇款
  PAYPAL = 'PAYPAL',
  OTHER = 'OTHER',
}

// 文档类型枚举
export enum DocumentType {
  PROFORMA_INVOICE = 'PROFORMA_INVOICE',     // 形式发票
  COMMERCIAL_INVOICE = 'COMMERCIAL_INVOICE', // 商业发票
  PACKING_LIST = 'PACKING_LIST',             // 装箱单
  BILL_OF_LADING = 'BILL_OF_LADING',         // 提单
  CERTIFICATE_OF_ORIGIN = 'CERTIFICATE_OF_ORIGIN', // 原产地证书
  INSURANCE_CERTIFICATE = 'INSURANCE_CERTIFICATE', // 保险证书
  INSPECTION_CERTIFICATE = 'INSPECTION_CERTIFICATE', // 检验证书
  CONTRACT = 'CONTRACT',                       // 合同
  PAYMENT_RECEIPT = 'PAYMENT_RECEIPT',         // 付款凭证
  SHIPPING_ADVICE = 'SHIPPING_ADVICE',         // 装运通知
  OTHER = 'OTHER',                             // 其他
}

// 工作流步骤类型枚举
export enum WorkflowStepType {
  MANUAL = 'MANUAL',      // 手动
  SYSTEM = 'SYSTEM',      // 系统自动
  APPROVAL = 'APPROVAL',  // 审批
  AUTOMATED = 'AUTOMATED' // 自动化任务
}

// 工作流状态枚举
export enum WorkflowStatus {
  PENDING = 'PENDING',     // 待启动
  IN_PROGRESS = 'IN_PROGRESS', // 进行中
  SUSPENDED = 'SUSPENDED', // 已暂停
  COMPLETED = 'COMPLETED', // 已完成
  CANCELLED = 'CANCELLED', // 已取消
}

// 任务类型枚举
export enum TaskType {
  QUOTATION_FOLLOW_UP = 'QUOTATION_FOLLOW_UP',    // 报价跟进
  CONTRACT_SIGNATURE = 'CONTRACT_SIGNATURE',       // 合同签署
  PRODUCTION_START = 'PRODUCTION_START',           // 生产开始
  QUALITY_INSPECTION = 'QUALITY_INSPECTION',       // 质量检验
  CUSTOMS_CLEARANCE = 'CUSTOMS_CLEARANCE',         // 报关手续
  SHIPPING_ARRANGE = 'SHIPPING_ARRANGE',           // 运输安排
  DOCUMENT_PREPARATION = 'DOCUMENT_PREPARATION',   // 单证准备
  PAYMENT_FOLLOW_UP = 'PAYMENT_FOLLOW_UP',         // 付款跟进
  DELIVERY_CONFIRMATION = 'DELIVERY_CONFIRMATION', // 交货确认
  OTHER = 'OTHER'                                  // 其他
}

// 任务优先级枚举
export enum TaskPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
}

// 任务状态枚举
export enum TaskStatus {
  PENDING = 'PENDING',     // 待处理
  IN_PROGRESS = 'IN_PROGRESS', // 进行中
  COMPLETED = 'COMPLETED', // 已完成
  CANCELLED = 'CANCELLED', // 已取消
  OVERDUE = 'OVERDUE',     // 已逾期
}

// 客户接口
export interface Customer {
  id: string;
  name: string;
  company?: string;
  phone?: string;
  email?: string;
  country?: string;
  address?: string;
  creditLevel?: string;   // 信用等级 (AA/A/B/C)
  taxId?: string;         // 税号
  currency?: string;      // 偏好货币
  language?: string;      // 偏好语言
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

// 产品接口
export interface Product {
  id: string;
  name: string;
  description?: string;
  sku: string;
  categoryId?: string;
  unitPrice: number;
  unit: string;           // 单位
  weight?: number;        // 重量(kg)
  volume?: number;        // 体积(m³)
  dimensions?: string;    // 长x宽x高
  packagingInfo?: string; // 包装信息
  certifications?: string[]; // 认证列表
  isActive: boolean;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
  costPrice: number;      // 成本价
  costPriceType: CostPriceType; // 成本价类型（含税/不含税）
}

// 订单项目接口
export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  product: Product;
  quantity: number;
  unitPrice: number;      // 成交单价
  totalAmount: number;    // 小计金额
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

// 付款记录接口
export interface OrderPayment {
  id: string;
  orderId: string;
  amount: number;
  currency: string;
  paymentDate: Date;
  paymentMethod: PaymentMethod;
  transactionRef?: string; // 交易参考号
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

// 订单接口
export interface Order {
  id: string;
  orderNumber: string;
  customer: Customer;
  customerId: string;
  orderDate: Date;
  deliveryDate?: Date;
  tradeTerms: TradeTerms;
  status: OrderStatus;
  currency: string;
  totalAmount: number;
  totalWeight: number;
  totalVolume: number;
  incotermsPlace?: string;    // 贸易术语地点
  originCountry?: string;     // 起运国
  destinationCountry?: string; // 目的国
  paymentTerms?: string;      // 付款条件
  notes?: string;
  quotation?: Quotation;      // 关联报价单
  orderItems: OrderItem[];    // 订单项目
  payments: OrderPayment[];   // 付款记录
  workflowInstance?: WorkflowInstance; // 关联工作流实例
  documents: Document[];      // 相关文档
  tasks: Task[];              // 相关任务
  createdAt: Date;
  updatedAt: Date;
}

// 报价状态枚举
export enum QuotationStatus {
  DRAFT = 'DRAFT',       // 草稿
  SENT = 'SENT',         // 已发送
  ACCEPTED = 'ACCEPTED', // 已接受
  REJECTED = 'REJECTED', // 已拒绝
  EXPIRED = 'EXPIRED',   // 已过期
  CONVERTED = 'CONVERTED', // 已转换为订单
}

// 报价单接口
export interface Quotation {
  id: string;
  quotationNumber: string;
  customer: Customer;
  customerId: string;
  quotationDate: Date;
  expiryDate: Date;
  status: QuotationStatus;
  tradeTerms: TradeTerms;
  currency: string;
  totalAmount: number;
  notes?: string;
  quotationItems: QuotationItem[];
  order?: Order;
  costBreakdowns: QuotationCostBreakdown[];
  createdAt: Date;
  updatedAt: Date;
}

// 报价项目接口
export interface QuotationItem {
  id: string;
  quotationId: string;
  productId: string;
  product: Product;
  quantity: number;
  unitPrice: number;      // 报价单价
  totalAmount: number;    // 小计金额
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

// 成本类型枚举
export enum CostType {
  PRODUCT_COST = 'PRODUCT_COST',           // 产品成本
  DOMESTIC_FREIGHT = 'DOMESTIC_FREIGHT',   // 国内运费
  EXPORT_DUTY = 'EXPORT_DUTY',             // 出口关税
  INSURANCE = 'INSURANCE',                 // 保险费
  INTERNATIONAL_FREIGHT = 'INTERNATIONAL_FREIGHT', // 国际运费
  IMPORT_DUTY = 'IMPORT_DUTY',             // 进口关税
  HANDLING_FEE = 'HANDLING_FEE',           // 手续费
  OTHER = 'OTHER',                         // 其他费用
}

// 报价成本分解接口
export interface QuotationCostBreakdown {
  id: string;
  quotationId: string;
  costType: CostType;
  description: string;    // 成本说明
  amount: number;
  currency: string;
  percentage?: number;    // 占比
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

// 工作流模板接口
export interface WorkflowTemplate {
  id: string;
  name: string;
  description?: string;
  tradeTerms: TradeTerms;
  isActive: boolean;
  steps: WorkflowTemplateStep[];
  createdAt: Date;
  updatedAt: Date;
}

// 工作流模板步骤接口
export interface WorkflowTemplateStep {
  id: string;
  templateId: string;
  name: string;
  description?: string;
  stepNumber: number;
  type: WorkflowStepType;
  estimatedDuration?: number; // 预计耗时(小时)
  requiredDocuments: string[]; // 必需文档
  dependencies: string[];     // 依赖的其他步骤ID
  autoTransition: boolean;    // 是否自动流转
  createdAt: Date;
  updatedAt: Date;
}

// 工作流实例接口
export interface WorkflowInstance {
  id: string;
  orderId: string;
  order: Order;
  templateId: string;
  template: WorkflowTemplate;
  currentStep?: string;       // 当前步骤ID
  status: WorkflowStatus;
  startedAt?: Date;
  completedAt?: Date;
  executions: WorkflowExecution[]; // 步骤执行记录
  tasks: Task[];              // 相关任务
  createdAt: Date;
  updatedAt: Date;
}

// 工作流执行记录接口
export interface WorkflowExecution {
  id: string;
  instanceId: string;
  instance: WorkflowInstance;
  stepId: string;
  stepName: string;
  status: ExecutionStatus;
  startedAt?: Date;
  completedAt?: Date;
  executedBy?: string;        // 执行人ID
  executedByUser?: any;       // 执行人用户对象
  notes?: string;             // 执行备注
  documents: Document[];      // 相关文档
  createdAt: Date;
  updatedAt: Date;
}

// 执行状态枚举
export enum ExecutionStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  SKIPPED = 'SKIPPED',
}

// 任务接口
export interface Task {
  id: string;
  title: string;
  description?: string;
  type: TaskType;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate?: Date;             // 截止日期
  reminderDate?: Date;        // 提醒日期
  estimatedDuration?: number; // 预计时长(分钟)
  
  // 业务关联
  orderId?: string;
  order?: Order;
  workflowInstanceId?: string;
  workflowInstance?: WorkflowInstance;
  assignedTo?: string;        // 分配给的用户ID
  assignedToUser?: any;       // 分配给的用户对象
  customerName?: string;
  orderNumber?: string;
  tradeTerms?: TradeTerms;
  
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// 文档接口
export interface Document {
  id: string;
  fileName: string;           // 文件名
  originalName: string;       // 原始文件名
  fileSize: number;           // 文件大小(字节)
  mimeType: string;           // MIME类型
  filePath: string;           // 文件路径
  documentType: DocumentType; // 文档类型
  description?: string;
  
  // 业务关联
  orderId?: string;
  order?: Order;
  customerId?: string;
  customer?: Customer;
  quotationId?: string;
  quotation?: Quotation;
  workflowExecutionId?: string;
  workflowExecution?: WorkflowExecution;
  
  version: number;            // 版本号
  isCurrent: boolean;         // 是否当前版本
  uploadedBy?: string;        // 上传人ID
  uploadedByUser?: any;       // 上传人用户对象
  tags: string[];             // 标签
  createdAt: Date;
  updatedAt: Date;
}