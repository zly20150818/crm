// API route to get all quotations
export async function GET(request: Request) {
  // In a real application, we would fetch from the database
  // For now, we return mock data
  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status');
  const tradeTerms = searchParams.get('tradeTerms');
  
  // Mock quotations data
  const mockQuotations = [
    {
      id: "quo_001",
      quotationNumber: "QP2024120001",
      customerName: "ABC Trading Co.",
      quotationDate: "2024-12-01",
      expiryDate: "2024-12-31",
      status: "ACCEPTED",
      tradeTerms: "FOB",
      currency: "USD",
      totalAmount: 45600.00,
      itemsCount: 3,
    },
    {
      id: "quo_002",
      quotationNumber: "QP2024120002",
      customerName: "XYZ Importers Ltd.",
      quotationDate: "2024-12-05",
      expiryDate: "2024-12-25",
      status: "SENT",
      tradeTerms: "CIF",
      currency: "USD",
      totalAmount: 78900.00,
      itemsCount: 5,
    },
    {
      id: "quo_003",
      quotationNumber: "QP2024120003",
      customerName: "Global Distributors",
      quotationDate: "2024-12-10",
      expiryDate: "2025-01-09",
      status: "DRAFT",
      tradeTerms: "EXW",
      currency: "EUR",
      totalAmount: 34500.00,
      itemsCount: 2,
    },
    {
      id: "quo_004",
      quotationNumber: "QP2024120004",
      customerName: "Pacific Trading Corp.",
      quotationDate: "2024-12-12",
      expiryDate: "2024-12-20",
      status: "EXPIRED",
      tradeTerms: "DDP",
      currency: "USD",
      totalAmount: 125000.00,
      itemsCount: 7,
    },
    {
      id: "quo_005",
      quotationNumber: "QP2024120005",
      customerName: "European Buyers Assoc.",
      quotationDate: "2024-12-15",
      expiryDate: "2025-01-14",
      status: "CONVERTED",
      tradeTerms: "FOB",
      currency: "USD",
      totalAmount: 67800.00,
      itemsCount: 4,
    },
  ];

  // Apply filters
  let filteredQuotations = mockQuotations;
  
  if (status && status !== 'ALL') {
    filteredQuotations = filteredQuotations.filter(quotation => quotation.status === status);
  }
  
  if (tradeTerms && tradeTerms !== 'ALL') {
    filteredQuotations = filteredQuotations.filter(quotation => quotation.tradeTerms === tradeTerms);
  }

  return Response.json({
    quotations: filteredQuotations,
    total: filteredQuotations.length,
  });
}

// API route to create a new quotation
export async function POST(request: Request) {
  try {
    const quotationData = await request.json();
    
    // In a real application, we would save to the database
    // For now, we return the quotation data with a new ID
    const newQuotation = {
      id: `quo_${Date.now()}`,
      ...quotationData,
      quotationNumber: `QP${new Date().getFullYear()}${String(Date.now()).slice(-6)}`,
      quotationDate: new Date().toISOString().split('T')[0],
      status: "DRAFT",
    };

    // Return the new quotation
    return Response.json(newQuotation);
  } catch (error) {
    return Response.json({ error: 'Failed to create quotation' }, { status: 500 });
  }
}