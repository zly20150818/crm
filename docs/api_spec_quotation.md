# 报价系统 API 规格（审阅版）

- ServiceProvider & Contact：CRUD、按类型筛选
- QuotationTemplate：CRUD、转订单、PDF、邮件
- QuotationRequest：创建/批量、发送（生成邮件模板或 mailto）、录入/采纳、沟通日志
- 计算：/api/quotations/calculate（汇总已采纳费用 → 成本 → 售价 → 分摊）

详细路由与请求/响应样例参见工作流与计划文档第六节。
