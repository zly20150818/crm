import { NextRequest } from 'next/server';
import { TradeTerms, QuotationStatus, CostType } from '@/types/trade';

// Mock quotation data
const mockQuotation = {
  id: "quo_001",
  quotationNumber: "QP2024120001",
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
  quotationDate: "2024-12-01",
  expiryDate: "2024-12-31",
  tradeTerms: "FOB" as TradeTerms,
  status: "ACCEPTED" as QuotationStatus,
  currency: "USD",
  totalAmount: 45600.00,
  originCountry: "中国",
  destinationCountry: "美国",
  incotermsPlace: "上海港",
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
  costBreakdowns: [
    {
      id: "cost_001",
      costType: "PRODUCT_COST" as CostType,
      description: "产品成本",
      amount: 35000.00,
      currency: "USD",
      percentage: 76.7
    },
    {
      id: "cost_002",
      costType: "DOMESTIC_FREIGHT" as CostType,
      description: "国内运费",
      amount: 2500.00,
      currency: "USD",
      percentage: 5.5
    },
    {
      id: "cost_003",
      costType: "EXPORT_DUTY" as CostType,
      description: "出口关税",
      amount: 1200.00,
      currency: "USD",
      percentage: 2.6
    },
    {
      id: "cost_004",
      costType: "INSURANCE" as CostType,
      description: "保险费",
      amount: 800.00,
      currency: "USD",
      percentage: 1.8
    },
    {
      id: "cost_005",
      costType: "HANDLING_FEE" as CostType,
      description: "手续费",
      amount: 1500.00,
      currency: "USD",
      percentage: 3.3
    },
    {
      id: "cost_006",
      costType: "OTHER" as CostType,
      description: "其他费用",
      amount: 4600.00,
      currency: "USD",
      percentage: 10.1
    }
  ],
  associatedOrder: {
    id: "ord_001",
    orderNumber: "FOB2024120001"
  }
};

// API route to get a specific quotation by ID
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  // In a real application, we would fetch from the database
  // For now, we return mock data
  if (id === "quo_001") {
    return Response.json(mockQuotation);
  }
  
  // If quotation is not found, return 404
  return Response.json({ error: 'Quotation not found' }, { status: 404 });
}

// API route to update an existing quotation
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const quotationData = await request.json();
    
    // In a real application, we would update the database
    // For now, we return the updated quotation data
    const updatedQuotation = {
      ...mockQuotation,
      ...quotationData,
      id: id,
    };
    
    return Response.json(updatedQuotation);
  } catch (error) {
    return Response.json({ error: 'Failed to update quotation' }, { status: 500 });
  }
}

// API route to delete a quotation
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    
    // In a real application, we would delete from the database
    // For now, we simulate the deletion
    console.log(`Deleting quotation with ID: ${id}`);
    
    return Response.json({ message: 'Quotation deleted successfully' });
  } catch (error) {
    return Response.json({ error: 'Failed to delete quotation' }, { status: 500 });
  }
}