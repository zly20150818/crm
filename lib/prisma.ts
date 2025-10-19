import { PrismaClient } from '@prisma/client'

// 用于全局复用PrismaClient实例，避免在开发模式下创建多个实例
const globalForPrisma = global as unknown as { prisma: PrismaClient }

export const prisma = globalForPrisma.prisma || new PrismaClient()

// 在开发模式下，将prisma实例挂载到global对象上以实现复用
// 在生产模式下，直接创建新的PrismaClient实例
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma