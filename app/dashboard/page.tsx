"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { MainLayout } from "@/components/layout/main-layout"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"
import {
  DollarSign,
  Users,
  UserPlus,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react"

const revenueData = [
  { month: "Jan", revenue: 45000, target: 50000 },
  { month: "Feb", revenue: 52000, target: 55000 },
  { month: "Mar", revenue: 48000, target: 52000 },
  { month: "Apr", revenue: 61000, target: 58000 },
  { month: "May", revenue: 55000, target: 60000 },
  { month: "Jun", revenue: 67000, target: 65000 },
]

const clientData = [
  { name: "New Clients", value: 35, color: "#3b82f6" },
  { name: "Existing Clients", value: 45, color: "#10b981" },
  { name: "Inactive Clients", value: 20, color: "#f59e0b" },
]

const performanceData = [
  { name: "Alice Johnson", deals: 12, revenue: 145000, conversion: 85 },
  { name: "Bob Smith", deals: 8, revenue: 98000, conversion: 72 },
  { name: "Carol Davis", deals: 15, revenue: 187000, conversion: 91 },
  { name: "David Wilson", deals: 6, revenue: 76000, conversion: 68 },
]

const riskAlerts = [
  { id: 1, type: "High Risk", client: "TechCorp Inc.", amount: 250000, status: "urgent" },
  { id: 2, type: "Credit Risk", client: "Global Solutions", amount: 180000, status: "warning" },
  { id: 3, type: "Market Risk", client: "Innovation Ltd.", amount: 320000, status: "info" },
]

export default function DashboardPage() {
  

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">仪表板</h1>
          <div className="flex space-x-2">
            <Button variant="outline">导出报告</Button>
            <Button>生成报告</Button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">总收入</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">$2,847,392</div>
              <div className="flex items-center text-xs text-green-600">
                <ArrowUpRight className="h-3 w-3 mr-1" />
                较上月增长12.5%
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">活跃客户</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">1,247</div>
              <div className="flex items-center text-xs text-green-600">
                <ArrowUpRight className="h-3 w-3 mr-1" />
                较上月增长8.2%
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">新增线索</CardTitle>
              <UserPlus className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">89</div>
              <div className="flex items-center text-xs text-red-600">
                <ArrowDownRight className="h-3 w-3 mr-1" />
                较上月下降3.1%
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">转化率</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">73.2%</div>
              <div className="flex items-center text-xs text-green-600">
                <ArrowUpRight className="h-3 w-3 mr-1" />
                较上月增长5.4%
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Revenue Chart */}
          <Card>
            <CardHeader>
              <CardTitle>收入与目标</CardTitle>
              <CardDescription>月度收入表现与目标对比</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="revenue" fill="#3b82f6" name="收入" />
                  <Bar dataKey="target" fill="#e5e7eb" name="目标" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Client Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>客户分布</CardTitle>
              <CardDescription>客户组合细分</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={clientData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={120}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {clientData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex justify-center space-x-4 mt-4">
                {clientData.map((item, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-sm">{item.name}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tables and Lists */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Performers */}
          <Card>
            <CardHeader>
              <CardTitle>业绩排行榜</CardTitle>
              <CardDescription>本月销售团队表现</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {performanceData.map((performer, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                        <span className="text-sm font-medium">
                          {performer.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium">{performer.name}</p>
                        <p className="text-sm text-muted-foreground">完成{performer.deals}笔交易</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">${performer.revenue.toLocaleString()}</p>
                      <div className="flex items-center space-x-2">
                        <Progress value={performer.conversion} className="w-16 h-2" />
                        <span className="text-xs text-muted-foreground">{performer.conversion}%</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Risk Alerts */}
          <Card>
            <CardHeader>
              <CardTitle>风险警报</CardTitle>
              <CardDescription>风险监控告警</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {riskAlerts.map((alert) => (
                  <div key={alert.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <AlertTriangle
                        className={`h-5 w-5 ${
                          alert.status === "urgent"
                            ? "text-red-500"
                            : alert.status === "warning"
                              ? "text-yellow-500"
                              : "text-blue-500"
                        }`}
                      />
                      <div>
                        <p className="font-medium">{alert.type}</p>
                        <p className="text-sm text-muted-foreground">{alert.client}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">${alert.amount.toLocaleString()}</p>
                      <Badge
                        variant={
                          alert.status === "urgent"
                            ? "destructive"
                            : alert.status === "warning"
                              ? "secondary"
                              : "default"
                        }
                      >
                        {alert.status === "urgent" ? "紧急" : alert.status === "warning" ? "警告" : "信息"}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Compliance Status */}
        <Card>
          <CardHeader>
            <CardTitle>合规状态</CardTitle>
            <CardDescription>当前合规监控状态</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center space-x-3 p-4 border rounded-lg">
                <CheckCircle className="h-8 w-8 text-green-500" />
                <div>
                  <p className="font-medium">KYC 合规</p>
                  <p className="text-sm text-muted-foreground">98.5% 合规</p>
                  <Progress value={98.5} className="w-full h-2 mt-2" />
                </div>
              </div>
              <div className="flex items-center space-x-3 p-4 border rounded-lg">
                <Clock className="h-8 w-8 text-yellow-500" />
                <div>
                  <p className="font-medium">反洗钱筛查</p>
                  <p className="text-sm text-muted-foreground">3 个待审核</p>
                  <Progress value={85} className="w-full h-2 mt-2" />
                </div>
              </div>
              <div className="flex items-center space-x-3 p-4 border rounded-lg">
                <CheckCircle className="h-8 w-8 text-green-500" />
                <div>
                  <p className="font-medium">风险评估</p>
                  <p className="text-sm text-muted-foreground">全部最新</p>
                  <Progress value={100} className="w-full h-2 mt-2" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  )
}
