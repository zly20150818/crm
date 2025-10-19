"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  BarChart3,
  Users,
  Shield,
  UserPlus,
  Wallet,
  ShoppingCart,
  Package,
  CreditCard,
  AlertTriangle,
  FileCheck,
  TrendingUp,
  Activity,
  Settings,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Building2,
  Bot,
  Truck,
  Database,
  Package as PackageIcon,
  PanelLeft,
  PanelRight,
  Percent
} from "lucide-react"
import { useState } from "react"

const menuItems = [
  {
    title: "仪表板",
    href: "/dashboard",
    icon: BarChart3,
  },
  {
    title: "用户管理",
    href: "/users",
    icon: Users,
  },
  {
    title: "权限管理",
    href: "/permissions",
    icon: Shield,
  },
  {
    title: "客户管理",
    href: "/customers",
    icon: UserPlus,
  },
  {
    title: "产品管理",
    href: "/products",
    icon: Package,
  },
  {
    title: "分类管理",
    href: "/categories",
    icon: Package,
  },
  {
    title: "订单管理",
    href: "/orders",
    icon: ShoppingCart,
  },
  {
    title: "报价管理",
    href: "/quotations",
    icon: Wallet,
  },
  {
    title: "工作流",
    href: "/workflow",
    icon: Activity,
  },
  {
    title: "工作流模板",
    href: "/workflow/templates",
    icon: Settings,
  },
  {
    title: "文档管理",
    href: "/documents",
    icon: FileCheck,
  },
  {
    title: "AI助手",
    href: "/ai-assistant",
    icon: Bot,
  },
  {
    title: "报表分析",
    href: "/reports",
    icon: TrendingUp,
  },
  {
    title: "配置",
    href: "/settings/config",
    icon: Settings,
    children: [
      {
        title: "付款条件",
        href: "/settings/payment-terms",
        icon: CreditCard,
      },
      {
        title: "装运港",
        href: "/settings/origin-ports",
        icon: Database,
      },
      {
        title: "目的港",
        href: "/settings/destination-ports",
        icon: Database,
      },
      {
        title: "运输方式",
        href: "/settings/shipping-methods",
        icon: Truck,
      },
      {
        title: "交货条件",
        href: "/settings/delivery-terms",
        icon: PackageIcon,
      },
      {
        title: "银行信息",
        href: "/settings/bank-info",
        icon: CreditCard,
      },
      {
        title: "PayPal配置",
        href: "/settings/paypal",
        icon: CreditCard,
      },
      {
        title: "出口方信息",
        href: "/settings/exporter-info",
        icon: Building2,
      },
      {
        title: "汇率管理",
        href: "/settings/exchange-rates",
        icon: TrendingUp,
      },
    ]
  },
  {
    title: "系统设置",
    href: "/settings",
    icon: Settings,
    children: [
      {
        title: "付款条件",
        href: "/settings/payment-terms",
        icon: CreditCard,
      },
      {
        title: "装运港",
        href: "/settings/origin-ports",
        icon: Database,
      },
      {
        title: "目的港",
        href: "/settings/destination-ports",
        icon: Database,
      },
      {
        title: "运输方式",
        href: "/settings/shipping-methods",
        icon: Truck,
      },
      {
        title: "交货条件",
        href: "/settings/delivery-terms",
        icon: PackageIcon,
      },
      {
        title: "银行信息",
        href: "/settings/bank-info",
        icon: CreditCard,
      },
      {
        title: "PayPal配置",
        href: "/settings/paypal",
        icon: CreditCard,
      },
      {
        title: "出口方信息",
        href: "/settings/exporter-info",
        icon: Building2,
      },
      {
        title: "汇率管理",
        href: "/settings/exchange-rates",
        icon: TrendingUp,
      },
      {
        title: "利润率配置",
        href: "/settings/profit-rates",
        icon: Percent,
      },
    ]
  },

]

interface SidebarProps {
  collapsed: boolean
  onToggle: () => void
}

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const pathname = usePathname()
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({})
  
  const toggleMenu = (title: string) => {
    setOpenMenus(prev => ({
      ...prev,
      [title]: !prev[title]
    }))
  }

  return (
    <div
      className={cn(
        "relative flex flex-col h-full bg-card border-r transition-all duration-300",
        collapsed ? "w-16" : "w-64",
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        {!collapsed && (
          <div className="flex items-center space-x-2">
            <Building2 className="h-8 w-8 text-primary" />
            <span className="font-bold text-lg">FinCRM</span>
          </div>
        )}
        <Button variant="ghost" size="icon" onClick={onToggle} className="h-8 w-8">
          {collapsed ? <PanelRight className="h-4 w-4" /> : <PanelLeft className="h-4 w-4" />}
        </Button>
      </div>

      {/* Navigation */}
      <ScrollArea className="flex-1 px-2 py-4">
        <nav className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href
            const hasChildren = item.children && item.children.length > 0
            
            return (
              <div key={item.href}>
                <Link href={item.href}>
                  <Button
                    variant={isActive && !hasChildren ? "secondary" : "ghost"}
                    className={cn("w-full justify-start", collapsed ? "px-2" : "px-3", isActive && !hasChildren && "bg-secondary")}
                    onClick={() => hasChildren && toggleMenu(item.title)}
                  >
                    <Icon className="h-4 w-4" />
                    {!collapsed && (
                      <span className="ml-3">{item.title}</span>
                    )}
                  </Button>
                </Link>
                
                {/* 子菜单 */}
                {hasChildren && !collapsed && openMenus[item.title] && (
                  <div className="ml-8 mt-1 space-y-1">
                    {item.children?.map((child) => {
                      const ChildIcon = child.icon
                      const isChildActive = pathname === child.href
                      
                      return (
                        <Link key={child.href} href={child.href}>
                          <Button
                            variant={isChildActive ? "secondary" : "ghost"}
                            className={cn("w-full justify-start px-3", isChildActive && "bg-secondary")}
                          >
                            <ChildIcon className="h-4 w-4" />
                            <span className="ml-3">{child.title}</span>
                          </Button>
                        </Link>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </nav>
      </ScrollArea>
    </div>
  )
}