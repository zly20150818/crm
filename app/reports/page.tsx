"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MainLayout } from "@/components/layout/main-layout"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"
import { FileText, Download, Calendar, Activity } from "lucide-react"

const salesData = [
  { month: "Jan", revenue: 450000, deals: 12, conversion: 24 },
  { month: "Feb", revenue: 520000, deals: 15, conversion: 28 },
  { month: "Mar", revenue: 480000, deals: 11, conversion: 22 },
  { month: "Apr", revenue: 610000, deals: 18, conversion: 32 },
  { month: "May", revenue: 550000, deals: 16, conversion: 29 },
  { month: "Jun", revenue: 670000, deals: 21, conversion: 35 },
]

const performanceData = [
  { name: "Alice Johnson", deals: 45, revenue: 2250000, target: 2000000 },
  { name: "Bob Smith", deals: 38, revenue: 1900000, target: 1800000 },
  { name: "Carol Davis", deals: 52, revenue: 2600000, target: 2200000 },
  { name: "David Wilson", deals: 29, revenue: 1450000, target: 1500000 },
]

const clientSegments = [
  { name: "Enterprise", value: 45, revenue: 4500000, color: "#3b82f6" },
  { name: "Mid-Market", value: 35, revenue: 2800000, color: "#10b981" },
  { name: "Small Business", value: 20, revenue: 1200000, color: "#f59e0b" },
]

const riskMetrics = [
  { category: "Low Risk", clients: 85, percentage: 56.7 },
  { category: "Medium Risk", clients: 45, percentage: 30.0 },
  { category: "High Risk", clients: 20, percentage: 13.3 },
]

const complianceMetrics = [
  { metric: "KYC Compliance", current: 95, target: 98, status: "Good" },
  { metric: "AML Screening", current: 88, target: 95, status: "Needs Improvement" },
  { metric: "Documentation", current: 92, target: 90, status: "Excellent" },
  { metric: "Risk Assessment", current: 85, target: 90, status: "Good" },
]

const reportTemplates = [
  {
    id: 1,
    name: "月度销售报告",
    description: "综合销售业绩分析",
    category: "销售",
    frequency: "月度",
    lastGenerated: "2024-01-15",
    status: "活跃",
  },
  {
    id: 2,
    name: "风险评估报告",
    description: "投资组合风险分析和建议",
    category: "风险",
    frequency: "周度",
    lastGenerated: "2024-01-14",
    status: "活跃",
  },
  {
    id: 3,
    name: "合规摘要",
    description: "监管合规状态概览",
    category: "合规",
    frequency: "月度",
    lastGenerated: "2024-01-10",
    status: "活跃",
  },
  {
    id: 4,
    name: "客户业绩回顾",
    description: "个人客户投资组合表现",
    category: "业绩",
    frequency: "季度",
    lastGenerated: "2024-01-01",
    status: "计划中",
  },
]

export default function ReportsPage() {
  
  const [selectedPeriod, setSelectedPeriod] = useState("6months")
  const [selectedCategory, setSelectedCategory] = useState("all")

  const filteredReports = reportTemplates.filter(
    (report) => selectedCategory === "all" || report.category === selectedCategory,
  )

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">报表分析</h1>
            <p className="text-muted-foreground">数据报表与分析</p>
          </div>
          <div className="flex space-x-2">
            <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
              <SelectTrigger className="w-[150px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1month">上个月</SelectItem>
                <SelectItem value="3months">最近3个月</SelectItem>
                <SelectItem value="6months">最近6个月</SelectItem>
                <SelectItem value="1year">去年</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline">
              <Calendar className="h-4 w-4 mr-2" />
              自定义范围
            </Button>
            <Button>
              <Download className="h-4 w-4 mr-2" />
              导出全部
            </Button>
          </div>
        </div>

        {/* Report Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">报表总数</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{reportTemplates.length}</div>
              <p className="text-xs text-muted-foreground">活跃模板</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">本月生成</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">24</div>
              <p className="text-xs text-muted-foreground">较上月增长15%</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">计划报表</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">8</div>
              <p className="text-xs text-muted-foreground">本周待生成</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">类别</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">4</div>
              <p className="text-xs text-muted-foreground">报表类别</p>
            </CardContent>
          </Card>
        </div>

        {/* Sales Performance Report */}
        <Card>
          <CardHeader>
            <CardTitle>销售报表</CardTitle>
            <CardDescription>收入和交易表现趋势</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip
                  formatter={(value, name) => [
                    name === "revenue" ? `$${Number(value).toLocaleString()}` : value,
                    name === "revenue" ? "收入" : name === "deals" ? "交易数" : "转化率%",
                  ]}
                />
                <Bar dataKey="revenue" fill="#3b82f6" name="revenue" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Performance and Client Analysis */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Team Performance */}
          <Card>
            <CardHeader>
              <CardTitle>业绩报表</CardTitle>
              <CardDescription>团队成员个人表现</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {performanceData.map((member, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{member.name}</p>
                      <p className="text-sm text-muted-foreground">完成{member.deals}笔交易</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">${member.revenue.toLocaleString()}</p>
                      <p className={`text-sm ${member.revenue >= member.target ? "text-green-600" : "text-red-600"}`}>
                        {member.revenue >= member.target ? "+" : ""}
                        {Math.round(((member.revenue - member.target) / member.target) * 100)}% 目标对比
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Client Segments */}
          <Card>
            <CardHeader>
              <CardTitle>客户细分分析</CardTitle>
              <CardDescription>按客户细分的收入分布</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={clientSegments}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {clientSegments.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-4">
                {clientSegments.map((segment, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: segment.color }} />
                      <span className="text-sm">{segment.name}</span>
                    </div>
                    <span className="text-sm font-medium">${(segment.revenue / 1000000).toFixed(1)}M</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Risk and Compliance Reports */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Risk Report */}
          <Card>
            <CardHeader>
              <CardTitle>风险报表</CardTitle>
              <CardDescription>客户风险分布分析</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {riskMetrics.map((risk, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{risk.category}</span>
                      <span className="text-sm text-muted-foreground">{risk.clients} 个客户</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          risk.category === "Low Risk"
                            ? "bg-green-500"
                            : risk.category === "Medium Risk"
                              ? "bg-yellow-500"
                              : "bg-red-500"
                        }`}
                        style={{ width: `${risk.percentage}%` }}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">占总数 {risk.percentage.toFixed(1)}%</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Compliance Report */}
          <Card>
            <CardHeader>
              <CardTitle>合规报表</CardTitle>
              <CardDescription>监管合规指标</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {complianceMetrics.map((metric, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{metric.metric}</p>
                      <p className="text-sm text-muted-foreground">目标: {metric.target}%</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{metric.current}%</p>
                      <Badge
                        variant={
                          metric.status === "Excellent"
                            ? "default"
                            : metric.status === "Good"
                              ? "secondary"
                              : "destructive"
                        }
                      >
                        {metric.status === "Excellent" ? "优秀" : metric.status === "Good" ? "良好" : "需改进"}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Report Templates */}
        <Card>
          <CardHeader>
            <CardTitle>报表模板</CardTitle>
            <CardDescription>从模板管理并生成报表</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-4 mb-6">
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="按类别筛选" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">所有类别</SelectItem>
                  <SelectItem value="sales">销售</SelectItem>
                  <SelectItem value="risk">风险</SelectItem>
                  <SelectItem value="compliance">合规</SelectItem>
                  <SelectItem value="performance">表现</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredReports.map((report) => (
                <div key={report.id} className="p-4 border rounded-lg">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-medium">{report.name}</h3>
                      <p className="text-sm text-muted-foreground">{report.description}</p>
                    </div>
                    <Badge variant={report.status === "Active" ? "default" : "secondary"}>
                      {report.status === "Active" ? "活跃" : "计划"}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm text-muted-foreground mb-3">
                    <span>类别: {report.category}</span>
                    <span>频率: {report.frequency === "Monthly" ? "每月" : 
                                 report.frequency === "Weekly" ? "每周" : 
                                 report.frequency === "Quarterly" ? "每季度" : report.frequency}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm text-muted-foreground mb-3">
                    <span>最后生成: {report.lastGenerated}</span>
                  </div>
                  <div className="flex space-x-2">
                    <Button variant="outline" size="sm">
                      <Download className="h-3 w-3 mr-1" />
                      生成
                    </Button>
                    <Button variant="ghost" size="sm">
                      查看
                    </Button>
                    <Button variant="ghost" size="sm">
                      编辑
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  )
}
