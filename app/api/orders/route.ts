// API route to get all orders
export async function GET(request: Request) {
  // In a real application, we would fetch from the database
  // For now, we return mock data
  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status');
  const tradeTerms = searchParams.get('tradeTerms');
  
  // Mock orders data
  const mockOrders = [
    {
      id: "ord_001",
      orderNumber: "FOB2024120001",
      customerName: "ABC Trading Co.",
      orderDate: "2024-12-01",
      deliveryDate: "2025-01-15",
      tradeTerms: "FOB",
      status: "IN_PROGRESS",
      currency: "USD",
      totalAmount: 45600.00,
      totalWeight: 2500,
      totalVolume: 15.5,
    },
    {
      id: "ord_002",
      orderNumber: "CIF2024120002",
      customerName: "XYZ Importers Ltd.",
      orderDate: "2024-12-05",
      deliveryDate: "2025-02-20",
      tradeTerms: "CIF",
      status: "AWAITING_EXPORT",
      currency: "USD",
      totalAmount: 78900.00,
      totalWeight: 4200,
      totalVolume: 28.0,
    },
    {
      id: "ord_003",
      orderNumber: "EXW2024120003",
      customerName: "Global Distributors",
      orderDate: "2024-12-10",
      deliveryDate: "2025-01-30",
      tradeTerms: "EXW",
      status: "PENDING",
      currency: "EUR",
      totalAmount: 34500.00,
      totalWeight: 1800,
      totalVolume: 12.0,
    },
    {
      id: "ord_004",
      orderNumber: "DDP2024120004",
      customerName: "Pacific Trading Corp.",
      orderDate: "2024-12-12",
      deliveryDate: "2025-03-05",
      tradeTerms: "DDP",
      status: "COMPLETED",
      currency: "USD",
      totalAmount: 125000.00,
      totalWeight: 7500,
      totalVolume: 45.0,
    },
    {
      id: "ord_005",
      orderNumber: "FOB2024120005",
      customerName: "European Buyers Assoc.",
      orderDate: "2024-12-15",
      deliveryDate: "2025-02-10",
      tradeTerms: "FOB",
      status: "DELIVERED",
      currency: "USD",
      totalAmount: 67800.00,
      totalWeight: 3200,
      totalVolume: 20.5,
    },
  ];

  // Apply filters
  let filteredOrders = mockOrders;
  
  if (status && status !== 'ALL') {
    filteredOrders = filteredOrders.filter(order => order.status === status);
  }
  
  if (tradeTerms && tradeTerms !== 'ALL') {
    filteredOrders = filteredOrders.filter(order => order.tradeTerms === tradeTerms);
  }

  return Response.json({
    orders: filteredOrders,
    total: filteredOrders.length,
  });
}

// API route to create a new order
export async function POST(request: Request) {
  try {
    const orderData = await request.json();
    
    // In a real application, we would save to the database
    // For now, we return the order data with a new ID
    const newOrder = {
      id: `ord_${Date.now()}`,
      ...orderData,
      orderNumber: `${orderData.tradeTerms}${new Date().getFullYear()}${String(Date.now()).slice(-6)}`,
      orderDate: new Date().toISOString().split('T')[0],
      status: "PENDING",
    };

    // Return the new order
    return Response.json(newOrder);
  } catch (error) {
    return Response.json({ error: 'Failed to create order' }, { status: 500 });
  }
}