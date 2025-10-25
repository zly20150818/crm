// API route to get all documents
export async function GET(request: Request) {
  // In a real application, we would fetch from the database
  // For now, we return mock data
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type');
  const order = searchParams.get('order');
  const customer = searchParams.get('customer');
  
  // Mock documents data
  const mockDocuments = [
    {
      id: "doc_001",
      fileName: "PI-FOB2024120001.pdf",
      originalName: "Proforma Invoice.pdf",
      fileSize: 1250000, // bytes
      mimeType: "application/pdf",
      documentType: "PROFORMA_INVOICE",
      description: "形式发票，订单FOB2024120001",
      orderId: "ord_001",
      orderNumber: "FOB2024120001",
      customerId: "cust_001",
      customerName: "ABC Trading Co.",
      uploadedBy: "张经理",
      uploadedAt: "2024-12-02",
      tags: ["发票", "FOB"],
      version: 1,
      isCurrent: true,
    },
    {
      id: "doc_002",
      fileName: "CI-FOB2024120001.pdf",
      originalName: "Commercial Invoice.pdf",
      fileSize: 2100000, // bytes
      mimeType: "application/pdf",
      documentType: "COMMERCIAL_INVOICE",
      description: "商业发票，订单FOB2024120001",
      orderId: "ord_001",
      orderNumber: "FOB2024120001",
      customerId: "cust_001",
      customerName: "ABC Trading Co.",
      uploadedBy: "李专员",
      uploadedAt: "2024-12-05",
      tags: ["发票", "正式"],
      version: 1,
      isCurrent: true,
    },
    {
      id: "doc_003",
      fileName: "PL-FOB2024120001.pdf",
      originalName: "Packing List.pdf",
      fileSize: 1800000, // bytes
      mimeType: "application/pdf",
      documentType: "PACKING_LIST",
      description: "装箱单，订单FOB2024120001",
      orderId: "ord_001",
      orderNumber: "FOB2024120001",
      customerId: "cust_001",
      customerName: "ABC Trading Co.",
      uploadedBy: "吴单证",
      uploadedAt: "2024-12-05",
      tags: ["装箱", "物流"],
      version: 1,
      isCurrent: true,
    },
    {
      id: "doc_004",
      fileName: "BL-FOB2024120001.pdf",
      originalName: "Bill of Lading.pdf",
      fileSize: 1500000, // bytes
      mimeType: "application/pdf",
      documentType: "BILL_OF_LADING",
      description: "提单，订单FOB2024120001",
      orderId: "ord_001",
      orderNumber: "FOB2024120001",
      customerId: "cust_001",
      customerName: "ABC Trading Co.",
      uploadedBy: "周物流",
      uploadedAt: "2024-12-10",
      tags: ["提单", "运输"],
      version: 1,
      isCurrent: true,
    },
    {
      id: "doc_005",
      fileName: "CO-FOB2024120001.pdf",
      originalName: "Certificate of Origin.pdf",
      fileSize: 1200000, // bytes
      mimeType: "application/pdf",
      documentType: "CERTIFICATE_OF_ORIGIN",
      description: "原产地证书，订单FOB2024120001",
      orderId: "ord_001",
      orderNumber: "FOB2024120001",
      customerId: "cust_001",
      customerName: "ABC Trading Co.",
      uploadedBy: "钱报关",
      uploadedAt: "2024-12-08",
      tags: ["证书", "原产地"],
      version: 1,
      isCurrent: true,
    },
    {
      id: "doc_006",
      fileName: "QP2024120001-Insurance.pdf",
      originalName: "Insurance Certificate.pdf",
      fileSize: 1300000, // bytes
      mimeType: "application/pdf",
      documentType: "INSURANCE_CERTIFICATE",
      description: "保险证书，报价QP2024120001",
      orderId: "ord_002",
      orderNumber: "CIF2024120002",
      customerId: "cust_002",
      customerName: "XYZ Importers Ltd.",
      uploadedBy: "李专员",
      uploadedAt: "2024-12-06",
      tags: ["保险", "CIF"],
      version: 1,
      isCurrent: true,
    },
  ];

  // Apply filters
  let filteredDocuments = mockDocuments;
  
  if (type && type !== 'ALL') {
    filteredDocuments = filteredDocuments.filter(doc => doc.documentType === type);
  }
  
  if (order && order !== 'ALL') {
    filteredDocuments = filteredDocuments.filter(doc => doc.orderId === order);
  }
  
  if (customer && customer !== 'ALL') {
    filteredDocuments = filteredDocuments.filter(doc => doc.customerId === customer);
  }

  return Response.json({
    documents: filteredDocuments,
    total: filteredDocuments.length,
  });
}

// API route to upload a new document
export async function POST(request: Request) {
  try {
    // In a real application, we would handle file upload here
    // For now, we'll simulate the process with form data
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const documentType = formData.get('documentType') as string;
    const description = formData.get('description') as string;
    const orderId = formData.get('orderId') as string;
    const tags = formData.get('tags') as string;

    if (!file) {
      return Response.json({ error: 'No file provided' }, { status: 400 });
    }

    // In a real application, we would:
    // 1. Validate the file
    // 2. Save the file to storage (local or cloud)
    // 3. Create a document record in the database
    
    // For simulation, we'll return a document object
    const newDocument = {
      id: `doc_${Date.now()}`,
      fileName: `${documentType.substring(0, 2).toUpperCase()}-${orderId.substring(0, 3)}-${Date.now()}.${file.name.split('.').pop()}`,
      originalName: file.name,
      fileSize: file.size,
      mimeType: file.type,
      documentType,
      description,
      orderId,
      orderNumber: orderId, // In a real app, we'd fetch this from the DB
      customerId: "cust_simulated", // In a real app, we'd get this from the order
      customerName: "Simulated Customer", // In a real app, we'd get this from the order
      uploadedBy: "Current User", // In a real app, we'd get this from the session
      uploadedAt: new Date().toISOString(),
      tags: tags ? tags.split(',') : [],
      version: 1,
      isCurrent: true,
    };

    // Return the new document
    return Response.json(newDocument);
  } catch (error) {
    console.error('Document upload error:', error);
    return Response.json({ error: 'Failed to upload document' }, { status: 500 });
  }
}