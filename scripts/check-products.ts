import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkProducts() {
  try {
    const products = await prisma.product.findMany({
      take: 5,
      include: {
        category: true
      }
    });
    
    console.log('Products:');
    products.forEach(product => {
      console.log(`ID: ${product.id}`);
      console.log(`Name CN: ${product.name_cn}`);
      console.log(`Name EN: ${product.name_en}`);
      console.log(`SKU: ${product.sku}`);
      console.log(`Unit Price: ${product.unitPrice}`);
      console.log(`Category: ${product.category?.name_cn || 'No category'}`);
      console.log('---');
    });
  } catch (error) {
    console.error('Error fetching products:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkProducts();