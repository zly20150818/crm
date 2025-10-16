import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkSpecificProduct() {
  try {
    // 检查ID为1的产品
    const product = await prisma.product.findUnique({
      where: {
        id: '1'
      },
      include: {
        category: true
      }
    });
    
    if (product) {
      console.log('Product with ID 1:');
      console.log(`ID: ${product.id}`);
      console.log(`Name CN: ${product.name_cn}`);
      console.log(`Name EN: ${product.name_en}`);
      console.log(`SKU: ${product.sku}`);
      console.log(`Unit Price: ${product.unitPrice}`);
      console.log(`Category: ${product.category?.name_cn || 'No category'}`);
      console.log(`Is Active: ${product.isActive}`);
      console.log(`Created At: ${product.createdAt}`);
      console.log(`Updated At: ${product.updatedAt}`);
    } else {
      console.log('Product with ID 1 not found');
    }
    
    // 检查另一个有价格的产品
    const productWithPrice = await prisma.product.findFirst({
      where: {
        unitPrice: {
          gt: 0
        }
      },
      include: {
        category: true
      }
    });
    
    if (productWithPrice) {
      console.log('\nProduct with price:');
      console.log(`ID: ${productWithPrice.id}`);
      console.log(`Name CN: ${productWithPrice.name_cn}`);
      console.log(`Name EN: ${productWithPrice.name_en}`);
      console.log(`SKU: ${productWithPrice.sku}`);
      console.log(`Unit Price: ${productWithPrice.unitPrice}`);
      console.log(`Category: ${productWithPrice.category?.name_cn || 'No category'}`);
      console.log(`Is Active: ${productWithPrice.isActive}`);
      console.log(`Created At: ${productWithPrice.createdAt}`);
      console.log(`Updated At: ${productWithPrice.updatedAt}`);
    } else {
      console.log('\nNo product with price found');
    }
  } catch (error) {
    console.error('Error fetching product:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkSpecificProduct();