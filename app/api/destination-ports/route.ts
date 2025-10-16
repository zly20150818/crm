import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// GET /api/destination-ports - 获取所有目的港
export async function GET() {
  try {
    const ports = await prisma.destinationPort.findMany({
      orderBy: [
        { isCommon: 'desc' }, // 常用的排在前面
        { name: 'asc' }
      ]
    })
    
    return NextResponse.json({ ports })
  } catch (error) {
    console.error('Error fetching destination ports:', error)
    return NextResponse.json(
      { error: 'Failed to fetch destination ports' },
      { status: 500 }
    )
  }
}

// POST /api/destination-ports - 创建新目的港
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, name_en, code, city, country, isActive, isCommon } = body

    // 验证必填字段
    if (!name) {
      return NextResponse.json(
        { error: '目的港中文名称是必填项' },
        { status: 400 }
      )
    }

    // 对于外贸应用，目的港应该包含国家信息
    if (!country) {
      return NextResponse.json(
        { error: '目的港国家是必填项' },
        { status: 400 }
      )
    }

    // 检查是否已存在同名港口
    const existingPort = await prisma.destinationPort.findFirst({
      where: { name }
    })

    if (existingPort) {
      return NextResponse.json(
        { error: '目的港中文名称已存在' },
        { status: 400 }
      )
    }

    // 如果提供了港口代码，检查是否已存在
    if (code) {
      const existingPortWithCode = await prisma.destinationPort.findUnique({
        where: { code }
      })

      if (existingPortWithCode) {
        return NextResponse.json(
          { error: '港口代码已存在' },
          { status: 400 }
        )
      }
    }

    const port = await prisma.destinationPort.create({
      data: {
        name,
        name_en: name_en || null,
        code: code || null,
        city: city || null,
        country: country || null,
        isActive: isActive !== undefined ? isActive : true,
        isCommon: isCommon !== undefined ? isCommon : false
      }
    })

    return NextResponse.json({ port }, { status: 201 })
  } catch (error) {
    console.error('Error creating destination port:', error)
    return NextResponse.json(
      { error: 'Failed to create destination port' },
      { status: 500 }
    )
  }
}

// PUT /api/destination-ports/{id} - 更新目的港
export async function PUT(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: '缺少目的港ID' },
        { status: 400 }
      )
    }

    const body = await request.json()
    const { name, name_en, code, city, country, isActive, isCommon } = body

    // 验证必填字段
    if (!name) {
      return NextResponse.json(
        { error: '目的港中文名称是必填项' },
        { status: 400 }
      )
    }

    // 对于外贸应用，目的港应该包含国家信息
    if (!country) {
      return NextResponse.json(
        { error: '目的港国家是必填项' },
        { status: 400 }
      )
    }

    // 如果名称更改，检查新名称是否已存在
    const existingPortByName = await prisma.destinationPort.findFirst({
      where: { 
        name,
        NOT: { id }
      }
    })

    if (existingPortByName) {
      return NextResponse.json(
        { error: '目的港中文名称已存在' },
        { status: 400 }
      )
    }

    // 如果提供了港口代码，检查是否已存在
    if (code) {
      const existingPortByCode = await prisma.destinationPort.findUnique({
        where: { code }
      })

      if (existingPortByCode && existingPortByCode.id !== id) {
        return NextResponse.json(
          { error: '港口代码已存在' },
          { status: 400 }
        )
      }
    }

    const port = await prisma.destinationPort.update({
      where: { id },
      data: {
        name,
        name_en: name_en || null,
        code: code || null,
        city: city || null,
        country: country || null,
        isActive: isActive !== undefined ? isActive : true,
        isCommon: isCommon !== undefined ? isCommon : false
      }
    })

    return NextResponse.json({ port })
  } catch (error) {
    console.error('Error updating destination port:', error)
    return NextResponse.json(
      { error: 'Failed to update destination port' },
      { status: 500 }
    )
  }
}

// DELETE /api/destination-ports/{id} - 删除目的港
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: '缺少目的港ID' },
        { status: 400 }
      )
    }

    // 检查是否有报价正在使用这个目的港
    const quotationCount = await prisma.quotation.count({
      where: {
        destinationPortId: id
      }
    })

    if (quotationCount > 0) {
      return NextResponse.json(
        { error: '无法删除正在使用的目的港' },
        { status: 400 }
      )
    }

    await prisma.destinationPort.delete({
      where: { id }
    })

    return NextResponse.json({ message: '目的港删除成功' })
  } catch (error) {
    console.error('Error deleting destination port:', error)
    return NextResponse.json(
      { error: 'Failed to delete destination port' },
      { status: 500 }
    )
  }
}