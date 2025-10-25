// services/trade/PaymentTermService.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class PaymentTermService {
  /**
   * 获取所有有效的付款条件
   */
  async getActivePaymentTerms() {
    const paymentTerms = await prisma.paymentTerm.findMany({
      where: { 
        isActive: true 
      },
      orderBy: {
        createdAt: 'asc',
      },
    });
    
    return paymentTerms;
  }
  
  /**
   * 获取所有付款条件（包括非活跃的）
   */
  async getAllPaymentTerms() {
    const paymentTerms = await prisma.paymentTerm.findMany({
      orderBy: {
        createdAt: 'asc',
      },
    });
    
    return paymentTerms;
  }
  
  /**
   * 根据ID获取付款条件
   */
  async getPaymentTermById(id: string) {
    const paymentTerm = await prisma.paymentTerm.findUnique({
      where: { id },
    });
    
    return paymentTerm;
  }
  
  /**
   * 创建新的付款条件
   */
  async createPaymentTerm(data: {
    name: string;
    description: string;
  }) {
    const paymentTerm = await prisma.paymentTerm.create({
      data: {
        name: data.name,
        description: data.description,
      },
    });
    
    return paymentTerm;
  }
  
  /**
   * 更新付款条件
   */
  async updatePaymentTerm(id: string, data: {
    name?: string;
    description?: string;
    isActive?: boolean;
  }) {
    const paymentTerm = await prisma.paymentTerm.update({
      where: { id },
      data,
    });
    
    return paymentTerm;
  }
  
  /**
   * 删除付款条件
   */
  async deletePaymentTerm(id: string) {
    const paymentTerm = await prisma.paymentTerm.delete({
      where: { id },
    });
    
    return paymentTerm;
  }
}

// 导出默认实例
export const paymentTermService = new PaymentTermService();