"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { MainLayout } from "@/components/layout/main-layout"
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LineChart,
  Line,
} from "recharts"
import { AlertTriangle, TrendingDown, Shield, Activity, Users, DollarSign } from "lucide-react"

const riskMetrics = [
  { name: "市场风险", value: 65, color: "#ef4444", status: "高" },
  { name: "信用风险", value: 35, color: "#f59e0b", status: "中" },
  { name: "操作风险", value: 25, color: "#10b981", status: "低" },
  { name: "流动性风险", value: 45, color: "#3b82f6", status: "中" },
]

const riskTrend = [
  { month: "1月", overall: 45, market: 50, credit: 30, operational: 20 },
  { month: "2月", overall: 52, market: 58, credit: 35, operational: 25 },
  { month: "3月", overall: 48, market: 55, credit: 32, operational: 22 },
  { month: "4月", overall: 61, market: 68, credit: 45, operational: 30 },
  { month: "5月", overall: 55, market: 62, credit: 40, operational: 28 },
  { month: "6月", overall: 58, market: 65, credit: 42, operational: 32 },
]

const highRiskClients = [
  {
    id: 1,
    name: "TechCorp Inc.",
    riskScore: 85,
    exposure: 2500000,
    category: "高",
    lastReview: "2024-01-10",
    alerts: 3,
    portfolio: "激进增长型",
  },
  {
    id: 2,
    name: "Innovation Partners",
    riskScore: 78,
    exposure: 1800000,
    category: "高-中",
    lastReview: "2024-01-12",
    alerts: 2,
    portfolio: "科技聚焦型",
  },
  {
    id: 3,
    name: "Global Ventures",
    riskScore: 72,
    exposure: 3200000,
    category: "中-高",
    lastReview: "2024-01-08",
    alerts: 4,
    portfolio: "多元化",
  },
  {
    id: 4,
    name: "StartupXYZ",
    riskScore: 68,
    exposure: 950000,
    category: "中-高",
    lastReview: "2024-01-15",
    alerts: 1,
    portfolio: "新兴市场",
  },
]

const riskAlerts = [
  {
    id: 1,
    type: "市场风险",
    severity: "紧急",
    client: "TechCorp Inc.",
    description: "投资组合在单一行业的集中度超过15%",
    date: "2024-01-15",
    status: "未解决",
  },
  {
    id: 2,
    type: "信用风险",
    severity: "高",
    client: "Global Ventures",
    description: "信用评级被下调",
    date: "2024-01-14",
    status: "审查中",
  },
  {
    id: 3,
    type: "流动性风险",
    severity: "中",
    client: "Innovation Partners",
    description: "低流动性资产超过阈值",
    date: "2024-01-13",
    status: "监控中",
  },
  {
    id: 4,
    type: "操作风险",
    severity: "低",
    client: "StartupXYZ",
    description: "近期交易的文档不完整",
    date: "2024-01-12",
    status: "已解决",
  },
]

const severityColors = {
  紧急: "bg-red-100 text-red-800",
  高: "bg-orange-100 text-orange-800",
  中: "bg-yellow-100 text-yellow-800",
  低: "bg-green-100 text-green-800",
}

const statusColors = {
  未解决: "bg-red-100 text-red-800",
  "审查中": "bg-yellow-100 text-yellow-800",
  "监控中": "bg-blue-100 text-blue-800",
  "已解决": "bg-green-100 text-green-800",
}

export default function RiskPage() {
  

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">风险管理</h1>
            <p className="text-muted-foreground">风险监控与预警</p>
          </div>
          <div className="flex space-x-2">
            <Button variant="outline">风险报告</Button>
            <Button>风险评估</Button>
          </div>
        </div>

        {/* Risk Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">整体风险评分</CardTitle>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">58</div>
              <div className="flex items-center text-xs text-red-600">
                <TrendingDown className="h-3 w-3 mr-1" />
                比上月+3
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">高风险客户</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{highRiskClients.filter((c) => c.category === "高").length}</div>
              <p className="text-xs text-muted-foreground">需要关注</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">总敞口</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                ${(highRiskClients.reduce((sum, c) => sum + c.exposure, 0) / 1000000).toFixed(1)}M
              </div>
              <p className="text-xs text-muted-foreground">高风险敞口</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">活跃警报</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{riskAlerts.filter((a) => a.status !== "已解决").length}</div>
              <p className="text-xs text-muted-foreground">待解决</p>
            </CardContent>
          </Card>
        </div>

        {/* Risk Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Risk Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>风险分布</CardTitle>
              <CardDescription>按类别划分的当前风险水平</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={riskMetrics}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={120}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {riskMetrics.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="grid grid-cols-2 gap-2 mt-4">
                {riskMetrics.map((item, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-sm">{item.name}</span>
                    </div>
                    <Badge
                      variant={
                        item.status === "高" ? "destructive" : item.status === "中" ? "secondary" : "default"
                      }
                    >
                      {item.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Risk Trend */}
          <Card>
            <CardHeader>
              <CardTitle>风险趋势</CardTitle>
              <CardDescription>风险评分随时间的演变</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={riskTrend}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="overall" stroke="#ef4444" strokeWidth={2} name="整体" />
                  <Line type="monotone" dataKey="market" stroke="#3b82f6" strokeWidth={2} name="市场" />
                  <Line type="monotone" dataKey="credit" stroke="#f59e0b" strokeWidth={2} name="信用" />
                  <Line type="monotone" dataKey="operational" stroke="#10b981" strokeWidth={2} name="操作" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* High Risk Clients */}
        <Card>
          <CardHeader>
            <CardTitle>高风险客户</CardTitle>
            <CardDescription>需要加强监控的客户</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>客户</TableHead>
                  <TableHead>风险评分</TableHead>
                  <TableHead>敞口</TableHead>
                  <TableHead>类别</TableHead>
                  <TableHead>投资组合</TableHead>
                  <TableHead>警报</TableHead>
                  <TableHead>上次审查</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {highRiskClients.map((client) => (
                  <TableRow key={client.id}>
                    <TableCell>
                      <span className="font-medium">{client.name}</span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Progress value={client.riskScore} className="w-16 h-2" />
                        <span className="text-sm font-medium">{client.riskScore}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="font-medium">${client.exposure.toLocaleString()}</span>
                    </TableCell>
                    <TableCell>
                      <Badge variant={client.category === "高" ? "destructive" : "secondary"}>
                        {client.category}
                      </Badge>
                    </TableCell>
                    <TableCell>{client.portfolio}</TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <AlertTriangle className="h-4 w-4 text-red-500" />
                        <span className="font-medium">{client.alerts}</span>
                      </div>
                    </TableCell>
                    <TableCell>{client.lastReview}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end space-x-2">
                        <Button variant="ghost" size="sm">
                          审查
                        </Button>
                        <Button variant="ghost" size="sm">
                          缓释
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Risk Alerts */}
        <Card>
          <CardHeader>
            <CardTitle>风险警报</CardTitle>
            <CardDescription>活跃的风险监控警报</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>类型</TableHead>
                  <TableHead>严重性</TableHead>
                  <TableHead>客户</TableHead>
                  <TableHead>描述</TableHead>
                  <TableHead>日期</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {riskAlerts.map((alert) => (
                  <TableRow key={alert.id}>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Activity className="h-4 w-4 text-muted-foreground" />
                        <span>{alert.type}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={severityColors[alert.severity as keyof typeof severityColors]}>
                        {alert.severity}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="font-medium">{alert.client}</span>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm">{alert.description}</span>
                    </TableCell>
                    <TableCell>{alert.date}</TableCell>
                    <TableCell>
                      <Badge className={statusColors[alert.status as keyof typeof statusColors]}>{alert.status}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end space-x-2">
                        <Button variant="ghost" size="sm">
                          查看
                        </Button>
                        {alert.status !== "已解决" && (
                          <Button variant="ghost" size="sm">
                            解决
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  )
}