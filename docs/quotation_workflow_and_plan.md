# 基于工作流的外贸报价系统 - 完整工作流程与实施计划（审阅版）

本文档描述一个由销售单人完成全流程的、以真实供应商询价为核心的外贸报价系统方案。系统强调“真实费用优先、自动估算为辅”，并支持不同贸易条款（EXW/FOB/CFR/CIF/DDP）的差异化工作流与成本项。

目录
- 一、核心理念与目标
- 二、角色权限简化
- 三、工作流阶段与状态（按贸易条款自动差异化）
- 四、费用项与真实询价机制
- 五、界面与交互设计（关键页面）
- 六、API 概览
- 七、实施计划与里程碑
- 八、风险与控制

---

一、核心理念与目标
- 真实报价优先：国内运费、报关、港杂、单证、商检、国际运费、保险、银行等费用通过“供应商询价”获得；自动估算仅作参考。
- 单人作业：销售一个人完成创建报价、询价、录入、采纳、计算、调整、出具报价单、发送、转订单。
- 可追踪：每项费用以“询价请求”形式管理，支持进度、催办、有效期提醒与历史记录。
- 成本透明：完整成本分解+目标利润率反推售价，按产品维度展示并允许人工微调。
- 贸易条款差异化：EXW/FOB/CFR/CIF/DDP 自动切换涉及的费用项与工作流阶段（例如 FOB 不包含国际运费与保险）。

---

二、角色权限简化
- SALES：默认角色，拥有完整报价链路的权限。
- ADMIN（可选）：系统配置维护（服务商、费用模板、HS 税率、PDF 模板、阈值配置等）。
- 用户系统最小化实现建议：User 增加 role 字段（'SALES' | 'ADMIN'）。

---

三、工作流阶段与状态（按贸易条款自动差异化）

状态机（统一）：INIT → INQUIRY_ONGOING → COST_READY → PRICED → QUOTED → CONVERTED

1) 基本信息（INIT）
- 输入：客户、产品/数量/重量/体积/HS、贸易条款、装运港、目的港、运输方式、币种、目标利润率、有效期。
- 校验：字段完整性。
- 贸易条款差异化初始化：生成费用项清单（见下）。

2) 询价中心（INQUIRY_ONGOING）
- 按费用项生成“询价请求”任务，推荐服务商与联系人。
- 一键复制询价模板/打开邮件/复制微信号/打开 WhatsApp。
- 录入供应商报价（金额、币种、有效期、备注、附件）、采纳报价。
- 进度与提醒：发送后 24 小时未回复提醒；报价有效期 T-2 提醒。

3) 成本汇总与价格计算（COST_READY）
- 汇总“已采纳”费用 → 计算各条款总成本。
- 目标利润率 → 反推总售价 → 分摊到产品（可选：按产品成本/重量/体积分摊）。
- 多条款对比（EXW/FOB/CFR/CIF/DDP）。

4) 价格调整（PRICED）
- 产品级单价可调整，实时计算利润与利润率。

5) 生成报价单并发送（QUOTED）
- 生成 PDF（中/英），发送邮件（内置或外部邮件客户端）。

6) 转订单（CONVERTED）
- 客户接受后，一键转订单，继承关键字段。

贸易条款与费用项差异化：
- EXW：仅产品成本与工厂内费用（无国内运费/报关/港杂/国际运费/保险/目的港）。
- FOB：产品成本 + 包装 + 税费处理 + 国内段（国内运费/报关/港杂/单证/商检/银行），无“国际运费”和“保险”。
- CFR：FOB + 国际运费。
- CIF：CFR + 保险。
- DDP：CIF + 目的港费用与进口税费（可扩展目的国侧供应商）。

---

四、费用项与真实询价机制

费用项类型（按条款自动裁剪）：
- 国内段：INLAND_FREIGHT, CUSTOMS_CLEARANCE, PORT_CHARGES, DOCUMENTATION, INSPECTION, BANK_FEES, PACKAGING, WAREHOUSING
- 国际段：INTERNATIONAL_FREIGHT（CFR/CIF/DDP）、INSURANCE（CIF/DDP）
- 目的港段（DDP）：DESTINATION_CHARGES, IMPORT_DUTY

询价请求（QuotationRequest）：
- 字段：itemType、serviceProviderId、cargoInfo(JSON)、inquiryTemplate、status(PENDING/SENT/QUOTED/ACCEPTED/REJECTED/EXPIRED)、quotedPrice、quotedCurrency、validUntil、quoteDetails(JSON)、quoteDocument、communications[]、createdBy。
- 操作：一键复制模板、发送邮件/WhatsApp/微信、录入报价、采纳、附件上传、历史对比。

模板示例：
- 国内运费询价、报关费询价、国际运费询价（包含重量/体积/起运港/目的港/时效/有效期等标准字段）。

---

五、界面与交互设计（关键页面）
- /quotations/create：四步向导（基本信息 → 询价中心 → 成本汇总与售价 → 价格调整）。
- /quotations/[id]：报价详情与历史。
- /quotations/[id]/compare：多条款对比。
- 询价中心：供应商推荐卡片、一键动作、报价录入、采纳选择、进度条与提醒。
- 成本汇总：费用清单（可编辑）、分摊策略切换、实时计算与图表。

---

六、API 概览（审阅版）
- ServiceProvider：CRUD、联系人 CRUD、按类型/港口筛选。
- QuotationTemplate：CRUD、转订单、生成 PDF、发送邮件。
- QuotationRequest：创建/批量创建、发送（邮件模板生成或 mailto）、录入/采纳报价、沟通日志。
- 计算：/api/quotations/calculate，汇总已采纳费用后计算成本与售价。

---

七、实施计划与里程碑
- 阶段1（3天）：数据模型与种子
  - 新建模型：User.role、ServiceProvider、ServiceProviderContact、HSCodeTaxRate、QuotationTemplate、QuotationItem、QuotationRequest、QuotationCommunication、DomesticCostTemplate。
  - 初始化种子：常用服务商与联系人、HS 编码退税率、国内费用模板、示例港口与运输方式。
- 阶段2（3天）：询价中心（单人版）
  - 费用项面板、供应商推荐卡片、一键动作（复制模板、mailto、WhatsApp、微信指引）、报价录入/采纳、附件上传、进度条与提醒。
- 阶段3（2天）：计算与价格
  - 汇总费用 → 目标利润率反推 → 产品分摊；多条款对比；实时利润变化。
- 阶段4（2天）：PDF 报价单与发送
  - 中英文模板；发送邮件；发送记录。
- 阶段5（可选 2天）：优化与报表
  - 历史复用、审批阈值（如需要）、智能推荐优化、导出分析。

---

八、风险与控制
- 供应商响应慢：SLA 提醒，多供应商并行询价。
- 口径不一致：询价模板标准化，字段结构化录入。
- 人工录入易错：必填校验、模板与历史复用、附件存档。
- 条款差异遗漏：工作流基于条款自动裁剪费用项与阶段。

---

备注：本文件为审阅版。你确认后，我将按照本文执行并开始代码实现。