// services/trade/PaypalService.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class PaypalService {
  /**
   * 获取所有激活的PayPal配置
   */
  async getActivePaypalConfigs() {
    try {
      const configs = await prisma.paypalConfig.findMany({
        where: {
          isActive: true
        },
        select: {
          id: true,
          email: true,
          isActive: true
        }
      });
      
      return configs;
    } catch (error) {
      console.error('获取PayPal配置时出错:', error);
      throw error;
    }
  }
  
  /**
   * 获取默认的PayPal配置（第一个激活的配置）
   */
  async getDefaultPaypalConfig() {
    try {
      const config = await prisma.paypalConfig.findFirst({
        where: {
          isActive: true
        },
        select: {
          id: true,
          email: true,
          isActive: true
        }
      });
      
      return config;
    } catch (error) {
      console.error('获取默认PayPal配置时出错:', error);
      throw error;
    }
  }
}

// 导出默认实例
export const paypalService = new PaypalService();