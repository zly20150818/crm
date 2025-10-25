# 基于工作流的外贸报价系统 - 完整方案

## 一、核心理念

### 传统方式的问题：
❌ 自动计算不准确  
❌ 需要手动复制信息给供应商  
❌ 报价来回沟通效率低  
❌ 无法追踪报价进度  

### 新方案的优势：
✅ **工作流驱动**：每项费用都是一个询价任务  
✅ **供应商管理**：维护常用供应商联系方式  
✅ **一键询价**：自动生成询价信息，快速发送  
✅ **进度追踪**：实时查看哪些费用已报价，哪些待确认  
✅ **历史记录**：保存所有报价历史，方便对比  
✅ **智能推荐**：基于历史数据推荐最优供应商  

---

## 二、供应商管理体系

### 2.1 供应商分类

```typescript
enum SupplierType {
  LOGISTICS_DOMESTIC = 'LOGISTICS_DOMESTIC',     // 国内物流
  CUSTOMS_BROKER = 'CUSTOMS_BROKER',             // 报关行
  FREIGHT_FORWARDER = 'FREIGHT_FORWARDER',       // 国际货代
  PORT_OPERATOR = 'PORT_OPERATOR',               // 港口操作
  INSPECTION_AGENCY = 'INSPECTION_AGENCY',       // 商检机构
  CERTIFICATE_AGENCY = 'CERTIFICATE_AGENCY',     // 单证代理
  BANK = 'BANK',                                 // 银行
  INSURANCE_COMPANY = 'INSURANCE_COMPANY',       // 保险公司
  PACKAGING_SUPPLIER = 'PACKAGING_SUPPLIER',     // 包装供应商
}
```

### 2.2 供应商数据模型

```prisma
model Supplier {
  id                String        @id @default(cuid())
  type              SupplierType  // 供应商类型
  
  // 基本信息
  companyName       String        // 公司名称
  companyName_en    String?       // 英文名称
  shortName         String?       // 简称
  
  // 服务范围
  serviceScope      String?       // 服务范围（如：华东地区、全国）
  coveragePorts     String?       // 覆盖港口（JSON数组）
  
  // 评级信息
  rating            Float?        @default(5.0)  // 评分(1-5)
  responseTime      Int?          // 平均响应时间(分钟)
  reliability       Float?        // 可靠性评分
  
  // 价格信息
  priceLevel        String?       // 价格水平：low/medium/high
  
  // 状态
  isPreferred       Boolean       @default(false)  // 是否优选供应商
  isActive          Boolean       @default(true)
  
  // 联系人
  contacts          SupplierContact[]
  
  // 报价历史
  quotationRequests QuotationRequest[]
  
  createdAt         DateTime      @default(now())
  updatedAt         DateTime      @updatedAt
}

model SupplierContact {
  id            String    @id @default(cuid())
  supplierId    String
  supplier      Supplier  @relation(fields: [supplierId], references: [id], onDelete: Cascade)
  
  // 联系人信息
  name          String    // 姓名
  position      String?   // 职位
  department    String?   // 部门
  
  // 联系方式
  phone         String?   // 电话
  mobile        String?   // 手机
  email         String?   // 邮箱
  wechat        String?   // 微信号
  whatsapp      String?   // WhatsApp
  
  // 偏好设置
  preferredContact String? // 首选联系方式：phone/email/wechat/whatsapp
  language      String?   @default("zh-CN")  // 语言偏好
  
  // 工作时间
  workingHours  String?   // 工作时间（JSON）
  timezone      String?   // 时区
  
  // 状态
  isPrimary     Boolean   @default(false)  // 是否主要联系人
  isActive      Boolean   @default(true)
  
  // 备注
  notes         String?
  
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  
  @@index([supplierId])
}
```

---

## 三、询价工作流设计

### 3.1 报价项目（费用类型）

```typescript
enum QuotationItemType {
  // 国内段
  INLAND_FREIGHT = 'INLAND_FREIGHT',           // 国内运费（工厂→港口）
  CUSTOMS_CLEARANCE = 'CUSTOMS_CLEARANCE',     // 报关费
  PORT_CHARGES = 'PORT_CHARGES',               // 港杂费
  INSPECTION = 'INSPECTION',                   // 商检费
  DOCUMENTATION = 'DOCUMENTATION',             // 单证费（原产地证、熏蒸证等）
  PACKAGING = 'PACKAGING',                     // 包装费
  WAREHOUSING = 'WAREHOUSING',                 // 仓储费
  
  // 国际段
  INTERNATIONAL_FREIGHT = 'INTERNATIONAL_FREIGHT',  // 国际运费
  INSURANCE = 'INSURANCE',                     // 保险费
  
  // 银行费用
  BANK_FEES = 'BANK_FEES',                     // 银行费用
  
  // 其他
  OTHER = 'OTHER',                             // 其他费用
}
```

### 3.2 询价请求模型

```prisma
model QuotationRequest {
  id                String              @id @default(cuid())
  
  // 关联报价单
  quotationId       String
  quotation         QuotationTemplate   @relation(fields: [quotationId], references: [id], onDelete: Cascade)
  
  // 询价类型
  itemType          QuotationItemType
  itemName          String              // 费用项名称
  
  // 询价供应商
  supplierId        String
  supplier          Supplier            @relation(fields: [supplierId], references: [id])
  
  // 货物信息（自动生成）
  cargoInfo         String              // JSON: 货物详情
  
  // 询价信息模板（自动生成）
  inquiryTemplate   String              // 询价文本模板
  
  // 状态
  status            RequestStatus       @default(PENDING)
  
  // 供应商报价
  quotedPrice       Float?              // 报价金额
  quotedCurrency    String?             // 报价币种
  quotedAt          DateTime?           // 报价时间
  validUntil        DateTime?           // 有效期
  
  // 报价详情
  quoteDetails      String?             // JSON: 报价明细
  quoteNotes        String?             // 报价备注
  quoteDocument     String?             // 报价文件路径
  
  // 沟通记录
  communications    QuotationCommunication[]
  
  // 是否采纳
  isAccepted        Boolean?            // 是否接受此报价
  acceptedAt        DateTime?
  rejectionReason   String?
  
  createdAt         DateTime            @default(now())
  updatedAt         DateTime            @updatedAt
  createdBy         String?
  
  @@index([quotationId])
  @@index([supplierId])
  @@index([status])
}

enum RequestStatus {
  PENDING           // 待询价
  SENT              // 已发送
  QUOTED            // 已报价
  ACCEPTED          // 已接受
  REJECTED          // 已拒绝
  EXPIRED           // 已过期
}

model QuotationCommunication {
  id                String            @id @default(cuid())
  requestId         String
  request           QuotationRequest  @relation(fields: [requestId], references: [id], onDelete: Cascade)
  
  // 沟通信息
  channel           String            // phone/email/wechat/whatsapp
  direction         String            // outbound/inbound
  content           String            // 沟通内容
  attachments       String?           // 附件（JSON数组）
  
  // 时间
  communicatedAt    DateTime          @default(now())
  communicatedBy    String?
  
  @@index([requestId])
}
```

---

## 四、工作流界面设计

### 4.1 报价创建工作流

```
报价流程：
第1步：基本信息（客户、产品、贸易条款）
    ↓
第2步：询价中心（各项费用批量询价）
    ↓
第3步：报价汇总（录入供应商报价）
    ↓
第4步：价格计算（自动计算并反推售价）
    ↓
第5步：价格调整（手动调整产品售价）
    ↓
第6步：生成报价单
```

### 4.2 询价中心界面

```
┌──────────────────────────────────────────────────────────────┐
│ 报价单 Q20240001 - 询价中心                  [保存] [下一步] │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│ 📦 货物信息概览                                              │
│ ┌────────────────────────────────────────────────────────┐   │
│ │ • 产品：T恤 × 5000件，牛仔裤 × 2000件                  │   │
│ │ • 总重量：2,000 kg                                     │   │
│ │ • 总体积：9 m³                                         │   │
│ │ • 装运港：上海港                                       │   │
│ │ • 目的港：洛杉矶港                                     │   │
│ │ • 运输方式：海运（拼箱）                               │   │
│ └────────────────────────────────────────────────────────┘   │
│                                                              │
│ 💰 费用询价清单                                 [全部展开]   │
│                                                              │
│ ┌────────────────────────────────────────────────────────┐   │
│ │ 1. 国内运费（工厂→上海港）          [待询价]  [展开▼] │   │
│ └────────────────────────────────────────────────────────┘   │
│   供应商推荐（3家）：                        [查看更多▼]     │
│   ┌──────────────────────────────────────────────────────┐   │
│   │ ✓ 顺丰物流 ⭐4.8 | 响应快(15min) | ¥¥              │   │
│   │   📞 联系人：张经理 | 📱 13800138000                │   │
│   │   📧 zhang@sf.com | 💬 微信: sf_zhang               │   │
│   │   ┌──────────────────────────────────────────────┐   │   │
│   │   │ [📋 复制货物信息] [📞 拨打电话]               │   │   │
│   │   │ [📧 发送邮件] [💬 打开微信] [💬 WhatsApp]     │   │   │
│   │   └──────────────────────────────────────────────┘   │   │
│   │   已报价：¥1,200 (有效期: 2024-12-31)  [采纳] [拒绝]│   │
│   └──────────────────────────────────────────────────────┘   │
│   ┌──────────────────────────────────────────────────────┐   │
│   │ □ 德邦物流 ⭐4.6 | 响应中(30min) | ¥               │   │
│   │   📞 联系人：李经理 | 📱 13900139000                │   │
│   │   📧 li@deppon.com | 💬 微信: deppon_li            │   │
│   │   ┌──────────────────────────────────────────────┐   │   │
│   │   │ [📋 复制货物信息] [📧 发送询价邮件]           │   │   │
│   │   └──────────────────────────────────────────────┘   │   │
│   │   状态：已发送 (2024-01-15 10:30) [待回复]          │   │
│   └──────────────────────────────────────────────────────┘   │
│   ┌──────────────────────────────────────────────────────┐   │
│   │ □ 安能物流 ⭐4.5 | 响应慢(60min) | ¥               │   │
│   │   📞 联系人：王经理 | 📱 13700137000                │   │
│   │   [📋 复制货物信息] [📧 发送邮件]                   │   │
│   │   状态：待询价                                       │   │
│   └──────────────────────────────────────────────────────┘   │
│   [+ 添加其他供应商] [手动输入价格]                         │
│                                                              │
│ ┌────────────────────────────────────────────────────────┐   │
│ │ 2. 报关费                               [已报价]  [▼]  │   │
│ └────────────────────────────────────────────────────────┘   │
│   已采纳：正信报关 | ¥500 | 联系人：赵经理              [√]│
│                                                              │
│ ┌────────────────────────────────────────────────────────┐   │
│ │ 3. 港杂费                               [待询价]  [▼]  │   │
│ └────────────────────────────────────────────────────────┘   │
│                                                              │
│ ┌────────────────────────────────────────────────────────┐   │
│ │ 4. 商检费                               [待询价]  [▼]  │   │
│ └────────────────────────────────────────────────────────┘   │
│                                                              │
│ ┌────────────────────────────────────────────────────────┐   │
│ │ 5. 单证费（原产地证+熏蒸证）            [待询价]  [▼]  │   │
│ └────────────────────────────────────────────────────────┘   │
│                                                              │
│ ┌────────────────────────────────────────────────────────┐   │
│ │ 6. 国际运费（上海→洛杉矶）              [待询价]  [▼]  │   │
│ └────────────────────────────────────────────────────────┘   │
│   推荐货代（5家）：                          [查看全部▼]     │
│   • 中远海运 ⭐4.9 | 联系人：孙经理           [询价]         │
│   • 马士基 ⭐4.8 | 联系人：陈经理             [询价]         │
│   • 东方海外 ⭐4.7 | 联系人：周经理           [询价]         │
│                                                              │
│ ┌────────────────────────────────────────────────────────┐   │
│ │ 7. 保险费                               [待询价]  [▼]  │   │
│ └────────────────────────────────────────────────────────┘   │
│                                                              │
│ ┌────────────────────────────────────────────────────────┐   │
│ │ 8. 银行费用                             [待询价]  [▼]  │   │
│ └────────────────────────────────────────────────────────┘   │
│                                                              │
│ 📊 询价进度：8项中 2项已完成，6项待询价                     │
│ ┌────────────────────────────────────────────────────────┐   │
│ │ ████████░░░░░░░░░░░░░░░░░░░░░░░░░░ 25%                 │   │
│ └────────────────────────────────────────────────────────┘   │
│                                                              │
│        [批量发送询价] [保存草稿] [完成询价，进入下一步→]    │
└──────────────────────────────────────────────────────────────┘
```

### 4.3 货物信息自动生成模板

**系统根据选择的产品自动生成询价文本，用户可一键复制：**

#### 模板1：国内运费询价

```
【运输询价】
您好！需要询价以下货物的运输：

货物信息：
• 产品1：T恤，数量5000件
  - 单件重量：0.2kg，单件体积：0.001m³
  - 小计：1000kg，5m³
• 产品2：牛仔裤，数量2000件
  - 单件重量：0.5kg，单件体积：0.002m³
  - 小计：1000kg，4m³

总计：
• 总重量：2000kg
• 总体积：9m³
• 货物价值：约¥296,500

运输路线：
• 起点：[工厂地址]
• 终点：上海港
• 要求时效：[可选]

请提供：
1. 运输报价（含燃油费等）
2. 预计时效
3. 报价有效期
4. 是否含保险

报价单号：Q20240001
联系人：[您的姓名]
电话：[您的电话]

期待您的回复，谢谢！
```

#### 模板2：报关费询价

```
【报关询价】
您好！需要报关服务报价：

货物信息：
• 品名：服装（T恤、牛仔裤）
• 数量：7000件
• 重量：2000kg
• 体积：9m³
• 货值：约¥296,500
• HS编码：
  - 61091000（T恤）5000件
  - 62034200（牛仔裤）2000件

出口信息：
• 出口港：上海港
• 目的地：美国洛杉矹
• 贸易方式：FOB
• 客户：ABC Trading Company

需要服务：
□ 报关服务
□ 商检服务
□ 原产地证（如需要）
□ 熏蒸证（如需要）

请提供：
1. 报关费用明细
2. 预计报关时长
3. 报价有效期

报价单号：Q20240001
期待您的回复！
```

#### 模板3：国际运费询价

```
【国际海运询价】
您好！需要询价以下国际运输：

货物信息：
• 品名：Garments (T-shirts & Jeans)
• 件数：7000 pieces
• 总重：2000kg
• 总体积：9m³
• 计费重量：2000kg（取实重）

航线：
• 起运港：Shanghai, China
• 目的港：Los Angeles, USA
• 运输方式：Sea Freight - LCL（拼箱）

要求：
• 预计发货时间：[日期]
• 是否需要保险：是/否
• 是否需要目的港清关：否（FOB条款）

请提供：
1. 海运费报价（USD）
2. 燃油附加费
3. 操作费
4. 预计航程天数
5. 报价有效期

Quote Number: Q20240001
Contact: [Your Name]
Tel: [Your Phone]
Email: [Your Email]

Looking forward to your quote. Thank you!
```

---

## 五、一键操作功能设计

### 5.1 快速联系功能

```typescript
interface QuickContactActions {
  // 1. 复制货物信息
  copyCargoInfo: () => void;
  
  // 2. 拨打电话
  callPhone: (phoneNumber: string) => void;  // 在移动端打开拨号
  
  // 3. 发送邮件
  sendEmail: (params: {
    to: string;
    subject: string;
    body: string;
    attachments?: File[];
  }) => void;
  
  // 4. 打开微信
  openWechat: (wechatId: string) => void;  // 复制微信号并提示
  
  // 5. 打开WhatsApp
  openWhatsApp: (params: {
    phoneNumber: string;
    message: string;
  }) => void;
  
  // 6. 生成询价文档
  generateInquiryDoc: (format: 'PDF' | 'WORD' | 'EXCEL') => void;
}
```

### 5.2 复制货物信息实现

```typescript
// 点击"复制货物信息"按钮
function copyCargoInfo(quotationId: string, itemType: QuotationItemType) {
  // 1. 根据询价类型生成相应模板
  const template = generateInquiryTemplate(quotationId, itemType);
  
  // 2. 复制到剪贴板
  navigator.clipboard.writeText(template);
  
  // 3. 显示提示
  toast.success('货物信息已复制到剪贴板，可直接发送给供应商！');
  
  // 4. 记录操作日志
  logCommunication({
    quotationId,
    itemType,
    action: 'COPY_INFO',
    timestamp: new Date()
  });
}
```

### 5.3 一键发送邮件

```typescript
function sendInquiryEmail(params: {
  quotationId: string;
  supplierId: string;
  contactEmail: string;
  itemType: QuotationItemType;
}) {
  // 1. 生成邮件内容
  const emailContent = generateEmailTemplate(params);
  
  // 2. 打开邮件客户端（或使用内置邮件服务）
  if (useBuiltInEmail) {
    // 使用系统邮件服务发送
    await emailService.send({
      to: params.contactEmail,
      subject: emailContent.subject,
      html: emailContent.body,
      attachments: emailContent.attachments
    });
    
    toast.success('询价邮件已发送！');
  } else {
    // 打开用户的邮件客户端
    window.location.href = `mailto:${params.contactEmail}?subject=${encodeURIComponent(emailContent.subject)}&body=${encodeURIComponent(emailContent.body)}`;
  }
  
  // 3. 更新询价状态
  await updateQuotationRequest(params.quotationId, {
    status: 'SENT',
    sentAt: new Date()
  });
  
  // 4. 记录沟通日志
  await createCommunicationLog({
    requestId: params.quotationId,
    channel: 'email',
    direction: 'outbound',
    content: emailContent.body
  });
}
```

### 5.4 打开微信功能

```typescript
function openWechat(wechatId: string) {
  // 1. 复制微信号
  navigator.clipboard.writeText(wechatId);
  
  // 2. 显示操作提示
  showModal({
    title: '打开微信',
    content: `
      微信号 "${wechatId}" 已复制到剪贴板
      
      请按以下步骤操作：
      1. 打开微信
      2. 点击右上角 "+" 
      3. 选择"添加朋友"
      4. 粘贴微信号搜索
      5. 发送询价信息
    `,
    actions: [
      {
        label: '已复制货物信息',
        onClick: () => copyCargoInfo(quotationId, itemType)
      },
      {
        label: '我知道了',
        primary: true
      }
    ]
  });
  
  // 3. 尝试打开微信（如果是PC端且安装了微信）
  if (isDesktop && hasWechatInstalled) {
    window.open(`weixin://dl/chat?${wechatId}`);
  }
}
```

### 5.5 WhatsApp快速询价

```typescript
function openWhatsApp(params: {
  phoneNumber: string;
  message: string;
}) {
  // WhatsApp API格式
  const whatsappUrl = `https://wa.me/${params.phoneNumber}?text=${encodeURIComponent(params.message)}`;
  
  // 在新窗口打开
  window.open(whatsappUrl, '_blank');
  
  // 记录沟通
  logCommunication({
    channel: 'whatsapp',
    direction: 'outbound',
    content: params.message
  });
}
```

---

## 六、供应商智能推荐系统

### 6.1 推荐算法

```typescript
interface RecommendationFactors {
  rating: number;              // 评分权重：30%
  responseTime: number;        // 响应速度权重：25%
  priceLevel: number;          // 价格水平权重：20%
  reliability: number;         // 可靠性权重：15%
  historicalUsage: number;     // 历史使用频率权重：10%
}

async function recommendSuppliers(params: {
  itemType: QuotationItemType;
  originPort?: string;
  destinationPort?: string;
  urgency: 'high' | 'medium' | 'low';
  limit: number;
}): Promise<Supplier[]> {
  
  // 1. 筛选符合条件的供应商
  let suppliers = await prisma.supplier.findMany({
    where: {
      type: mapItemTypeToSupplierType(params.itemType),
      isActive: true,
      // 如果有港口要求，检查覆盖范围
      ...(params.originPort && {
        OR: [
          { coveragePorts: { contains: params.originPort } },
          { coveragePorts: null }  // 全国范围
        ]
      })
    },
    include: {
      contacts: {
        where: { isActive: true, isPrimary: true }
      },
      quotationRequests: {
        orderBy: { createdAt: 'desc' },
        take: 10
      }
    }
  });
  
  // 2. 计算综合评分
  const scoredSuppliers = suppliers.map(supplier => {
    const score = calculateRecommendationScore(supplier, params);
    return { ...supplier, recommendationScore: score };
  });
  
  // 3. 排序并返回
  return scoredSuppliers
    .sort((a, b) => b.recommendationScore - a.recommendationScore)
    .slice(0, params.limit);
}

function calculateRecommendationScore(
  supplier: Supplier,
  params: { urgency: string }
): number {
  let score = 0;
  
  // 评分（30%）
  score += (supplier.rating || 3) / 5 * 30;
  
  // 响应速度（25%，紧急情况下权重更高）
  const responseWeight = params.urgency === 'high' ? 35 : 25;
  const responseScore = supplier.responseTime 
    ? Math.max(0, 100 - supplier.responseTime) / 100 * responseWeight
    : 15;
  score += responseScore;
  
  // 价格水平（20%）
  const priceScore = {
    'low': 20,
    'medium': 15,
    'high': 10
  }[supplier.priceLevel || 'medium'];
  score += priceScore;
  
  // 可靠性（15%）
  score += (supplier.reliability || 0.8) * 15;
  
  // 历史使用（10%）
  const usageCount = supplier.quotationRequests?.length || 0;
  score += Math.min(usageCount / 10, 1) * 10;
  
  // 优选供应商加分
  if (supplier.isPreferred) {
    score += 10;
  }
  
  return score;
}
```

### 6.2 智能提醒功能

```typescript
// 供应商响应时间监控
async function monitorSupplierResponse() {
  // 查找已发送但未回复的询价
  const pendingRequests = await prisma.quotationRequest.findMany({
    where: {
      status: 'SENT',
      createdAt: {
        lt: new Date(Date.now() - 24 * 60 * 60 * 1000)  // 超过24小时
      }
    },
    include: {
      supplier: true,
      quotation: true
    }
  });
  
  // 发送提醒
  for (const request of pendingRequests) {
    await sendNotification({
      type: 'SUPPLIER_NO_RESPONSE',
      message: `供应商"${request.supplier.companyName}"已超过24小时未回复询价，建议联系其他供应商。`,
      quotationId: request.quotationId,
      actions: [
        {
          label: '催促供应商',
          action: () => remindSupplier(request.id)
        },
        {
          label: '选择其他供应商',
          action: () => showAlternativeSuppliers(request)
        }
      ]
    });
  }
}
```

---

## 七、手动输入备选方案

**对于无法从供应商获取报价的情况：**

```
┌────────────────────────────────────────────────────────┐
│ 手动输入报价                                    [保存] │
├────────────────────────────────────────────────────────┤
│                                                        │
│ 费用项：国内运费                                       │
│                                                        │
│ 报价金额 *   [1200] 元                                │
│ 币种         [CNY ▼]                                   │
│                                                        │
│ 供应商信息（可选）                                     │
│ 供应商名称   [________________]  [或选择已有供应商▼]  │
│ 联系人       [________________]                        │
│ 联系电话     [________________]                        │
│                                                        │
│ 报价有效期   [📅 2024-12-31]                          │
│                                                        │
│ 报价明细（可选）                                       │
│ ┌──────────────────────────────────────────────────┐  │
│ │ • 运输费：¥1000                                  │  │
│ │ • 燃油附加费：¥150                               │  │
│ │ • 其他费用：¥50                                  │  │
│ │ ─────────────────                                │  │
│ │ 总计：¥1200                                      │  │
│ └──────────────────────────────────────────────────┘  │
│                                                        │
│ 备注                                                   │
│ ┌──────────────────────────────────────────────────┐  │
│ │                                                  │  │
│ └──────────────────────────────────────────────────┘  │
│                                                        │
│                               [取消]          [保存]  │
└────────────────────────────────────────────────────────┘
```