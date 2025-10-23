import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';
import { serializeArray, deserializeArray } from '@/lib/array-fields';

const prisma = new PrismaClient();

// POST /api/products/:id/images - 上传产品图片
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: productId } = await params;
    
    // 检查产品是否存在
    const product = await prisma.product.findUnique({
      where: { id: productId }
    });
    
    if (!product) {
      return NextResponse.json(
        { error: '产品不存在' },
        { status: 404 }
      );
    }
    
    // 获取上传的文件
    const formData = await request.formData();
    const images = formData.getAll('images') as File[];
    
    if (!images || images.length === 0) {
      return NextResponse.json(
        { error: '请提供至少一张图片' },
        { status: 400 }
      );
    }
    
    // 确保上传目录存在
    const uploadDir = join(process.cwd(), 'public', 'uploads', 'products');
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true });
    }
    
    // 处理图片上传
    const uploadedImageUrls: string[] = [];
    
    for (const image of images) {
      // 生成唯一的文件名
      const fileExtension = image.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 15)}.${fileExtension}`;
      const filePath = join(uploadDir, fileName);
      
      // 将文件写入磁盘
      const bytes = await image.arrayBuffer();
      const buffer = Buffer.from(bytes);
      await writeFile(filePath, buffer);
      
      // 生成可访问的URL
      const imageUrl = `/uploads/products/${fileName}`;
      uploadedImageUrls.push(imageUrl);
    }
    
    // 更新产品图片数组
    const currentImages = deserializeArray(product.images);
    const updatedImages = [...currentImages, ...uploadedImageUrls];
    const updatedProduct = await prisma.product.update({
      where: { id: productId },
      data: { images: serializeArray(updatedImages) }
    });
    
    return NextResponse.json({ 
      message: '图片上传成功', 
      images: deserializeArray(updatedProduct.images)
    });
  } catch (error) {
    console.error('上传图片时出错:', error);
    return NextResponse.json(
      { error: '上传图片失败' },
      { status: 500 }
    );
  }
}

// PUT /api/products/:id/images - 设置主图
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: productId } = await params;
    const { images } = await request.json();
    
    console.log('设置主图请求:', { productId, images });
    
    // 检查产品是否存在
    const product = await prisma.product.findUnique({
      where: { id: productId }
    });
    
    if (!product) {
      console.log('产品不存在:', productId);
      return NextResponse.json(
        { error: '产品不存在' },
        { status: 404 }
      );
    }
    
    // 验证图片数组
    if (!images || !Array.isArray(images)) {
      console.log('无效的图片数组:', images);
      return NextResponse.json(
        { error: '无效的图片数组' },
        { status: 400 }
      );
    }
    
    // 更新产品图片数组
    const updatedProduct = await prisma.product.update({
      where: { id: productId },
      data: { images: serializeArray(images) }
    });
    
    console.log('主图设置成功:', updatedProduct.images);
    
    return NextResponse.json({ 
      message: '主图设置成功', 
      images: deserializeArray(updatedProduct.images)
    });
  } catch (error) {
    console.error('设置主图时出错:', error);
    return NextResponse.json(
      { error: '设置主图失败' },
      { status: 500 }
    );
  }
}

// DELETE /api/products/:id/images/:index - 删除指定索引的图片
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; index: string }> }
) {
  try {
    // 正确解构params参数
    const resolvedParams = await params;
    const productId = resolvedParams.id;
    const imageIndex = parseInt(resolvedParams.index);
    
    console.log('删除图片请求:', { productId, imageIndex, params: resolvedParams });
    
    // 验证参数
    if (isNaN(imageIndex) || imageIndex < 0) {
      console.log('无效的图片索引:', resolvedParams.index);
      return NextResponse.json(
        { error: '无效的图片索引' },
        { status: 400 }
      );
    }
    
    // 检查产品是否存在
    const product = await prisma.product.findUnique({
      where: { id: productId }
    });
    
    if (!product) {
      console.log('产品不存在:', productId);
      return NextResponse.json(
        { error: '产品不存在' },
        { status: 404 }
      );
    }
    
    console.log('产品图片数组:', deserializeArray(product.images));
    console.log('图片索引:', imageIndex);
    const currentImages = deserializeArray(product.images);
    console.log('图片数组长度:', currentImages.length);
    
    // 检查图片索引是否有效
    if (!currentImages || imageIndex >= currentImages.length) {
      console.log('图片索引无效:', { imageIndex, imagesLength: currentImages.length });
      return NextResponse.json(
        { error: `图片索引无效: 索引${imageIndex}超出了图片数组范围${currentImages.length}` },
        { status: 400 }
      );
    }
    
    // 从数组中移除指定图片
    const updatedImages = [...currentImages];
    const [deletedImage] = updatedImages.splice(imageIndex, 1);
    
    console.log('删除的图片:', deletedImage);
    console.log('删除后的图片数组:', updatedImages);
    
    // 更新产品图片数组
    const updatedProduct = await prisma.product.update({
      where: { id: productId },
      data: { images: serializeArray(updatedImages) }
    });
    
    console.log('产品图片数组更新成功:', updatedProduct.images);
    
    return NextResponse.json({ 
      message: '图片删除成功', 
      images: deserializeArray(updatedProduct.images)
    });
  } catch (error) {
    console.error('删除图片时出错:', error);
    return NextResponse.json(
      { error: '删除图片失败' },
      { status: 500 }
    );
  }
}