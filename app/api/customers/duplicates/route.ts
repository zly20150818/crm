// app/api/customers/duplicates/route.ts
// 检测重复客户的API端点

import { NextRequest } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// 获取重复客户列表
export async function GET(request: NextRequest) {
  try {
    // 获取所有客户
    const customers = await prisma.customer.findMany({
      include: {
        orders: true,
      },
    });

    // 检测重复客户
    const duplicates: any[] = [];
    const processed: Set<string> = new Set();
    
    for (let i = 0; i < customers.length; i++) {
      const customer1 = customers[i];
      if (processed.has(customer1.id)) continue;
      
      const similarCustomers = customers.filter((customer2, j) => {
        if (i === j || processed.has(customer2.id)) return false;
        
        // 检查相似性：相同邮箱、相同公司名或相同电话
        return (
          (customer1.email && customer2.email && customer1.email.toLowerCase() === customer2.email.toLowerCase()) ||
          (customer1.company_en && customer2.company_en && customer1.company_en.toLowerCase() === customer2.company_en.toLowerCase()) ||
          (customer1.company_cn && customer2.company_cn && customer1.company_cn.toLowerCase() === customer2.company_cn.toLowerCase()) ||
          (customer1.phone && customer2.phone && customer1.phone === customer2.phone)
        );
      });
      
      if (similarCustomers.length > 0) {
        // 转换数据格式
        const formattedCustomer1 = {
          id: customer1.id,
          name: customer1.name,
          company_en: customer1.company_en || '',
          company_cn: customer1.company_cn || '',
          phone: customer1.phone || '',
          email: customer1.email || '',
          country: customer1.country || '',
          address: customer1.address || '',
          creditLevel: customer1.creditLevel || 'C',
          taxId: customer1.taxId || '',
          currency: customer1.currency || 'USD',
          language: customer1.language || 'en',
          notes: customer1.notes || '',
          orderCount: customer1.orders.length,
          createdAt: customer1.createdAt,
          updatedAt: customer1.updatedAt,
        };
        
        const formattedSimilarCustomers = similarCustomers.map(customer => ({
          id: customer.id,
          name: customer.name,
          company_en: customer.company_en || '',
          company_cn: customer.company_cn || '',
          phone: customer.phone || '',
          email: customer.email || '',
          country: customer.country || '',
          address: customer.address || '',
          creditLevel: customer.creditLevel || 'C',
          taxId: customer.taxId || '',
          currency: customer.currency || 'USD',
          language: customer.language || 'en',
          notes: customer.notes || '',
          orderCount: customer.orders.length,
          createdAt: customer.createdAt,
          updatedAt: customer.updatedAt,
        }));
        
        duplicates.push([formattedCustomer1, ...formattedSimilarCustomers]);
        processed.add(customer1.id);
        similarCustomers.forEach(c => processed.add(c.id));
      }
    }
    
    return Response.json({
      duplicates,
      count: duplicates.length
    });
  } catch (error) {
    console.error('检测重复客户时出错:', error);
    return Response.json(
      { error: '检测重复客户失败' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// 合并重复客户
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { customerIdToKeep, customerIdsToDelete } = body;
    
    // 验证参数
    if (!customerIdToKeep || !Array.isArray(customerIdsToDelete) || customerIdsToDelete.length === 0) {
      return Response.json(
        { error: '参数不正确' },
        { status: 400 }
      );
    }
    
    // 检查要保留的客户是否存在
    const customerToKeep = await prisma.customer.findUnique({
      where: { id: customerIdToKeep }
    });
    
    if (!customerToKeep) {
      return Response.json(
        { error: '要保留的客户不存在' },
        { status: 404 }
      );
    }
    
    // 检查要删除的客户是否存在
    const customersToDelete = await prisma.customer.findMany({
      where: { 
        id: { in: customerIdsToDelete }
      }
    });
    
    if (customersToDelete.length !== customerIdsToDelete.length) {
      return Response.json(
        { error: '部分要删除的客户不存在' },
        { status: 404 }
      );
    }
    
    // 开始事务处理
    const result = await prisma.$transaction(async (prisma) => {
      // 1. 更新关联到要删除客户的订单，将其指向要保留的客户
      await prisma.order.updateMany({
        where: {
          customerId: { in: customerIdsToDelete }
        },
        data: {
          customerId: customerIdToKeep
        }
      });
      
      // 2. 更新关联到要删除客户的报价，将其指向要保留的客户
      await prisma.quotation.updateMany({
        where: {
          customerId: { in: customerIdsToDelete }
        },
        data: {
          customerId: customerIdToKeep
        }
      });
      
      // 3. 删除重复的客户
      await prisma.customer.deleteMany({
        where: {
          id: { in: customerIdsToDelete }
        }
      });
      
      return {
        mergedCustomerId: customerIdToKeep,
        deletedCustomerCount: customerIdsToDelete.length
      };
    });
    
    return Response.json({
      message: '客户合并成功',
      result
    });
  } catch (error) {
    console.error('合并客户时出错:', error);
    return Response.json(
      { error: '合并客户失败' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}