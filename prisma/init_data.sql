-- init_data.sql
-- PostgreSQL seed data for FinCRM based on prisma/schema.prisma
-- Safe to run on a fresh database. For non-empty databases, it truncates tables with CASCADE.

BEGIN;

-- 1) Truncate in dependency-safe order
-- Note: Document references many entities, so truncate it early with CASCADE
TRUNCATE TABLE 
  "Document",
  "AIMessage",
  "AIConversation",
  "Task",
  "WorkflowExecution",
  "WorkflowInstance",
  "WorkflowTemplateStep",
  "WorkflowTemplate",
  "OrderPayment",
  "OrderItem",
  "Order",
  "QuotationCostBreakdown",
  "QuotationItem",
  "Quotation",
  "CustomerContact",
  "Product",
  "ProductCategory",
  "Customer",
  "User"
RESTART IDENTITY CASCADE;

-- 2) Seed core users
INSERT INTO "User" (id, email, "firstName", "lastName", company, role, "isActive") VALUES
  ('user_admin', 'admin@example.com', 'Admin', 'User', 'FinCRM', 'Admin', TRUE),
  ('user_alice', 'alice@example.com', 'Alice', 'Chen', 'Acme Import', 'User', TRUE);

-- 3) Seed customers
INSERT INTO "Customer" (id, name, phone, email, country, address, "creditLevel", "taxId", currency, language, notes, "userId", company_cn, company_en)
VALUES
  ('cust_demo', 'Demo Trading Ltd.', '+86 10 5555 0101', 'buyer@example.com', 'CN', 'Beijing, China', 'A', 'CN123456789', 'USD', 'en', 'Demo customer', 'user_alice', '演示贸易有限公司', 'Demo Trading Ltd.');

-- 4) Seed customer contacts
INSERT INTO "CustomerContact" (id, "customerId", "firstName", "lastName", email, phone, position, "isPrimary") VALUES
  ('cc_primary', 'cust_demo', 'Li', 'Ming', 'li.ming@example.com', '+86 10 8888 0000', 'Purchasing Manager', TRUE);

-- 5) Seed product categories (from data/categories.json)
INSERT INTO "ProductCategory" (id, name_cn, name_en, description, "parentId") VALUES
  ('cat_all', '全部', 'All', NULL, NULL),
  ('cat_auto', '汽车配件', 'Automotive', NULL, 'cat_all'),
  ('cat_light', '照明设备', 'Lighting', NULL, 'cat_all'),
  ('cat_elec', '电子产品', 'Electronics', NULL, 'cat_all'),
  ('cat_mach', '机械设备', 'Machinery', NULL, 'cat_all');

-- 6) Seed products
INSERT INTO "Product" (
  id, sku, "categoryId", "unitPrice", weight, volume, dimensions, "packagingInfo", certifications, "isActive", notes,
  "description_cn", "description_en", name_cn, name_en, unit
) VALUES
  (
    'prod_led_bulb', 'LED-BULB-9W', 'cat_light', 1.25, 0.15, 0.0003, '60x60x110mm', 'Color box, 100pcs/carton', ARRAY['CE','RoHS'], TRUE, 'Popular LED bulb',
    '9瓦LED灯泡', '9W LED Bulb', 'LED灯泡 9W', 'LED Bulb 9W', 'PCS'
  ),
  (
    'prod_cable', 'USB-CABLE-1M', 'cat_elec', 0.45, 0.05, 0.0001, '1m length', 'Polybag, 500pcs/carton', ARRAY['CE'], TRUE, 'USB-A to Micro USB',
    '1米USB数据线', '1m USB Data Cable', 'USB数据线', 'USB Data Cable', 'PCS'
  ),
  (
    'prod_brake_pad', 'BRK-PAD-TOY-001', 'cat_auto', 9.99, 1.2, 0.001, 'Standard set', 'Boxed set', ARRAY['TS16949'], TRUE, 'For Toyota models',
    '刹车片套装', 'Brake Pad Set', '刹车片', 'Brake Pad', 'SET'
  );

-- 7) Seed a quotation
INSERT INTO "Quotation" (
  id, "quotationNumber", "customerId", "expiryDate", status, "tradeTerms", currency, "totalAmount", notes, "userId"
) VALUES
  ('quo_demo_001', 'Q-2025-0001', 'cust_demo', NOW() + INTERVAL '30 days', 'DRAFT', 'FOB', 'USD', 0.0, 'Initial RFQ', 'user_alice');

-- 7.1) Quotation items
INSERT INTO "QuotationItem" (id, "quotationId", "productId", quantity, "unitPrice", "totalAmount", notes) VALUES
  ('qitem_1', 'quo_demo_001', 'prod_led_bulb', 1000, 1.10, 1100.00, 'Bulk price'),
  ('qitem_2', 'quo_demo_001', 'prod_cable', 2000, 0.40, 800.00, 'OEM label');

-- 7.2) Quotation cost breakdown
INSERT INTO "QuotationCostBreakdown" (id, "quotationId", "costType", description, amount, currency, percentage, notes) VALUES
  ('qcost_1', 'quo_demo_001', 'DOMESTIC_FREIGHT', 'Domestic trucking to port', 120.00, 'USD', NULL, NULL),
  ('qcost_2', 'quo_demo_001', 'EXPORT_DUTY', 'Export tariff estimation', 0.00, 'USD', NULL, NULL),
  ('qcost_3', 'quo_demo_001', 'INTERNATIONAL_FREIGHT', 'Sea freight estimate', 350.00, 'USD', NULL, 'LCL');

-- Update quotation total amount based on items + cost breakdown
UPDATE "Quotation" q SET "totalAmount" = COALESCE(items.sum, 0) + COALESCE(costs.sum, 0)
FROM (
  SELECT "quotationId", SUM("totalAmount") AS sum FROM "QuotationItem" GROUP BY "quotationId"
) items
LEFT JOIN (
  SELECT "quotationId", SUM(amount) AS sum FROM "QuotationCostBreakdown" GROUP BY "quotationId"
) costs ON costs."quotationId" = items."quotationId"
WHERE q.id = items."quotationId" AND q.id = 'quo_demo_001';

-- 8) Seed an order converted from quotation
INSERT INTO "Order" (
  id, "orderNumber", "customerId", "orderDate", "deliveryDate", "tradeTerms", status, currency, "totalAmount",
  "totalWeight", "totalVolume", "incotermsPlace", "originCountry", "destinationCountry", "paymentTerms", notes,
  "quotationId", "userId"
) VALUES (
  'ord_demo_001', 'SO-2025-0001', 'cust_demo', NOW(), NOW() + INTERVAL '45 days', 'FOB', 'CONFIRMED', 'USD', 0.0,
  0.0, 0.0, 'Ningbo', 'CN', 'US', '30% deposit, 70% before shipment', 'Converted from quotation',
  'quo_demo_001', 'user_alice'
);

-- 8.1) Order items
INSERT INTO "OrderItem" (id, "orderId", "productId", quantity, "unitPrice", "totalAmount", notes) VALUES
  ('oitem_1', 'ord_demo_001', 'prod_led_bulb', 1000, 1.10, 1100.00, NULL),
  ('oitem_2', 'ord_demo_001', 'prod_cable', 2000, 0.40, 800.00, NULL);

-- Update order totals based on items
UPDATE "Order" o SET 
  "totalAmount" = COALESCE(items.sum_amount, 0),
  "totalWeight" = COALESCE(items.sum_weight, 0),
  "totalVolume" = COALESCE(items.sum_volume, 0)
FROM (
  SELECT oi."orderId",
         SUM(oi."totalAmount") AS sum_amount,
         SUM(oi.quantity * p.weight) AS sum_weight,
         SUM(oi.quantity * COALESCE(p.volume, 0)) AS sum_volume
  FROM "OrderItem" oi
  JOIN "Product" p ON p.id = oi."productId"
  GROUP BY oi."orderId"
) items
WHERE o.id = items."orderId" AND o.id = 'ord_demo_001';

-- 8.2) Payments
INSERT INTO "OrderPayment" (id, "orderId", amount, currency, "paymentDate", "paymentMethod", "transactionRef", notes)
VALUES
  ('pay_deposit', 'ord_demo_001', 570.00, 'USD', NOW(), 'T_T', 'TXN-DEP-0001', '30% deposit received');

-- 9) Workflow: template, steps, instance, first execution
INSERT INTO "WorkflowTemplate" (id, name, description, "tradeTerms", "isActive") VALUES 
  ('wft_export_basic', 'Export Basic Flow', 'Standard export workflow', 'FOB', TRUE);

INSERT INTO "WorkflowTemplateStep" (id, "templateId", name, description, "stepNumber", type, "estimatedDuration", "requiredDocuments", dependencies, "autoTransition") VALUES
  ('wfs_1', 'wft_export_basic', 'Contract Signature', NULL, 1, 'APPROVAL', 2, ARRAY['CONTRACT'], ARRAY[]::text[], TRUE),
  ('wfs_2', 'wft_export_basic', 'Production', NULL, 2, 'MANUAL', 14, ARRAY[]::text[], ARRAY['wfs_1'], FALSE),
  ('wfs_3', 'wft_export_basic', 'Inspection & Packing', NULL, 3, 'MANUAL', 3, ARRAY['INSPECTION_CERTIFICATE','PACKING_LIST'], ARRAY['wfs_2'], FALSE),
  ('wfs_4', 'wft_export_basic', 'Customs & Shipping', NULL, 4, 'SYSTEM', 2, ARRAY['BILL_OF_LADING','COMMERCIAL_INVOICE','CERTIFICATE_OF_ORIGIN'], ARRAY['wfs_3'], TRUE);

INSERT INTO "WorkflowInstance" (id, "orderId", "templateId", "currentStep", status, "startedAt") VALUES
  ('wfi_ord_demo_001', 'ord_demo_001', 'wft_export_basic', 'wfs_1', 'IN_PROGRESS', NOW());

INSERT INTO "WorkflowExecution" (id, "instanceId", "stepId", "stepName", status, "startedAt", "executedBy", notes) VALUES
  ('wfx_1', 'wfi_ord_demo_001', 'wfs_1', 'Contract Signature', 'COMPLETED', NOW() - INTERVAL '1 day', 'user_admin', 'Signed by both parties');

-- 10) Optional: seed a couple of AI records linked to the order/task
INSERT INTO "AIConversation" (id, "userId", title, purpose, metadata) VALUES
  ('aic_1', 'user_alice', 'Order follow-up', 'Check status and docs', NULL);

INSERT INTO "AIMessage" (id, "conversationId", role, content, metadata, "orderId") VALUES
  ('aim_1', 'aic_1', 'USER', 'What is the shipping ETA for SO-2025-0001?', NULL, 'ord_demo_001'),
  ('aim_2', 'aic_1', 'ASSISTANT', 'Production is ongoing. Estimated shipment in 2 weeks.', NULL, 'ord_demo_001');

COMMIT;
