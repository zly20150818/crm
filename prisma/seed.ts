import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // 检查是否已存在数据
  const existingUsers = await prisma.user.count();
  if (existingUsers > 0) {
    console.log('数据库中已存在用户数据，跳过初始化。');
    return;
  }

  console.log('开始初始化数据...');

  // 1. 创建管理员用户
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@fincrm.com',
      firstName: 'Admin',
      lastName: 'User',
      company: 'FinCRM',
      role: 'Admin',
      isActive: true,
    },
  });
  console.log(`创建管理员用户: ${adminUser.email}`);

  // 2. 创建产品分类
  const categories = [
    {
      name: '电子产品',
      name_en: 'Electronics',
      description: '各种电子产品',
    },
    {
      name: '家居用品',
      name_en: 'Home & Garden',
      description: '家居和园艺用品',
    },
    {
      name: '服装',
      name_en: 'Apparel',
      description: '各类服装',
    },
  ];

  const createdCategories = [];
  for (const category of categories) {
    const createdCategory = await prisma.productCategory.create({
      data: category,
    });
    createdCategories.push(createdCategory);
    console.log(`创建产品分类: ${createdCategory.name}`);
  }

  // 3. 创建产品
  const products = [
    {
      sku: 'ELEC001',
      name: '智能手机',
      name_en: 'Smartphone',
      description: '高性能智能手机',
      description_en: 'High-performance smartphone',
      costPrice: 299.99,
      categoryId: createdCategories[0].id,
      unit: 'PCS' as any,
      weight: 0.2, // 200g
      volume: 0.0001, // 0.1L
      hsCode: '85171230',
      isActive: true,
    },
    {
      sku: 'ELEC002',
      name: '平板电脑',
      name_en: 'Tablet',
      description: '轻薄便携平板电脑',
      description_en: 'Lightweight and portable tablet',
      costPrice: 199.99,
      categoryId: createdCategories[0].id,
      unit: 'PCS' as any,
      weight: 0.5, // 500g
      volume: 0.0005, // 0.5L
      hsCode: '84713010',
      isActive: true,
    },
    {
      sku: 'HOME001',
      name: '陶瓷餐具套装',
      name_en: 'Ceramic Dinnerware Set',
      description: '精美陶瓷餐具套装',
      description_en: 'Elegant ceramic dinnerware set',
      costPrice: 89.99,
      categoryId: createdCategories[1].id,
      unit: 'SET' as any,
      weight: 2.0, // 2kg
      volume: 0.005, // 5L
      hsCode: '69111000',
      isActive: true,
    },
    {
      sku: 'HOME002',
      name: '不锈钢厨具',
      name_en: 'Stainless Steel Cookware',
      description: '高品质不锈钢厨具',
      description_en: 'High-quality stainless steel cookware',
      costPrice: 149.99,
      categoryId: createdCategories[1].id,
      unit: 'SET' as any,
      weight: 3.5, // 3.5kg
      volume: 0.01, // 10L
      hsCode: '73239100',
      isActive: true,
    },
    {
      sku: 'APP001',
      name: '男士T恤',
      name_en: 'Men\'s T-Shirt',
      description: '舒适透气男士T恤',
      description_en: 'Comfortable and breathable men\'s t-shirt',
      costPrice: 19.99,
      categoryId: createdCategories[2].id,
      unit: 'PCS' as any,
      weight: 0.3, // 300g
      volume: 0.001, // 1L
      hsCode: '61091000',
      isActive: true,
    },
  ];

  const createdProducts = [];
  for (const product of products) {
    const createdProduct = await prisma.product.create({
      data: product,
    });
    createdProducts.push(createdProduct);
    console.log(`创建产品: ${createdProduct.name} (${createdProduct.sku})`);
  }

  // 4. 创建客户
  const customers = [
    {
      name: '张三',
      company: '北京科技有限公司',
      company_en: 'Beijing Technology Co., Ltd.',
      email: 'zhangsan@beijingtech.com',
      phone: '010-12345678',
      country: '中国',
      address: '北京市朝阳区建国路123号',
      currency: 'CNY',
      language: 'zh',
    },
    {
      name: '李四',
      company: '上海国际贸易公司',
      company_en: 'Shanghai International Trading Co.',
      email: 'lisi@shanghaitrading.com',
      phone: '021-87654321',
      country: '中国',
      address: '上海市浦东新区世纪大道456号',
      currency: 'CNY',
      language: 'zh',
    },
    {
      name: 'John Smith',
      company: '美国贸易公司',
      company_en: 'American Trading Company',
      email: 'john.smith@americantc.com',
      phone: '+1-555-123-4567',
      country: '美国',
      address: '123 Main St, New York, NY 10001',
      currency: 'USD',
      language: 'en',
    },
  ];

  const createdCustomers = [];
  for (const customer of customers) {
    const createdCustomer = await prisma.customer.create({
      data: customer,
    });
    createdCustomers.push(createdCustomer);
    console.log(`创建客户: ${createdCustomer.company}`);
  }

  // 5. 创建客户联系人
  const customerContacts = [
    {
      customerId: createdCustomers[0].id,
      firstName: '张',
      lastName: '经理',
      email: 'manager@beijingtech.com',
      phone: '010-12345679',
      position: '采购经理',
      isPrimary: true,
    },
    {
      customerId: createdCustomers[1].id,
      firstName: '李',
      lastName: '主管',
      email: 'supervisor@shanghaitrading.com',
      phone: '021-87654322',
      position: '外贸主管',
      isPrimary: true,
    },
    {
      customerId: createdCustomers[2].id,
      firstName: 'John',
      lastName: 'Smith',
      email: 'john.smith@americantc.com',
      phone: '+1-555-123-4568',
      position: 'Purchasing Manager',
      isPrimary: true,
    },
  ];

  for (const contact of customerContacts) {
    const createdContact = await prisma.customerContact.create({
      data: contact,
    });
    console.log(`创建客户联系人: ${createdContact.firstName} ${createdContact.lastName}`);
  }

  // 6. 创建出口方信息
  const exporterInfos = [
    {
      companyName: '上海国际贸易有限公司',
      companyNameEn: 'Shanghai International Trading Co., Ltd.',
      companyAddress: '上海市浦东新区陆家嘴金融贸易区世纪大道1001号',
      companyAddressEn: '1001 Century Avenue, Lujiazui Financial & Trading Zone, Pudong New District, Shanghai',
      contactPerson: '李经理',
      contactPersonEn: 'Manager Li',
      phoneNumber: '021-12345678',
      contactMobile: '13800138001',
      email: 'info@shanghaitrading.com',
      customsCode: '3101234567890',
      aeoCertification: 'AEO高级认证企业',
      isActive: true,
    },
    {
      companyName: '深圳出口贸易公司',
      companyNameEn: 'Shenzhen Export Trading Company',
      companyAddress: '深圳市福田区华强北路1008号',
      companyAddressEn: '1008 Huaqiang North Road, Futian District, Shenzhen',
      contactPerson: '王主管',
      contactPersonEn: 'Supervisor Wang',
      phoneNumber: '0755-87654321',
      contactMobile: '13800138002',
      email: 'export@shenzhenexport.com',
      customsCode: '4403123456789',
      aeoCertification: 'AEO一般认证企业',
      isActive: true,
    },
  ];

  for (const exporter of exporterInfos) {
    const createdExporter = await prisma.exporterInfo.create({
      data: exporter,
    });
    console.log(`创建出口方信息: ${createdExporter.companyName}`);
  }

  // 7. 创建付款条件
  const paymentTerms = [
    {
      name: '30%预付，70%见提单副本',
      name_en: '30% Advance, 70% against copy of B/L',
      abbreviation: '30/70',
      description: '30%预付款，70%见提单副本付款',
      description_en: '30% advance payment, 70% against copy of bill of lading',
      isActive: true,
    },
    {
      name: '100%见提单副本',
      name_en: '100% against copy of B/L',
      abbreviation: '100%B/L',
      description: '100%见提单副本付款',
      description_en: '100% payment against copy of bill of lading',
      isActive: true,
    },
    {
      name: '信用证付款',
      name_en: 'Letter of Credit',
      abbreviation: 'L/C',
      description: '通过信用证付款',
      description_en: 'Payment via Letter of Credit',
      isActive: true,
    },
  ];

  for (const term of paymentTerms) {
    const createdTerm = await prisma.paymentTerm.create({
      data: term,
    });
    console.log(`创建付款条件: ${createdTerm.name}`);
  }

  // 8. 创建装运港
  const originPorts = [
    {
      name: '上海港',
      name_en: 'Port of Shanghai',
      code: 'SHANGHAI',
      city: '上海',
      province: '上海',
      isActive: true,
      isCommon: true,
    },
    {
      name: '深圳港',
      name_en: 'Port of Shenzhen',
      code: 'SHENZHEN',
      city: '深圳',
      province: '广东',
      isActive: true,
      isCommon: true,
    },
    {
      name: '宁波港',
      name_en: 'Port of Ningbo',
      code: 'NINGBO',
      city: '宁波',
      province: '浙江',
      isActive: true,
      isCommon: true,
    },
  ];

  for (const port of originPorts) {
    const createdPort = await prisma.originPort.create({
      data: port,
    });
    console.log(`创建装运港: ${createdPort.name}`);
  }

  // 9. 创建目的港
  const destinationPorts = [
    {
      name: '洛杉矶港',
      name_en: 'Port of Los Angeles',
      code: 'LOS_ANGELES',
      city: '洛杉矶',
      country: '美国',
      isActive: true,
      isCommon: true,
    },
    {
      name: '鹿特丹港',
      name_en: 'Port of Rotterdam',
      code: 'ROTTERDAM',
      city: '鹿特丹',
      country: '荷兰',
      isActive: true,
      isCommon: true,
    },
    {
      name: '新加坡港',
      name_en: 'Port of Singapore',
      code: 'SINGAPORE',
      city: '新加坡',
      country: '新加坡',
      isActive: true,
      isCommon: true,
    },
  ];

  for (const port of destinationPorts) {
    const createdPort = await prisma.destinationPort.create({
      data: port,
    });
    console.log(`创建目的港: ${createdPort.name}`);
  }

  // 10. 创建运输方式
  const shippingMethods = [
    {
      name: '海运',
      name_en: 'Sea Freight',
      description: '海上运输',
      description_en: 'Maritime transportation',
      isActive: true,
    },
    {
      name: '空运',
      name_en: 'Air Freight',
      description: '航空运输',
      description_en: 'Air transportation',
      isActive: true,
    },
    {
      name: '陆运',
      name_en: 'Land Transportation',
      description: '公路运输',
      description_en: 'Road transportation',
      isActive: true,
    },
  ];

  for (const method of shippingMethods) {
    const createdMethod = await prisma.shippingMethod.create({
      data: method,
    });
    console.log(`创建运输方式: ${createdMethod.name}`);
  }

  // 11. 创建交货条件
  const deliveryTerms = [
    {
      name: '工厂交货',
      name_en: 'EXW (Ex Works)',
      description: '在供应商工厂交货',
      description_en: 'Delivery at supplier factory',
      isActive: true,
    },
    {
      name: '港口交货',
      name_en: 'Port Delivery',
      description: '在装运港交货',
      description_en: 'Delivery at port of shipment',
      isActive: true,
    },
    {
      name: '门到门',
      name_en: 'Door to Door',
      description: '从供应商工厂到客户指定地点',
      description_en: 'From supplier factory to customer specified location',
      isActive: true,
    },
  ];

  for (const term of deliveryTerms) {
    const createdTerm = await prisma.deliveryTerm.create({
      data: term,
    });
    console.log(`创建交货条件: ${createdTerm.name}`);
  }

  // 12. 创建银行信息
  const bankInfos = [
    {
      name: '中国银行上海分行',
      name_en: 'Bank of China Shanghai Branch',
      address: '上海市浦东新区陆家嘴环路123号',
      address_en: '123 Lujiazui Ring Road, Pudong New District, Shanghai',
      swiftCode: 'BKCHCNBJ',
      beneficiaryName: '上海国际贸易有限公司',
      beneficiaryName_en: 'Shanghai International Trading Co., Ltd.',
      accountNumber: '1234567890123456',
      phoneNumber: '021-12345678',
      beneficiaryAddress: '上海市浦东新区世纪大道1001号',
      beneficiaryAddress_en: '1001 Century Avenue, Pudong New District, Shanghai',
      isActive: true,
    },
    {
      name: '工商银行深圳支行',
      name_en: 'ICBC Shenzhen Branch',
      address: '深圳市福田区华强北路456号',
      address_en: '456 Huaqiang North Road, Futian District, Shenzhen',
      swiftCode: 'ICBKCNBJ',
      beneficiaryName: '深圳出口贸易公司',
      beneficiaryName_en: 'Shenzhen Export Trading Company',
      accountNumber: '6543210987654321',
      phoneNumber: '0755-87654321',
      beneficiaryAddress: '深圳市福田区华强北路1008号',
      beneficiaryAddress_en: '1008 Huaqiang North Road, Futian District, Shenzhen',
      isActive: true,
    },
  ];

  for (const bank of bankInfos) {
    const createdBank = await prisma.bankInfo.create({
      data: bank,
    });
    console.log(`创建银行信息: ${createdBank.name}`);
  }

  // 13. 创建PayPal配置
  const paypalConfigs = [
    {
      email: 'paypal@company.com',
      clientId: 'paypal_client_id',
      clientSecret: 'paypal_client_secret',
      isActive: true,
    },
  ];

  for (const paypal of paypalConfigs) {
    const createdPaypal = await prisma.paypalConfig.create({
      data: paypal,
    });
    console.log(`创建PayPal配置: ${createdPaypal.email}`);
  }

  // 14. 创建汇率
  const exchangeRates = [
    {
      fromCurrency: 'CNY',
      toCurrency: 'USD',
      rate: 0.14,
      source: 'manual',
      isActive: true,
    },
    {
      fromCurrency: 'USD',
      toCurrency: 'CNY',
      rate: 7.9,
      source: 'manual',
      isActive: true,
    },
  ];

  for (const rate of exchangeRates) {
    const createdRate = await prisma.exchangeRate.create({
      data: rate,
    });
    console.log(`创建汇率: ${createdRate.fromCurrency} -> ${createdRate.toCurrency}`);
  }

  console.log('数据初始化完成！');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });