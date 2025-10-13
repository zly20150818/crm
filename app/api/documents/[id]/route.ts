import { NextRequest } from 'next/server';
import { DocumentType } from '@/types/trade';

// Mock document data
const mockDocument = {
  id: "doc_001",
  fileName: "PI-FOB2024120001.pdf",
  originalName: "Proforma Invoice.pdf",
  fileSize: 1250000, // bytes
  mimeType: "application/pdf",
  documentType: "PROFORMA_INVOICE" as DocumentType,
  description: "形式发票，订单FOB2024120001",
  orderId: "ord_001",
  orderNumber: "FOB2024120001",
  order: {
    id: "ord_001",
    orderNumber: "FOB2024120001",
    customerName: "ABC Trading Co.",
    orderDate: "2024-12-01",
    deliveryDate: "2025-01-15",
    tradeTerms: "FOB",
    status: "IN_PROGRESS",
    currency: "USD",
    totalAmount: 45600.00,
  },
  customerId: "cust_001",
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
  uploadedBy: "张经理",
  uploadedByUser: {
    id: "user_001",
    firstName: "张",
    lastName: "经理",
    email: "zhang.manager@company.com"
  },
  uploadedAt: "2024-12-02T10:30:00Z",
  tags: ["发票", "FOB", "2024"],
  version: 1,
  isCurrent: true,
  versions: [
    { id: "v1", version: 1, uploadedAt: "2024-12-02T10:30:00Z", uploadedBy: "张经理" },
  ],
  relatedDocuments: [
    { id: "doc_002", fileName: "CI-FOB2024120001.pdf", type: "COMMERCIAL_INVOICE", uploadedAt: "2024-12-05" },
    { id: "doc_003", fileName: "PL-FOB2024120001.pdf", type: "PACKING_LIST", uploadedAt: "2024-12-05" },
  ]
};

// API route to get a specific document by ID
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  // In a real application, we would fetch from the database
  // For now, we return mock data
  if (id === "doc_001") {
    return Response.json(mockDocument);
  }
  
  // If document is not found, return 404
  return Response.json({ error: 'Document not found' }, { status: 404 });
}

// API route to update an existing document
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const documentData = await request.json();
    
    // In a real application, we would update the database
    // For now, we return the updated document data
    const updatedDocument = {
      ...mockDocument,
      ...documentData,
      id: id,
    };
    
    return Response.json(updatedDocument);
  } catch (error) {
    return Response.json({ error: 'Failed to update document' }, { status: 500 });
  }
}

// API route to delete a document
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    
    // In a real application, we would delete from the database
    // For now, we simulate the deletion
    console.log(`Deleting document with ID: ${id}`);
    
    return Response.json({ message: 'Document deleted successfully' });
  } catch (error) {
    return Response.json({ error: 'Failed to delete document' }, { status: 500 });
  }
}