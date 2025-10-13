// services/trade/DocumentDirectoryService.ts

import { DocumentType } from '@/types/trade';

export interface DocumentDirectory {
  id: string;
  name: string;
  path: string;
  description?: string;
  parentId?: string;
  children: DocumentDirectory[];
  documents: string[]; // document IDs
  createdAt: Date;
  updatedAt: Date;
}

export interface DocumentDirectoryQuery {
  customerId?: string;
  orderId?: string;
  documentType?: DocumentType;
  search?: string;
}

export class DocumentDirectoryService {
  private directories: Map<string, DocumentDirectory> = new Map();

  constructor() {
    // Initialize with a standard directory structure
    this.initializeStandardStructure();
  }

  private initializeStandardStructure(): void {
    // Create root directories for a standard customer-order structure
    const rootDirs: DocumentDirectory[] = [
      {
        id: "root_customers",
        name: "客户文档",
        path: "/customers",
        description: "按客户组织的文档",
        parentId: undefined,
        children: [],
        documents: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "root_orders",
        name: "订单文档",
        path: "/orders",
        description: "按订单组织的文档",
        parentId: undefined,
        children: [],
        documents: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "root_templates",
        name: "模板文档",
        path: "/templates",
        description: "文档模板和标准格式",
        parentId: undefined,
        children: [],
        documents: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    ];

    rootDirs.forEach(dir => {
      this.directories.set(dir.id, dir);
    });
  }

  /**
   * Create a new directory
   */
  async createDirectory(
    name: string,
    parentId?: string,
    description?: string
  ): Promise<DocumentDirectory> {
    // Generate a unique ID
    const id = `dir_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Determine the path
    let path = `/${name}`;
    if (parentId) {
      const parentDir = this.directories.get(parentId);
      if (!parentDir) {
        throw new Error(`Parent directory with ID ${parentId} not found`);
      }
      path = `${parentDir.path}/${name}`;
    }
    
    // Create the new directory
    const newDirectory: DocumentDirectory = {
      id,
      name,
      path,
      description,
      parentId,
      children: [],
      documents: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // Add to the service
    this.directories.set(id, newDirectory);
    
    // Add as child to parent directory if applicable
    if (parentId) {
      const parentDir = this.directories.get(parentId);
      if (parentDir) {
        parentDir.children.push(newDirectory);
        parentDir.updatedAt = new Date();
      }
    }

    return newDirectory;
  }

  /**
   * Get a directory by ID
   */
  async getDirectory(id: string): Promise<DocumentDirectory | null> {
    return this.directories.get(id) || null;
  }

  /**
   * Get directory by path
   */
  async getDirectoryByPath(path: string): Promise<DocumentDirectory | null> {
    for (const dir of this.directories.values()) {
      if (dir.path === path) {
        return dir;
      }
    }
    return null;
  }

  /**
   * Get all directories matching query
   */
  async getDirectories(query: DocumentDirectoryQuery = {}): Promise<DocumentDirectory[]> {
    let directories = Array.from(this.directories.values());
    
    // Apply filters
    if (query.customerId) {
      // For customer-based queries, we'd typically create customer-specific directories
      // This is a simplified implementation - in a real app, we'd have customer-specific paths
    }
    
    if (query.orderId) {
      // For order-based queries, we'd typically create order-specific directories
      // This is a simplified implementation - in a real app, we'd have order-specific paths
    }
    
    if (query.documentType) {
      // Filter based on document type contained in directory
      directories = directories.filter(dir => {
        // In a real application, we'd check if any document in the directory matches the type
        return true; // Simplified for now
      });
    }
    
    if (query.search) {
      const searchTerm = query.search.toLowerCase();
      directories = directories.filter(dir => 
        dir.name.toLowerCase().includes(searchTerm) ||
        (dir.description?.toLowerCase().includes(searchTerm) || false)
      );
    }
    
    return directories;
  }

  /**
   * Add a document to a directory
   */
  async addDocumentToDirectory(directoryId: string, documentId: string): Promise<boolean> {
    const directory = this.directories.get(directoryId);
    if (!directory) {
      return false;
    }
    
    // Add document ID to directory if not already present
    if (!directory.documents.includes(documentId)) {
      directory.documents.push(documentId);
      directory.updatedAt = new Date();
      return true;
    }
    
    return false;
  }

  /**
   * Remove a document from a directory
   */
  async removeDocumentFromDirectory(directoryId: string, documentId: string): Promise<boolean> {
    const directory = this.directories.get(directoryId);
    if (!directory) {
      return false;
    }
    
    const initialLength = directory.documents.length;
    directory.documents = directory.documents.filter(id => id !== documentId);
    
    if (directory.documents.length !== initialLength) {
      directory.updatedAt = new Date();
      return true;
    }
    
    return false;
  }

  /**
   * Create a standard customer directory structure
   */
  async createCustomerDirectoryStructure(customerId: string, customerName: string): Promise<DocumentDirectory> {
    // Create customer root directory
    const customerDir = await this.createDirectory(
      customerName.replace(/\s+/g, '_'),
      "root_customers",
      `文档目录 - ${customerName}`
    );
    
    // Create subdirectories for customer
    const subdirs = [
      { name: "合同文件", desc: "与客户签署的合同文件" },
      { name: "报价文件", desc: "发送给客户的报价文件" },
      { name: "订单文件", desc: "客户订单相关文件" },
      { name: "单证文件", desc: "贸易单证文件" },
      { name: "沟通记录", desc: "与客户沟通记录" },
      { name: "财务文件", desc: "财务相关文件" }
    ];
    
    for (const subdir of subdirs) {
      await this.createDirectory(subdir.name, customerDir.id, subdir.desc);
    }
    
    return customerDir;
  }

  /**
   * Create a standard order directory structure
   */
  async createOrderDirectoryStructure(orderId: string, orderNumber: string): Promise<DocumentDirectory> {
    // Create order root directory
    const orderDir = await this.createDirectory(
      orderNumber,
      "root_orders",
      `文档目录 - 订单 ${orderNumber}`
    );
    
    // Create subdirectories for order based on trade terms
    const subdirs = [
      { name: "01_询盘报价", desc: "客户询盘及我方报价" },
      { name: "02_合同签署", desc: "正式合同文件" },
      { name: "03_生产安排", desc: "生产相关文件" },
      { name: "04_质检包装", desc: "质检及包装文件" },
      { name: "05_报关出口", desc: "出口报关文件" },
      { name: "06_运输安排", desc: "运输相关文件" },
      { name: "07_单证寄送", desc: "单证寄送记录" },
      { name: "08_收款确认", desc: "收款确认文件" }
    ];
    
    for (const subdir of subdirs) {
      await this.createDirectory(subdir.name, orderDir.id, subdir.desc);
    }
    
    return orderDir;
  }

  /**
   * Move a directory to a new parent
   */
  async moveDirectory(directoryId: string, newParentId: string): Promise<boolean> {
    const directory = this.directories.get(directoryId);
    const newParent = this.directories.get(newParentId);
    
    if (!directory || !newParent) {
      return false;
    }
    
    // Remove from old parent's children if it had one
    if (directory.parentId) {
      const oldParent = this.directories.get(directory.parentId);
      if (oldParent) {
        oldParent.children = oldParent.children.filter(child => child.id !== directoryId);
      }
    }
    
    // Update the directory's parent and path
    directory.parentId = newParentId;
    directory.path = `${newParent.path}/${directory.name}`;
    directory.updatedAt = new Date();
    
    // Add to new parent's children
    newParent.children.push(directory);
    newParent.updatedAt = new Date();
    
    // Update all child directory paths recursively
    this.updateChildPaths(directory);
    
    return true;
  }

  /**
   * Update paths for all child directories recursively
   */
  private updateChildPaths(parentDir: DocumentDirectory): void {
    for (const child of parentDir.children) {
      child.path = `${parentDir.path}/${child.name}`;
      child.updatedAt = new Date();
      // Recursively update grandchildren
      this.updateChildPaths(child);
    }
  }

  /**
   * Delete a directory (only if empty)
   */
  async deleteDirectory(directoryId: string): Promise<boolean> {
    const directory = this.directories.get(directoryId);
    if (!directory) {
      return false;
    }
    
    // Check if directory has any documents or subdirectories
    if (directory.documents.length > 0 || directory.children.length > 0) {
      throw new Error(`Cannot delete directory ${directory.name} because it's not empty`);
    }
    
    // Remove from parent's children
    if (directory.parentId) {
      const parent = this.directories.get(directory.parentId);
      if (parent) {
        parent.children = parent.children.filter(child => child.id !== directoryId);
        parent.updatedAt = new Date();
      }
    }
    
    // Remove the directory
    return this.directories.delete(directoryId);
  }

  /**
   * Get the full path of a directory as an array of directory objects
   */
  async getDirectoryPath(id: string): Promise<DocumentDirectory[]> {
    const path: DocumentDirectory[] = [];
    let currentId: string | undefined = id;
    
    while (currentId) {
      const dir = this.directories.get(currentId);
      if (!dir) break;
      
      path.unshift(dir); // Add to beginning to maintain order
      currentId = dir.parentId;
    }
    
    return path;
  }
}

// Export a singleton instance
export const documentDirectoryService = new DocumentDirectoryService();