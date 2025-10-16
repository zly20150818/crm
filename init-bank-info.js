const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function initBankInfo() {
  // 常用银行信息数据
  const bankInfoList = [
    {
      name: '中国银行',
      address: '中国北京市西城区复兴门内大街1号',
      swiftCode: 'BKCHCNBJ',
      beneficiaryName: 'ABC贸易有限公司',
      accountNumber: '1234567890123456',
      phoneNumber: '+86-10-12345678',
      beneficiaryAddress: '中国上海市浦东新区陆家嘴环路1000号',
      isActive: true
    },
    {
      name: '工商银行',
      address: '中国北京市西城区复兴门内大街55号',
      swiftCode: 'ICBKCNBJ',
      beneficiaryName: 'ABC贸易有限公司',
      accountNumber: '2345678901234567',
      phoneNumber: '+86-10-23456789',
      beneficiaryAddress: '中国上海市浦东新区陆家嘴环路1000号',
      isActive: true
    },
    {
      name: '建设银行',
      address: '中国北京市西城区金融大街25号',
      swiftCode: 'PCBCCNBJ',
      beneficiaryName: 'ABC贸易有限公司',
      accountNumber: '3456789012345678',
      phoneNumber: '+86-10-34567890',
      beneficiaryAddress: '中国上海市浦东新区陆家嘴环路1000号',
      isActive: true
    },
    {
      name: '招商银行',
      address: '中国深圳市福田区深南大道7088号招商银行大厦',
      swiftCode: 'CMBCCNBS',
      beneficiaryName: 'ABC贸易有限公司',
      accountNumber: '4567890123456789',
      phoneNumber: '+86-755-12345678',
      beneficiaryAddress: '中国上海市浦东新区陆家嘴环路1000号',
      isActive: true
    },
    {
      name: 'Bank of America',
      address: '100 North Tryon Street, Charlotte, NC 28255, USA',
      swiftCode: 'BOFAUS6S',
      beneficiaryName: 'ABC Trading Co., Ltd.',
      accountNumber: '5678901234567890',
      phoneNumber: '+1-800-432-1000',
      beneficiaryAddress: '123 Main Street, Los Angeles, CA 90001, USA',
      isActive: true
    },
    {
      name: 'JPMorgan Chase Bank',
      address: '270 Park Avenue, New York, NY 10017, USA',
      swiftCode: 'CHASUS33',
      beneficiaryName: 'ABC Trading Co., Ltd.',
      accountNumber: '6789012345678901',
      phoneNumber: '+1-212-270-6000',
      beneficiaryAddress: '123 Main Street, Los Angeles, CA 90001, USA',
      isActive: true
    },
    {
      name: 'HSBC Bank',
      address: '8 Canada Square, London E14 5HQ, United Kingdom',
      swiftCode: 'MIDLGB22',
      beneficiaryName: 'ABC Trading Co., Ltd.',
      accountNumber: '7890123456789012',
      phoneNumber: '+44-20-7993-3000',
      beneficiaryAddress: '123 Oxford Street, London W1D 1AB, United Kingdom',
      isActive: true
    }
  ];

  console.log('开始初始化常用银行信息...');

  for (const bank of bankInfoList) {
    try {
      // 检查银行信息是否已存在（通过银行名称和账户号码）
      const existingBank = await prisma.bankInfo.findFirst({
        where: { 
          AND: [
            { name: bank.name },
            { accountNumber: bank.accountNumber }
          ]
        }
      });

      if (existingBank) {
        // 如果银行信息已存在，更新其信息
        await prisma.bankInfo.update({
          where: { id: existingBank.id },
          data: {
            address: bank.address,
            swiftCode: bank.swiftCode,
            beneficiaryName: bank.beneficiaryName,
            phoneNumber: bank.phoneNumber,
            beneficiaryAddress: bank.beneficiaryAddress,
            isActive: bank.isActive
          }
        });
        console.log(`银行信息 "${bank.name}" 已存在，已更新`);
      } else {
        // 如果银行信息不存在，则创建新银行信息
        await prisma.bankInfo.create({
          data: bank
        });
        console.log(`银行信息 "${bank.name}" 创建成功`);
      }
    } catch (error) {
      console.error(`处理银行信息 "${bank.name}" 时出错:`, error.message);
    }
  }

  console.log('常用银行信息初始化完成');
  
  // 显示所有银行信息
  try {
    const allBanks = await prisma.bankInfo.findMany({
      orderBy: {
        createdAt: 'asc'
      }
    });
    
    console.log('\n当前所有银行信息:');
    allBanks.forEach((bank, index) => {
      console.log(`${index + 1}. ${bank.name} - ${bank.beneficiaryName} (${bank.accountNumber}) (${bank.isActive ? '启用' : '禁用'})`);
    });
  } catch (error) {
    console.error('查询银行信息时出错:', error.message);
  }
}

initBankInfo()
  .catch(e => {
    console.error('初始化过程中发生错误:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });