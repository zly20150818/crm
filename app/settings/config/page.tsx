"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { MainLayout } from "@/components/layout/main-layout"
import { 
  CreditCard, 
  Database, 
  Truck, 
  Package as PackageIcon,
  Building2,
  Percent
} from "lucide-react"
import { useRouter } from "next/navigation"

export default function ConfigPage() {
  const router = useRouter()

  const configItems = [
    {
      title: "付款条件",
      description: "管理报价和订单的付款条件",
      icon: CreditCard,
      path: "/settings/payment-terms"
    },
    {
      title: "装运港",
      description: "管理报价和订单的装运港信息",
      icon: Database,
      path: "/settings/origin-ports"
    },
    {
      title: "目的港",
      description: "管理报价和订单的目的港信息",
      icon: Database,
      path: "/settings/destination-ports"
    },
    {
      title: "运输方式",
      description: "管理报价和订单的运输方式",
      icon: Truck,
      path: "/settings/shipping-methods"
    },
    {
      title: "交货条件",
      description: "管理报价和订单的交货条件",
      icon: PackageIcon,
      path: "/settings/delivery-terms"
    },
    {
      title: "银行信息",
      description: "管理报价和订单的银行账户信息",
      icon: CreditCard,
      path: "/settings/bank-info"
    },
    {
      title: "PayPal配置",
      description: "配置PayPal支付信息",
      icon: CreditCard,
      path: "/settings/paypal"
    },
    {
      title: "出口方信息",
      description: "管理报价和订单的出口方信息",
      icon: Building2,
      path: "/settings/exporter-info"
    },
    {
      title: "利润率配置",
      description: "管理不同贸易术语的默认利润率",
      icon: Percent,
      path: "/settings/profit-rates"
    }
  ]

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">配置管理</h1>
            <p className="text-muted-foreground">管理系统基础配置信息</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {configItems.map((item, index) => {
            const Icon = item.icon
            return (
              <Card key={index} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Icon className="h-5 w-5 text-primary" />
                    <span>{item.title}</span>
                  </CardTitle>
                  <CardDescription>{item.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button 
                    onClick={() => router.push(item.path)}
                    variant="outline" 
                    className="w-full"
                  >
                    管理配置
                  </Button>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>
    </MainLayout>
  )
}