import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// GET /api/origin-ports - 获取所有装运港
export async function GET() {
  try {
    const ports = await prisma.originPort.findMany({
      orderBy: [
        { isCommon: 'desc' }, // 常用的排在前面
        { name: 'asc' }
      ]
    })
    
    return NextResponse.json({ ports })
  } catch (error) {
    console.error('Error fetching origin ports:', error)
    return NextResponse.json(
      { error: 'Failed to fetch origin ports' },
      { status: 500 }
    )
  }
}

// POST /api/origin-ports - 创建新装运港
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, name_en, code, city, province, isActive, isCommon } = body

    // 验证必填字段
    if (!name) {
      return NextResponse.json(
        { error: '装运港中文名称是必填项' },
        { status: 400 }
      )
    }

    // 检查是否已存在同名港口
    const existingPort = await prisma.originPort.findFirst({
      where: { name }
    })

    if (existingPort) {
      return NextResponse.json(
        { error: '装运港中文名称已存在' },
        { status: 400 }
      )
    }

    // 如果提供了港口代码，检查是否已存在
    if (code) {
      const existingPortWithCode = await prisma.originPort.findUnique({
        where: { code }
      })

      if (existingPortWithCode) {
        return NextResponse.json(
          { error: '港口代码已存在' },
          { status: 400 }
        )
      }
    }

    const port = await prisma.originPort.create({
      data: {
        name,
        name_en: name_en || null,
        code: code || null,
        city: city || null,
        province: province || null,
        isActive: isActive !== undefined ? isActive : true,
        isCommon: isCommon !== undefined ? isCommon : false
      }
    })

    return NextResponse.json({ port }, { status: 201 })
  } catch (error) {
    console.error('Error creating origin port:', error)
    return NextResponse.json(
      { error: 'Failed to create origin port' },
      { status: 500 }
    )
  }
}

// PUT /api/origin-ports/{id} - 更新装运港
export async function PUT(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: '缺少装运港ID' },
        { status: 400 }
      )
    }

    const body = await request.json()
    const { name, name_en, code, city, province, isActive, isCommon } = body

    // 验证必填字段
    if (!name) {
      return NextResponse.json(
        { error: '装运港中文名称是必填项' },
        { status: 400 }
      )
    }

    // 如果名称更改，检查新名称是否已存在
    const existingPortByName = await prisma.originPort.findFirst({
      where: { 
        name,
        NOT: { id }
      }
    })

    if (existingPortByName) {
      return NextResponse.json(
        { error: '装运港中文名称已存在' },
        { status: 400 }
      )
    }

    // 如果提供了港口代码，检查是否已存在
    if (code) {
      const existingPortByCode = await prisma.originPort.findUnique({
        where: { code }
      })

      if (existingPortByCode && existingPortByCode.id !== id) {
        return NextResponse.json(
          { error: '港口代码已存在' },
          { status: 400 }
        )
      }
    }

    const port = await prisma.originPort.update({
      where: { id },
      data: {
        name,
        name_en: name_en || null,
        code: code || null,
        city: city || null,
        province: province || null,
        isActive: isActive !== undefined ? isActive : true,
        isCommon: isCommon !== undefined ? isCommon : false
      }
    })

    return NextResponse.json({ port })
  } catch (error) {
    console.error('Error updating origin port:', error)
    return NextResponse.json(
      { error: 'Failed to update origin port' },
      { status: 500 }
    )
  }
}

// DELETE /api/origin-ports/{id} - 删除装运港
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: '缺少装运港ID' },
        { status: 400 }
      )
    }

    // 检查是否有报价正在使用这个装运港
    const quotationCount = await prisma.quotation.count({
      where: {
        originPortId: id
      }
    })

    if (quotationCount > 0) {
      return NextResponse.json(
        { error: '无法删除正在使用的装运港' },
        { status: 400 }
      )
    }

    await prisma.originPort.delete({
      where: { id }
    })

    return NextResponse.json({ message: '装运港删除成功' })
  } catch (error) {
    console.error('Error deleting origin port:', error)
    return NextResponse.json(
      { error: 'Failed to delete origin port' },
      { status: 500 }
    )
  }
}