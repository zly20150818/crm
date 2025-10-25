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
import { TrendingUp, TrendingDown, DollarSign, PieChartIcon, BarChart3, Plus } from "lucide-react"

const assetData = [
  { name: "股票", value: 45, amount: 2250000, color: "#3b82f6" },
  { name: "债券", value: 25, amount: 1250000, color: "#10b981" },
  { name: "房地产", value: 15, amount: 750000, color: "#f59e0b" },
  { name: "大宗商品", value: 10, amount: 500000, color: "#ef4444" },
  { name: "现金", value: 5, amount: 250000, color: "#8b5cf6" },
]

const portfolioPerformance = [
  { month: "1月", value: 4800000, benchmark: 4750000 },
  { month: "2月", value: 4950000, benchmark: 4800000 },
  { month: "3月", value: 4850000, benchmark: 4820000 },
  { month: "4月", value: 5100000, benchmark: 4900000 },
  { month: "5月", value: 5250000, benchmark: 5000000 },
  { month: "6月", value: 5000000, benchmark: 5050000 },
]

const topHoldings = [
  { symbol: "AAPL", name: "Apple Inc.", value: 450000, allocation: 9.0, change: 2.5 },
  { symbol: "MSFT", name: "Microsoft Corp.", value: 380000, allocation: 7.6, change: 1.8 },
  { symbol: "GOOGL", name: "Alphabet Inc.", value: 320000, allocation: 6.4, change: -0.5 },
  { symbol: "AMZN", name: "Amazon.com Inc.", value: 280000, allocation: 5.6, change: 3.2 },
  { symbol: "TSLA", name: "Tesla Inc.", value: 250000, allocation: 5.0, change: -1.2 },
]

const clientPortfolios = [
  {
    id: 1,
    client: "TechCorp Inc.",
    totalValue: 1250000,
    performance: 8.5,
    riskLevel: "中",
    lastRebalance: "2024-01-10",
  },
  {
    id: 2,
    client: "Global Solutions Ltd.",
    totalValue: 980000,
    performance: 12.3,
    riskLevel: "高",
    lastRebalance: "2024-01-08",
  },
  {
    id: 3,
    client: "Innovation Partners",
    totalValue: 1580000,
    performance: 6.7,
    riskLevel: "低",
    lastRebalance: "2024-01-15",
  },
  {
    id: 4,
    client: "StartupXYZ",
    totalValue: 450000,
    performance: 15.2,
    riskLevel: "高",
    lastRebalance: "2024-01-12",
  },
]

const riskLevelColors = {
  高: "destructive",
  中: "secondary",
  低: "default",
}

export default function AssetsPage() {
  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">资产管理</h1>
            <p className="text-muted-foreground">资产详情和分配概览</p>
          </div>
          <div className="flex space-x-2">
            <Button variant="outline">投资组合分析</Button>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              添加资产
            </Button>
          </div>
        </div>

        {/* Asset Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">资产总值</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">$5,000,000</div>
              <div className="flex items-center text-xs text-green-600">
                <TrendingUp className="h-3 w-3 mr-1" />
                本月+8.2%
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">投资组合</CardTitle>
              <PieChartIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{clientPortfolios.length}</div>
              <p className="text-xs text-muted-foreground">活跃投资组合</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">平均表现</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">10.7%</div>
              <p className="text-xs text-muted-foreground">年初至今收益</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">风险评分</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">6.8</div>
              <p className="text-xs text-muted-foreground">满分10分</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Asset Allocation */}
          <Card>
            <CardHeader>
              <CardTitle>资产分配</CardTitle>
              <CardDescription>按资产类别分配的投资组合</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={assetData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={120}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {assetData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`${value}%`, "分配"]} />
                </PieChart>
              </ResponsiveContainer>
              <div className="grid grid-cols-2 gap-2 mt-4">
                {assetData.map((item, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-sm">{item.name}</span>
                    </div>
                    <span className="text-sm font-medium">{item.value}%</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Portfolio Performance */}
          <Card>
            <CardHeader>
              <CardTitle>投资组合表现</CardTitle>
              <CardDescription>投资组合与基准表现对比</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={portfolioPerformance}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(value) => [`${Number(value).toLocaleString()}`, ""]} />
                  <Line type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2} name="投资组合" />
                  <Line type="monotone" dataKey="benchmark" stroke="#10b981" strokeWidth={2} name="基准" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Top Holdings */}
        <Card>
          <CardHeader>
            <CardTitle>主要持仓</CardTitle>
            <CardDescription>投资组合中的最大仓位</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>代码</TableHead>
                  <TableHead>公司</TableHead>
                  <TableHead>价值</TableHead>
                  <TableHead>配置</TableHead>
                  <TableHead>变动</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {topHoldings.map((holding) => (
                  <TableRow key={holding.symbol}>
                    <TableCell>
                      <span className="font-mono font-medium">{holding.symbol}</span>
                    </TableCell>
                    <TableCell>{holding.name}</TableCell>
                    <TableCell>
                      <span className="font-medium">${holding.value.toLocaleString()}</span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Progress value={holding.allocation} className="w-16 h-2" />
                        <span className="text-sm">{holding.allocation}%</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className={`flex items-center ${holding.change >= 0 ? "text-green-600" : "text-red-600"}`}>
                        {holding.change >= 0 ? (
                          <TrendingUp className="h-3 w-3 mr-1" />
                        ) : (
                          <TrendingDown className="h-3 w-3 mr-1" />
                        )}
                        {Math.abs(holding.change)}%
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Client Portfolios */}
        <Card>
          <CardHeader>
            <CardTitle>客户投资组合</CardTitle>
            <CardDescription>个人客户投资组合概览</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>客户</TableHead>
                  <TableHead>总价值</TableHead>
                  <TableHead>表现</TableHead>
                  <TableHead>风险等级</TableHead>
                  <TableHead>最后再平衡</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {clientPortfolios.map((portfolio) => (
                  <TableRow key={portfolio.id}>
                    <TableCell>
                      <span className="font-medium">{portfolio.client}</span>
                    </TableCell>
                    <TableCell>
                      <span className="font-medium">${portfolio.totalValue.toLocaleString()}</span>
                    </TableCell>
                    <TableCell>
                      <div
                        className={`flex items-center ${portfolio.performance >= 0 ? "text-green-600" : "text-red-600"}`}
                      >
                        {portfolio.performance >= 0 ? (
                          <TrendingUp className="h-3 w-3 mr-1" />
                        ) : (
                          <TrendingDown className="h-3 w-3 mr-1" />
                        )}
                        {portfolio.performance}%
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={riskLevelColors[portfolio.riskLevel as keyof typeof riskLevelColors]}
                      >
                        {portfolio.riskLevel}
                      </Badge>
                    </TableCell>
                    <TableCell>{portfolio.lastRebalance}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end space-x-2">
                        <Button variant="ghost" size="sm">
                          查看
                        </Button>
                        <Button variant="ghost" size="sm">
                          再平衡
                        </Button>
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