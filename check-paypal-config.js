const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkPaypalConfig() {
  try {
    const config = await prisma.paypalConfig.findFirst();
    
    if (config) {
      console.log('PayPal配置已存在:');
      console.log('ID:', config.id);
      console.log('邮箱:', config.email);
      console.log('是否激活:', config.isActive);
      console.log('Client ID:', config.clientId ? '已设置' : '未设置');
      console.log('Client Secret:', config.clientSecret ? '已设置' : '未设置');
    } else {
      console.log('PayPal配置不存在');
    }
  } catch (error) {
    console.error('检查PayPal配置时出错:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

checkPaypalConfig();