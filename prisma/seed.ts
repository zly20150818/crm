import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database for quotation workflow...')

  // 1) Users
  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: { email: 'admin@example.com', name: 'Admin', role: 'ADMIN' as any },
  })
  const sales = await prisma.user.upsert({
    where: { email: 'sales@example.com' },
    update: {},
    create: { email: 'sales@example.com', name: 'Sales', role: 'SALES' as any },
  })

  // 2) Ports
  const shanghai = await prisma.originPort.create({
    data: { name: 'Shanghai', country: 'CN', latitude: 31.2304, longitude: 121.4737 }
  })
  const ningbo = await prisma.originPort.create({
    data: { name: 'Ningbo', country: 'CN', latitude: 29.8683, longitude: 121.5440 }
  })
  const shenzhen = await prisma.originPort.create({
    data: { name: 'Shenzhen', country: 'CN', latitude: 22.5431, longitude: 114.0579 }
  })

  const losangeles = await prisma.destinationPort.create({
    data: { name: 'Los Angeles', country: 'US', latitude: 34.0522, longitude: -118.2437 }
  })
  const hamburg = await prisma.destinationPort.create({
    data: { name: 'Hamburg', country: 'DE', latitude: 53.5511, longitude: 9.9937 }
  })
  const rotterdam = await prisma.destinationPort.create({
    data: { name: 'Rotterdam', country: 'NL', latitude: 51.9244, longitude: 4.4777 }
  })

  // 3) Shipping Methods
  const sea = await prisma.shippingMethod.create({ data: { name: 'Sea Freight' }})
  const air = await prisma.shippingMethod.create({ data: { name: 'Air Freight' }})

  // 4) HS Code Tax Rates
  await prisma.hSCodeTaxRate.createMany({ data: [
    { hsCode: '61091000', description: 'T-shirts, knitted, of cotton', description_en: 'T-shirts', vatRate: 0.13, exportTaxRefundRate: 0.13, isActive: true },
    { hsCode: '62034200', description: 'Men\'s trousers of cotton', description_en: 'Jeans', vatRate: 0.13, exportTaxRefundRate: 0.09, isActive: true },
    { hsCode: '69111000', description: 'Tableware of ceramic', description_en: 'Ceramic tableware', vatRate: 0.13, exportTaxRefundRate: 0.09, isActive: true },
  ]})

  // 5) Domestic Cost Templates
  await prisma.domesticCostTemplate.createMany({ data: [
    { name: '标准模板', description: '适用于大多数出口业务', inlandFreight: 1000, customsClearance: 500, portCharges: 300, documentation: 100, inspection: 200, bankFees: 200, isDefault: true, isActive: true },
    { name: '小批量模板', description: '适用于小批量货物', inlandFreight: 500, customsClearance: 300, portCharges: 200, documentation: 50, inspection: 100, bankFees: 100, isDefault: false, isActive: true },
  ]})

  // 6) Service Providers and Contacts
  const sp_sf = await prisma.serviceProvider.create({ data: {
    type: 'LOGISTICS_DOMESTIC' as any,
    companyName: 'SF Express Logistics', shortName: 'SF', serviceScope: 'CN',
    rating: 4.8, responseTime: 15, reliability: 0.95, priceLevel: 'medium', isPreferred: true,
    contacts: { create: [
      { name: '张经理', mobile: '13800138000', email: 'zhang@sf.com', wechat: 'sf_zhang', isPrimary: true },
    ]}
  }})
  const sp_deppon = await prisma.serviceProvider.create({ data: {
    type: 'LOGISTICS_DOMESTIC' as any,
    companyName: 'Deppon Logistics', shortName: 'Deppon', serviceScope: 'CN',
    rating: 4.6, responseTime: 30, reliability: 0.9, priceLevel: 'low', isPreferred: false,
    contacts: { create: [ { name: '李经理', mobile: '13900139000', email: 'li@deppon.com', wechat: 'deppon_li', isPrimary: true } ]}
  }})
  const sp_coso = await prisma.serviceProvider.create({ data: {
    type: 'FREIGHT_FORWARDER' as any,
    companyName: 'COSCO Shipping', shortName: 'COSCO', serviceScope: 'Global',
    rating: 4.9, responseTime: 60, reliability: 0.96, priceLevel: 'high', isPreferred: true,
    contacts: { create: [ { name: '孙经理', mobile: '13700000000', email: 'sun@cosco.com', isPrimary: true } ]}
  }})
  const sp_maersk = await prisma.serviceProvider.create({ data: {
    type: 'FREIGHT_FORWARDER' as any,
    companyName: 'MAERSK', shortName: 'MAERSK', serviceScope: 'Global',
    rating: 4.8, responseTime: 60, reliability: 0.95, priceLevel: 'high', isPreferred: true,
    contacts: { create: [ { name: '陈经理', mobile: '13600000000', email: 'chen@maersk.com', isPrimary: true } ]}
  }})
  const sp_broker = await prisma.serviceProvider.create({ data: {
    type: 'CUSTOMS_BROKER' as any,
    companyName: 'Zhengxin Customs', shortName: 'Zhengxin', serviceScope: 'Shanghai',
    rating: 4.7, responseTime: 45, reliability: 0.93, priceLevel: 'medium', isPreferred: true,
    contacts: { create: [ { name: '赵经理', mobile: '13500000000', email: 'zhao@zhengxin.com', isPrimary: true } ]}
  }})
  const sp_insurance = await prisma.serviceProvider.create({ data: {
    type: 'INSURANCE_COMPANY' as any,
    companyName: 'PICC Insurance', shortName: 'PICC', serviceScope: 'CN',
    rating: 4.5, responseTime: 120, reliability: 0.9, priceLevel: 'medium', isPreferred: false,
    contacts: { create: [ { name: '王经理', mobile: '13400000000', email: 'wang@picc.com', isPrimary: true } ]}
  }})

  // 7) Example quotation (FOB Shanghai → Los Angeles)
  const quotation = await prisma.quotationTemplate.create({ data: {
    quotationNumber: 'Q20240001',
    customerId: 'customer_demo_001',
    tradeTerms: 'FOB' as any,
    originPortId: shanghai.id,
    destinationPortId: losangeles.id,
    shippingMethodId: sea.id,
    currency: 'USD',
    expiryDate: new Date(Date.now() + 30 * 24 * 3600 * 1000),
    targetProfitRate: 0.15,
    createdBy: sales.id,
    items: { create: [
      { productId: 'prod_001', productName: 'T-shirt', hsCode: '61091000', quantity: 5000, unitCostPrice: 25, costPriceType: 'INCLUDE_TAX', packagingCost: 1.5, weight: 0.2, volume: 0.001 },
      { productId: 'prod_002', productName: 'Jeans', hsCode: '62034200', quantity: 2000, unitCostPrice: 80, costPriceType: 'EXCLUDE_TAX', packagingCost: 2, weight: 0.5, volume: 0.002 },
    ]},
  }})

  // 8) Quotation Requests for FOB (no INTERNATIONAL_FREIGHT/INSURANCE at this stage)
  const cargoInfo = {
    products: [
      { name: 'T-shirt', quantity: 5000, unitWeight: 0.2, unitVolume: 0.001 },
      { name: 'Jeans', quantity: 2000, unitWeight: 0.5, unitVolume: 0.002 },
    ],
    totals: { weight: 2000, volume: 9 },
    route: { origin: 'Shanghai', destination: 'Los Angeles' },
  }
  const inquiryTextDomestic = `【运输询价】\n您好！请报价如下国内运输：\n总重：2000kg，总体积：9m³，路线：工厂→上海港。\n报价单号：Q20240001，谢谢！`
  const inquiryTextCustoms = `【报关询价】\n您好！请提供报关费用报价：FOB 上海出口至洛杉矶，产品：T恤、牛仔裤。\n报价单号：Q20240001，谢谢！`
  const inquiryTextPort = `【港杂费询价】\n您好！上海港装船相关港杂费报价。\n报价单号：Q20240001，谢谢！`

  await prisma.quotationRequest.createMany({ data: [
    { quotationId: quotation.id, itemType: 'INLAND_FREIGHT' as any, itemName: '国内运费（工厂→上海港）', serviceProviderId: sp_sf.id, cargoInfo: JSON.stringify(cargoInfo), inquiryTemplate: inquiryTextDomestic, status: 'PENDING' as any },
    { quotationId: quotation.id, itemType: 'CUSTOMS_CLEARANCE' as any, itemName: '报关费', serviceProviderId: sp_broker.id, cargoInfo: JSON.stringify(cargoInfo), inquiryTemplate: inquiryTextCustoms, status: 'PENDING' as any },
    { quotationId: quotation.id, itemType: 'PORT_CHARGES' as any, itemName: '港杂费', cargoInfo: JSON.stringify(cargoInfo), inquiryTemplate: inquiryTextPort, status: 'PENDING' as any },
  ]})

  console.log('Seeding completed.')
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })
