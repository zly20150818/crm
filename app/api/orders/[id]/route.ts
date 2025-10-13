import { NextRequest } from 'next/server';

// Mock order data
const mockOrder = {
  id: "ord_001",
  orderNumber: "FOB2024120001",
  customerName: "ABC Trading Co.",
  customer: {
    id: "cust_001",
    name: "ABC Trading Co.",
    company: "ABC Trading Company Ltd.",
    phone: "+1 234 567 890",
    email: "contact@abctrading.com",
    country: "美国",
    address: "123 Main Street, New York, NY 10001",
    creditLevel: "A",
  },
  orderDate: "2024-12-01",
  deliveryDate: "2025-01-15",
  tradeTerms: "FOB",
  status: "IN_PROGRESS",
  currency: "USD",
  totalAmount: 45600.00,
  totalWeight: 2500,
  totalVolume: 15.5,
  incotermsPlace: "上海港",
  originCountry: "中国",
  destinationCountry: "美国",
  paymentTerms: "30% TT in advance, 70% against B/L copy",
  notes: "客户要求特殊包装，需要防潮处理",
  items: [
    {
      id: "item_001",
      productId: "prod_001",
      productName: "高品质LED灯具",
      sku: "LED-LT-20W",
      quantity: 500,
      unitPrice: 80.00,
      totalAmount: 40000.00,
      notes: "白色款，带遥控器"
    },
    {
      id: "item_002",
      productId: "prod_002",
      productName: "LED驱动电源",
      sku: "LED-PS-20W",
      quantity: 500,
      unitPrice: 10.00,
      totalAmount: 5000.00,
      notes: "与灯具配套"
    },
    {
      id: "item_003",
      productId: "prod_003",
      productName: "安装支架",
      sku: "LED-MNT-001",
      quantity: 500,
      unitPrice: 1.20,
      totalAmount: 600.00,
      notes: "不锈钢材质"
    }
  ],
  payments: [
    {
      id: "pay_001",
      amount: 13680.00,
      currency: "USD",
      paymentDate: "2024-12-02",
      paymentMethod: "T_T",
      transactionRef: "TT-2024-120001",
      notes: "预付款30%"
    }
  ],
  workflow: {
    currentStep: "PRODUCTION_START",
    status: "IN_PROGRESS",
    startedAt: "2024-12-05",
    steps: [
      {
        id: "step-inquiry",
        name: "客户询盘",
        status: "COMPLETED",
        completedAt: "2024-12-01",
        responsibleUser: "张经理"
      },
      {
        id: "step-quotation",
        name: "产品报价",
        status: "COMPLETED",
        completedAt: "2024-12-02",
        responsibleUser: "李专员"
      },
      {
        id: "step-contract",
        name: "合同签署",
        status: "COMPLETED",
        completedAt: "2024-12-03",
        responsibleUser: "王法务"
      },
      {
        id: "step-production",
        name: "生产安排",
        status: "IN_PROGRESS",
        startedAt: "2024-12-05",
        responsibleUser: "赵生产"
      },
      {
        id: "step-inspection",
        name: "质检包装",
        status: "PENDING",
        responsibleUser: "孙质检"
      },
      {
        id: "step-export-clearance",
        name: "报关出口",
        status: "PENDING",
        responsibleUser: "钱报关"
      },
      {
        id: "step-shipping",
        name: "装船离港",
        status: "PENDING",
        responsibleUser: "周物流"
      },
      {
        id: "step-document-send",
        name: "单证寄送",
        status: "PENDING",
        responsibleUser: "吴单证"
      },
      {
        id: "step-payment",
        name: "收款确认",
        status: "PENDING",
        responsibleUser: "郑财务"
      }
    ]
  },
  documents: [
    {
      id: "doc_001",
      fileName: "PI-FOB2024120001.pdf",
      type: "PROFORMA_INVOICE",
      uploadedAt: "2024-12-02",
      uploadedBy: "李专员"
    },
    {
      id: "doc_002",
      fileName: "CI-FOB2024120001.pdf",
      type: "COMMERCIAL_INVOICE",
      uploadedAt: "2024-12-05",
      uploadedBy: "吴单证"
    },
    {
      id: "doc_003",
      fileName: "PL-FOB2024120001.pdf",
      type: "PACKING_LIST",
      uploadedAt: "2024-12-05",
      uploadedBy: "吴单证"
    }
  ]
};

// API route to get a specific order by ID
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  // In a real application, we would fetch from the database
  // For now, we return mock data
  if (id === "ord_001") {
    return Response.json(mockOrder);
  }
  
  // If order is not found, return 404
  return Response.json({ error: 'Order not found' }, { status: 404 });
}

// API route to update an existing order
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const orderData = await request.json();
    
    // In a real application, we would update the database
    // For now, we return the updated order data
    const updatedOrder = {
      ...mockOrder,
      ...orderData,
      id: id,
    };
    
    return Response.json(updatedOrder);
  } catch (error) {
    return Response.json({ error: 'Failed to update order' }, { status: 500 });
  }
}

// API route to delete an order
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    
    // In a real application, we would delete from the database
    // For now, we simulate the deletion
    console.log(`Deleting order with ID: ${id}`);
    
    return Response.json({ message: 'Order deleted successfully' });
  } catch (error) {
    return Response.json({ error: 'Failed to delete order' }, { status: 500 });
  }
}