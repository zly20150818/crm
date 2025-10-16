import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

const prisma = new PrismaClient();

// POST /api/customers/:id/images - 上传客户图片（只支持公司logo）
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: customerId } = await params;
    
    // 检查客户是否存在
    const customer = await prisma.customer.findUnique({
      where: { id: customerId }
    });
    
    if (!customer) {
      return NextResponse.json(
        { error: '客户不存在' },
        { status: 404 }
      );
    }
    
    // 获取上传的文件
    const formData = await request.formData();
    const image = formData.get('image') as File;
    const imageType = formData.get('type') as string; // 只支持 'companyLogo'
    
    if (!image) {
      return NextResponse.json(
        { error: '请提供图片文件' },
        { status: 400 }
      );
    }
    
    // 只支持公司Logo上传
    if (imageType !== 'companyLogo') {
      return NextResponse.json(
        { error: '只支持公司Logo上传' },
        { status: 400 }
      );
    }
    
    // 确保上传目录存在
    const uploadDir = join(process.cwd(), 'public', 'uploads', 'customers');
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true });
    }
    
    // 生成唯一的文件名
    const fileExtension = image.name.split('.').pop();
    const fileName = `${customerId}-${imageType}-${Date.now()}.${fileExtension}`;
    const filePath = join(uploadDir, fileName);
    
    // 将文件写入磁盘
    const bytes = await image.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await writeFile(filePath, buffer);
    
    // 生成可访问的URL
    const imageUrl = `/uploads/customers/${fileName}`;
    
    // 更新客户记录
    const updatedCustomer = await prisma.customer.update({
      where: { id: customerId },
      data: { 
        companyLogo: imageUrl 
      } as any
    });
    
    return NextResponse.json({ 
      message: '图片上传成功', 
      imageUrl: imageUrl,
      customer: {
        id: updatedCustomer.id,
        name: updatedCustomer.name,
        companyLogo: imageUrl
      }
    });
  } catch (error) {
    console.error('上传图片时出错:', error);
    return NextResponse.json(
      { error: '上传图片失败' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}

// DELETE /api/customers/:id/images - 删除客户图片（只支持公司logo）
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: customerId } = await params;
    const { imageType } = await request.json(); // 只支持 'companyLogo'
    
    // 检查客户是否存在
    const customer = await prisma.customer.findUnique({
      where: { id: customerId }
    });
    
    if (!customer) {
      return NextResponse.json(
        { error: '客户不存在' },
        { status: 404 }
      );
    }
    
    // 只支持公司Logo删除
    if (imageType !== 'companyLogo') {
      return NextResponse.json(
        { error: '只支持公司Logo删除' },
        { status: 400 }
      );
    }
    
    // 更新客户记录，将对应字段设为null
    const updatedCustomer = await prisma.customer.update({
      where: { id: customerId },
      data: { 
        companyLogo: null
      } as any
    });
    
    return NextResponse.json({ 
      message: '图片删除成功',
      customer: {
        id: updatedCustomer.id,
        name: updatedCustomer.name,
        companyLogo: null
      }
    });
  } catch (error) {
    console.error('删除图片时出错:', error);
    return NextResponse.json(
      { error: '删除图片失败' },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}