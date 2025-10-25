import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// GET /api/paypal-config - 获取PayPal配置
export async function GET() {
  try {
    // 获取PayPal配置（假设只有一个配置记录）
    const config = await prisma.paypalConfig.findFirst()
    
    return NextResponse.json({ config })
  } catch (error) {
    console.error('Error fetching PayPal config:', error)
    return NextResponse.json(
      { error: 'Failed to fetch PayPal config' },
      { status: 500 }
    )
  }
}

// POST /api/paypal-config - 创建PayPal配置
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email, isActive, clientId, clientSecret } = body

    // 验证必填字段
    if (!email) {
      return NextResponse.json(
        { error: 'PayPal邮箱是必填项' },
        { status: 400 }
      )
    }

    // 检查是否已存在配置
    const existingConfig = await prisma.paypalConfig.findFirst()
    
    if (existingConfig) {
      return NextResponse.json(
        { error: 'PayPal配置已存在，请使用PUT方法更新' },
        { status: 400 }
      )
    }

    const config = await prisma.paypalConfig.create({
      data: {
        email,
        isActive: isActive !== undefined ? isActive : false,
        clientId: clientId || '',
        clientSecret: clientSecret || ''
      }
    })

    return NextResponse.json({ config }, { status: 201 })
  } catch (error) {
    console.error('Error creating PayPal config:', error)
    return NextResponse.json(
      { error: 'Failed to create PayPal config' },
      { status: 500 }
    )
  }
}

// PUT /api/paypal-config/{id} - 更新PayPal配置
export async function PUT(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { error: '缺少配置ID' },
        { status: 400 }
      )
    }

    const body = await request.json()
    const { email, isActive, clientId, clientSecret } = body

    // 验证必填字段
    if (!email) {
      return NextResponse.json(
        { error: 'PayPal邮箱是必填项' },
        { status: 400 }
      )
    }

    const config = await prisma.paypalConfig.update({
      where: { id },
      data: {
        email,
        isActive: isActive !== undefined ? isActive : false,
        clientId: clientId || '',
        clientSecret: clientSecret || ''
      }
    })

    return NextResponse.json({ config })
  } catch (error) {
    console.error('Error updating PayPal config:', error)
    return NextResponse.json(
      { error: 'Failed to update PayPal config' },
      { status: 500 }
    )
  }
}