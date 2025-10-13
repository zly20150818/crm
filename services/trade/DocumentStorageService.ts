// services/trade/DocumentStorageService.ts

import { Document, DocumentType, DocumentMetadata, DocumentVersion, DocumentQuery } from '@/types/trade';

export interface DocumentStorageServiceInterface {
  uploadDocument(
    file: File,
    metadata: Omit<DocumentMetadata, 'id' | 'uploadedAt' | 'fileSize' | 'mimeType' | 'isCurrent' | 'version'>
  ): Promise<DocumentMetadata>;
  
  getDocument(id: string): Promise<DocumentMetadata | null>;
  
  getDocuments(query?: DocumentQuery): Promise<DocumentMetadata[]>;
  
  updateDocument(id: string, updates: Partial<DocumentMetadata>): Promise<DocumentMetadata | null>;
  
  deleteDocument(id: string): Promise<boolean>;
  
  uploadNewVersion(
    documentId: string,
    file: File,
    uploadedBy: string,
    changeDescription?: string
  ): Promise<DocumentMetadata>;
  
  getDocumentVersions(documentId: string): Promise<DocumentVersion[]>;
  
  getDocumentContent(id: string): Promise<Blob | null>;
  
  getSuggestedDocumentType(fileName: string): DocumentType | null;
}

export class DocumentStorageService implements DocumentStorageServiceInterface {
  private documents: Map<string, DocumentMetadata> = new Map();
  private versions: Map<string, DocumentVersion[]> = new Map(); // documentId -> versions

  constructor() {
    // Initialize with some mock data if needed
    this.initializeMockData();
  }

  private initializeMockData(): void {
    // Add initial mock documents if needed
    const mockDocuments: DocumentMetadata[] = [
      {
        id: "doc_001",
        fileName: "PI-FOB2024120001.pdf",
        originalName: "Proforma Invoice.pdf",
        fileSize: 1250000,
        mimeType: "application/pdf",
        documentType: DocumentType.PROFORMA_INVOICE,
        description: "形式发票，订单FOB2024120001",
        orderId: "ord_001",
        orderNumber: "FOB2024120001",
        customerId: "cust_001",
        customerName: "ABC Trading Co.",
        uploadedBy: "张经理",
        uploadedAt: new Date("2024-12-02"),
        tags: ["发票", "FOB"],
        version: 1,
        isCurrent: true,
      }
    ];

    mockDocuments.forEach(doc => {
      this.documents.set(doc.id, doc);
      this.versions.set(doc.id, [{
        id: `v_${doc.id}_1`,
        documentId: doc.id,
        version: 1,
        filePath: `/storage/docs/${doc.fileName}`,
        uploadedBy: doc.uploadedBy || "System",
        uploadedAt: doc.uploadedAt,
      }]);
    });
  }

  /**
   * Upload a new document
   */
  async uploadDocument(
    file: File,
    metadata: Omit<DocumentMetadata, 'id' | 'uploadedAt' | 'fileSize' | 'mimeType' | 'isCurrent' | 'version'>
  ): Promise<DocumentMetadata> {
    // Generate a unique ID
    const id = `doc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Create document metadata
    const documentMetadata: DocumentMetadata = {
      id,
      fileName: this.generateFileName(file.name, metadata.documentType, metadata.orderNumber),
      originalName: file.name,
      fileSize: file.size,
      mimeType: file.type || this.getMimeType(file.name),
      ...metadata,
      uploadedAt: new Date(),
      version: 1,
      isCurrent: true,
    };

    // Store the document metadata
    this.documents.set(id, documentMetadata);
    
    // Create the first version
    const version: DocumentVersion = {
      id: `v_${id}_1`,
      documentId: id,
      version: 1,
      filePath: `/storage/docs/${documentMetadata.fileName}`,
      uploadedBy: metadata.uploadedBy || "Unknown",
      uploadedAt: new Date(),
    };
    
    this.versions.set(id, [version]);
    
    // In a real application, we would save the actual file to storage here

    return documentMetadata;
  }

  /**
   * Generate a standard file name based on document type and order
   */
  private generateFileName(originalName: string, documentType: DocumentType, orderNumber?: string): string {
    const extension = originalName.split('.').pop() || 'pdf';
    
    let prefix = '';
    switch (documentType) {
      case DocumentType.PROFORMA_INVOICE:
        prefix = 'PI';
        break;
      case DocumentType.COMMERCIAL_INVOICE:
        prefix = 'CI';
        break;
      case DocumentType.PACKING_LIST:
        prefix = 'PL';
        break;
      case DocumentType.BILL_OF_LADING:
        prefix = 'BL';
        break;
      case DocumentType.CERTIFICATE_OF_ORIGIN:
        prefix = 'CO';
        break;
      case DocumentType.INSURANCE_CERTIFICATE:
        prefix = 'INS';
        break;
      case DocumentType.INSPECTION_CERTIFICATE:
        prefix = 'INSPECT';
        break;
      case DocumentType.CONTRACT:
        prefix = 'CONTRACT';
        break;
      case DocumentType.PAYMENT_RECEIPT:
        prefix = 'PAY';
        break;
      case DocumentType.SHIPPING_ADVICE:
        prefix = 'SA';
        break;
      default:
        prefix = 'DOC';
    }
    
    const orderPart = orderNumber ? `-${orderNumber}` : '';
    return `${prefix}${orderPart}_${Date.now()}.${extension}`;
  }

  /**
   * Get a document by ID
   */
  async getDocument(id: string): Promise<DocumentMetadata | null> {
    return this.documents.get(id) || null;
  }

  /**
   * Get all documents matching query
   */
  async getDocuments(query: DocumentQuery = {}): Promise<DocumentMetadata[]> {
    let documents = Array.from(this.documents.values());
    
    // Apply filters
    if (query.documentType) {
      documents = documents.filter(doc => doc.documentType === query.documentType);
    }
    
    if (query.orderId) {
      documents = documents.filter(doc => doc.orderId === query.orderId);
    }
    
    if (query.customerId) {
      documents = documents.filter(doc => doc.customerId === query.customerId);
    }
    
    if (query.tags && query.tags.length > 0) {
      documents = documents.filter(doc => 
        query.tags!.some(tag => doc.tags.includes(tag))
      );
    }
    
    if (query.dateFrom) {
      documents = documents.filter(doc => doc.uploadedAt >= query.dateFrom!);
    }
    
    if (query.dateTo) {
      documents = documents.filter(doc => doc.uploadedAt <= query.dateTo!);
    }
    
    if (query.search) {
      const searchTerm = query.search.toLowerCase();
      documents = documents.filter(doc => 
        doc.fileName.toLowerCase().includes(searchTerm) ||
        doc.originalName.toLowerCase().includes(searchTerm) ||
        doc.description?.toLowerCase().includes(searchTerm) ||
        doc.customerName?.toLowerCase().includes(searchTerm) ||
        doc.orderNumber?.toLowerCase().includes(searchTerm)
      );
    }
    
    // Sort by upload date (newest first)
    documents.sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime());
    
    return documents;
  }

  /**
   * Update document metadata
   */
  async updateDocument(id: string, updates: Partial<DocumentMetadata>): Promise<DocumentMetadata | null> {
    const document = this.documents.get(id);
    if (!document) {
      return null;
    }
    
    // Update the document
    const updatedDocument = {
      ...document,
      ...updates,
      uploadedAt: updates.uploadedAt || document.uploadedAt, // Preserve original upload time unless explicitly updated
    };
    
    this.documents.set(id, updatedDocument);
    return updatedDocument;
  }

  /**
   * Delete a document
   */
  async deleteDocument(id: string): Promise<boolean> {
    const existed = this.documents.delete(id);
    if (existed) {
      this.versions.delete(id);
      // In a real application, we would also delete the actual file from storage
    }
    return existed;
  }

  /**
   * Upload a new version of an existing document
   */
  async uploadNewVersion(
    documentId: string,
    file: File,
    uploadedBy: string,
    changeDescription?: string
  ): Promise<DocumentMetadata> {
    const existingDocument = this.documents.get(documentId);
    if (!existingDocument) {
      throw new Error(`Document with ID ${documentId} not found`);
    }
    
    // Increment version number
    const newVersionNumber = existingDocument.version + 1;
    
    // Update the existing document with new file info
    const updatedDocument: DocumentMetadata = {
      ...existingDocument,
      fileName: this.generateFileName(file.name, existingDocument.documentType, existingDocument.orderNumber),
      originalName: file.name,
      fileSize: file.size,
      mimeType: file.type || this.getMimeType(file.name),
      version: newVersionNumber,
      isCurrent: true,
      uploadedAt: new Date(),
    };
    
    this.documents.set(documentId, updatedDocument);
    
    // Archive the current version
    this.markCurrentVersionAsArchived(documentId);
    
    // Create new version record
    const newVersion: DocumentVersion = {
      id: `v_${documentId}_${newVersionNumber}`,
      documentId,
      version: newVersionNumber,
      filePath: `/storage/docs/${updatedDocument.fileName}`,
      uploadedBy,
      uploadedAt: new Date(),
      changeDescription,
    };
    
    // Add new version to the versions list
    const documentVersions = this.versions.get(documentId) || [];
    documentVersions.push(newVersion);
    this.versions.set(documentId, documentVersions);
    
    // In a real application, we would save the actual file to storage here
    
    return updatedDocument;
  }

  /**
   * Mark the current version as archived
   */
  private markCurrentVersionAsArchived(documentId: string): void {
    const documentVersions = this.versions.get(documentId);
    if (documentVersions) {
      const currentVersion = documentVersions.find(v => v.version === (this.documents.get(documentId)?.version || 0));
      if (currentVersion) {
        // In a real application, we might have an "archived" field in the version record
      }
    }
  }

  /**
   * Get all versions of a document
   */
  async getDocumentVersions(documentId: string): Promise<DocumentVersion[]> {
    return this.versions.get(documentId) || [];
  }

  /**
   * Get the content of a document (in a real app, this would return the actual file)
   */
  async getDocumentContent(id: string): Promise<Blob | null> {
    // In a real application, we would retrieve the actual file from storage
    // For now, we'll return null to indicate this is a mock implementation
    return null;
  }

  /**
   * Get suggested document type based on content analysis (simplified)
   */
  getSuggestedDocumentType(fileName: string): DocumentType | null {
    const lowerName = fileName.toLowerCase();
    
    if (lowerName.includes('invoice') || lowerName.includes('pi') || lowerName.includes('proforma')) {
      return DocumentType.PROFORMA_INVOICE;
    } else if (lowerName.includes('commercial') || lowerName.includes('ci')) {
      return DocumentType.COMMERCIAL_INVOICE;
    } else if (lowerName.includes('packing') || lowerName.includes('pl')) {
      return DocumentType.PACKING_LIST;
    } else if (lowerName.includes('bill') || lowerName.includes('bl')) {
      return DocumentType.BILL_OF_LADING;
    } else if (lowerName.includes('origin') || lowerName.includes('co')) {
      return DocumentType.CERTIFICATE_OF_ORIGIN;
    } else if (lowerName.includes('insurance')) {
      return DocumentType.INSURANCE_CERTIFICATE;
    } else if (lowerName.includes('inspect')) {
      return DocumentType.INSPECTION_CERTIFICATE;
    } else if (lowerName.includes('contract')) {
      return DocumentType.CONTRACT;
    } else if (lowerName.includes('payment') || lowerName.includes('receipt')) {
      return DocumentType.PAYMENT_RECEIPT;
    } else if (lowerName.includes('shipping') || lowerName.includes('advice')) {
      return DocumentType.SHIPPING_ADVICE;
    }
    
    return DocumentType.OTHER;
  }

  /**
   * Get MIME type from file extension
   */
  private getMimeType(fileName: string): string {
    const extension = fileName.split('.').pop()?.toLowerCase();
    
    const mimeTypes: Record<string, string> = {
      'pdf': 'application/pdf',
      'doc': 'application/msword',
      'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'xls': 'application/vnd.ms-excel',
      'xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'txt': 'text/plain',
      'jpg': 'image/jpeg',
      'jpeg': 'image/jpeg',
      'png': 'image/png',
      'gif': 'image/gif',
      'csv': 'text/csv',
      'zip': 'application/zip'
    };
    
    return mimeTypes[extension || ''] || 'application/octet-stream';
  }
}

// Export a singleton instance
export const documentStorageService = new DocumentStorageService();