# 外贸出口报价系统枚举类型定义

## 1. TradeTerms（贸易条款）

```prisma
enum TradeTerms {
  EXW     // 工厂交货
  FOB     // 船上交货
  CFR     // 成本加运费
  CIF     // 成本、保险费加运费
  DDP     // 完税后交货
}
```

## 2. QuotationStatus（报价状态）

```prisma
enum QuotationStatus {
  INIT              // 初始化
  INQUIRY_ONGOING    // 询价进行中
  COST_READY        // 成本准备就绪
  PRICED            // 已定价
  QUOTED            // 已报价
  CONVERTED         // 已转订单
}
```

## 3. QuotationItemType（报价项类型）

```prisma
enum QuotationItemType {
  // 国内段费用
  INLAND_FREIGHT      // 国内运费
  CUSTOMS_CLEARANCE   // 报关费
  PORT_CHARGES        // 港杂费
  DOCUMENTATION       // 单证费
  INSPECTION          // 商检费
  BANK_FEES           // 银行费用
  PACKAGING           // 包装费
  WAREHOUSING         // 仓储费
  
  // 国际段费用
  INTERNATIONAL_FREIGHT  // 国际运费
  INSURANCE              // 保险费
  
  // 目的港段费用（DDP）
  DESTINATION_CHARGES    // 目的港费用
  IMPORT_DUTY            // 进口关税
}
```

## 4. RequestStatus（请求状态）

```prisma
enum RequestStatus {
  PENDING      // 待处理
  SENT         // 已发送
  QUOTED       // 已报价
  ACCEPTED     // 已接受
  REJECTED     // 已拒绝
  EXPIRED      // 已过期
}
```

## 5. ServiceProviderType（服务商类型）

```prisma
enum ServiceProviderType {
  LOGISTICS_DOMESTIC     // 国内物流
  FREIGHT_FORWARDER      // 国际货代
  CUSTOMS_BROKER         // 报关行
  PORT_OPERATOR          // 港口操作
  INSPECTION_AGENCY      // 商检机构
  CERTIFICATE_AGENCY     // 单证代理
  BANK                   // 银行
  INSURANCE_COMPANY      // 保险公司
  PACKAGING_SUPPLIER     // 包装供应商
}
```

## 6. CustomerType（客户类型）

```prisma
enum CustomerType {
  BUYER        // 买家
  SUPPLIER     // 供应商
  PARTNER      // 合作伙伴
}
```

## 7. Currency（货币）

```prisma
enum Currency {
  USD     // 美元
  EUR     // 欧元
  CNY     // 人民币
  JPY     // 日元
  GBP     // 英镑
  AUD     // 澳元
  CAD     // 加拿大元
  CHF     // 瑞士法郎
  HKD     // 港币
  SGD     // 新加坡元
}
```

## 8. UnitOfMeasure（计量单位）

```prisma
enum UnitOfMeasure {
  PIECE       // 件
  SET         // 套
  BOX         // 箱
  CARTON      // 纸箱
  KG          // 公斤
  LB          // 磅
  METER       // 米
  SQM         // 平方米
  CUBIC_METER // 立方米
}
```

## 9. ShippingMethod（运输方式）

```prisma
enum ShippingMethod {
  SEA_LCL      // 海运拼箱
  SEA_FCL_20   // 海运整柜20尺
  SEA_FCL_40   // 海运整柜40尺
  AIR_CARGO    // 空运
  RAIL         // 铁路运输
  TRUCK        // 卡车运输
  EXPRESS      // 快递
}
```

## 10. DocumentType（文档类型）

```prisma
enum DocumentType {
  COMMERCIAL_INVOICE    // 商业发票
  PACKING_LIST          // 装箱单
  BILL_OF_LADING        // 提单
  CERTIFICATE_OF_ORIGIN // 原产地证明
  INSURANCE_POLICY      // 保险单
  EXPORT_LICENSE        // 出口许可证
  IMPORT_LICENSE        // 进口许可证
  FUMIGATION_CERTIFICATE // 熏蒸证明
}
```

## 11. PaymentTerm（付款条件）

```prisma
enum PaymentTerm {
  TT_ADVANCE       // 预付电汇
  TT_AGAINST_COPY  // 见副本电汇
  TT_BALANCE       // 余款电汇
  LC_AT_SIGHT      // 即期信用证
  LC_DEFERRED      // 远期信用证
  DP               // 付款交单
  DA               // 承兑交单
  OA               // 赊账
}
```

## 12. UserRole（用户角色）

```prisma
enum UserRole {
  ADMIN      // 管理员
  SALES      // 销售
  OPERATIONS // 运营
  FINANCE    // 财务
  CUSTOMER   // 客户
}
```

## 13. Priority（优先级）

```prisma
enum Priority {
  LOW      // 低
  MEDIUM   // 中
  HIGH     // 高
  URGENT   // 紧急
}
```

## 14. CommunicationChannel（沟通渠道）

```prisma
enum CommunicationChannel {
  EMAIL      // 邮件
  PHONE      // 电话
  WECHAT     // 微信
  WHATSAPP   // WhatsApp
  SKYPE      // Skype
  IN_PERSON  // 面谈
}
```

## 15. ApprovalStatus（审批状态）

```prisma
enum ApprovalStatus {
  PENDING     // 待审批
  APPROVED    // 已批准
  REJECTED    // 已拒绝
  REVISED     // 已修订
}