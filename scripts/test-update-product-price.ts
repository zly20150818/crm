import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function testUpdateProductPrice() {
  try {
    // 更新ID为1的产品单价为100
    const updatedProduct = await prisma.product.update({
      where: {
        id: '1'
      },
      data: {
        unitPrice: 100
      }
    });
    
    console.log('Updated product:');
    console.log(`ID: ${updatedProduct.id}`);
    console.log(`Name: ${updatedProduct.name_cn}`);
    console.log(`SKU: ${updatedProduct.sku}`);
    console.log(`Unit Price: ${updatedProduct.unitPrice}`);
    
    // 再次查询确认
    const product = await prisma.product.findUnique({
      where: {
        id: '1'
      }
    });
    
    if (product) {
      console.log('\nConfirmed product:');
      console.log(`ID: ${product.id}`);
      console.log(`Name: ${product.name_cn}`);
      console.log(`SKU: ${product.sku}`);
      console.log(`Unit Price: ${product.unitPrice}`);
    } else {
      console.log('\nProduct not found after update');
    }
  } catch (error) {
    console.error('Error updating product price:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testUpdateProductPrice();