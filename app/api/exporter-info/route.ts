import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// GET /api/exporter-info - 获取所有出口方信息
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')
  
  // 如果提供了ID，返回单个出口方信息
  if (id) {
    try {
      const exporter = await prisma.exporterInfo.findUnique({
        where: { id }
      })
      
      if (!exporter) {
        return NextResponse.json(
          { error: '未找到指定的出口方信息' },
          { status: 404 }
        )
      }
      
      return NextResponse.json({ exporter })
    } catch (error) {
      console.error('Error fetching exporter info:', error)
      return NextResponse.json(
        { error: 'Failed to fetch exporter info' },
        { status: 500 }
      )
    }
  }
  try {
    const exporters = await prisma.exporterInfo.findMany({
      orderBy: [
        { isActive: 'desc' },
        { companyName: 'asc' }
      ]
    })
    
    return NextResponse.json({ exporters })
  } catch (error) {
    console.error('Error fetching exporter info:', error)
    return NextResponse.json(
      { error: 'Failed to fetch exporter info' },
      { status: 500 }
    )
  }
}

// POST /api/exporter-info - 创建新出口方信息
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { 
      companyName, 
      companyNameEn,
      companyAddress, 
      companyAddressEn,
      contactPerson, 
      contactPersonEn,
      phoneNumber, 
      contactMobile,
      email, 
      customsCode, 
      aeoCertification, 
      latitude,
      longitude,
      isActive 
    } = body

    // 验证必填字段
    if (!companyName) {
      return NextResponse.json(
        { error: '公司名称是必填项' },
        { status: 400 }
      )
    }

    if (!companyAddress) {
      return NextResponse.json(
        { error: '公司地址是必填项' },
        { status: 400 }
      )
    }

    if (!contactPerson) {
      return NextResponse.json(
        { error: '联系人是必填项' },
        { status: 400 }
      )
    }

    if (!phoneNumber) {
      return NextResponse.json(
        { error: '电话是必填项' },
        { status: 400 }
      )
    }

    if (!email) {
      return NextResponse.json(
        { error: '邮箱是必填项' },
        { status: 400 }
      )
    }

    // 检查是否已存在同名公司
    const existingExporter = await prisma.exporterInfo.findUnique({
      where: { companyName }
    })

    if (existingExporter) {
      return NextResponse.json(
        { error: '该公司名称已存在' },
        { status: 400 }
      )
    }

    const exporter = await prisma.exporterInfo.create({
      data: {
        companyName,
        companyNameEn: companyNameEn || null,
        companyAddress,
        companyAddressEn: companyAddressEn || null,
        contactPerson,
        contactPersonEn: contactPersonEn || null,
        phoneNumber,
        contactMobile: contactMobile || null,
        email,
        customsCode: customsCode || null,
        aeoCertification: aeoCertification || null,
        latitude: latitude || null,
        longitude: longitude || null,
        isActive: isActive !== undefined ? isActive : true
      }
    })

    return NextResponse.json({ exporter }, { status: 201 })
  } catch (error) {
    console.error('Error creating exporter info:', error)
    return NextResponse.json(
      { error: 'Failed to create exporter info' },
      { status: 500 }
    )
  }
}

// PUT /api/exporter-info/{id} - 更新出口方信息
export async function PUT(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: '缺少出口方ID' },
        { status: 400 }
      )
    }

    const body = await request.json()
    const { 
      companyName, 
      companyNameEn,
      companyAddress, 
      companyAddressEn,
      contactPerson, 
      contactPersonEn,
      phoneNumber, 
      contactMobile,
      email, 
      customsCode, 
      aeoCertification, 
      latitude,
      longitude,
      isActive 
    } = body

    // 验证必填字段
    if (!companyName) {
      return NextResponse.json(
        { error: '公司名称是必填项' },
        { status: 400 }
      )
    }

    if (!companyAddress) {
      return NextResponse.json(
        { error: '公司地址是必填项' },
        { status: 400 }
      )
    }

    if (!contactPerson) {
      return NextResponse.json(
        { error: '联系人是必填项' },
        { status: 400 }
      )
    }

    if (!phoneNumber) {
      return NextResponse.json(
        { error: '电话是必填项' },
        { status: 400 }
      )
    }

    if (!email) {
      return NextResponse.json(
        { error: '邮箱是必填项' },
        { status: 400 }
      )
    }

    // 如果公司名称更改，检查新名称是否已存在
    const existingExporter = await prisma.exporterInfo.findUnique({
      where: { companyName }
    })

    if (existingExporter && existingExporter.id !== id) {
      return NextResponse.json(
        { error: '该公司名称已存在' },
        { status: 400 }
      )
    }

    const exporter = await prisma.exporterInfo.update({
      where: { id },
      data: {
        companyName,
        companyNameEn: companyNameEn || null,
        companyAddress,
        companyAddressEn: companyAddressEn || null,
        contactPerson,
        contactPersonEn: contactPersonEn || null,
        phoneNumber,
        contactMobile: contactMobile || null,
        email,
        customsCode: customsCode || null,
        aeoCertification: aeoCertification || null,
        latitude: latitude || null,
        longitude: longitude || null,
        isActive: isActive !== undefined ? isActive : true
      }
    })

    return NextResponse.json({ exporter })
  } catch (error) {
    console.error('Error updating exporter info:', error)
    return NextResponse.json(
      { error: 'Failed to update exporter info' },
      { status: 500 }
    )
  }
}

// DELETE /api/exporter-info/{id} - 删除出口方信息
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: '缺少出口方ID' },
        { status: 400 }
      )
    }

    // 检查是否有报价正在使用这个出口方信息
    const quotationCount = await prisma.quotation.count({
      where: {
        exporterInfoId: id
      }
    })

    if (quotationCount > 0) {
      return NextResponse.json(
        { error: '无法删除正在使用的出口方信息' },
        { status: 400 }
      )
    }

    await prisma.exporterInfo.delete({
      where: { id }
    })

    return NextResponse.json({ message: '出口方信息删除成功' })
  } catch (error) {
    console.error('Error deleting exporter info:', error)
    return NextResponse.json(
      { error: 'Failed to delete exporter info' },
      { status: 500 }
    )
  }
}