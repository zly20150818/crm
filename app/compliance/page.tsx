"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { MainLayout } from "@/components/layout/main-layout"
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts"
import { AlertCircle, CheckCircle, Clock, Shield, Users, FileText, Activity } from "lucide-react"

const complianceMetrics = [
  { name: "KYC合规", value: 95, color: "#10b981" },
  { name: "反洗钱合规", value: 88, color: "#3b82f6" },
  { name: "文档完整", value: 92, color: "#f59e0b" },
  { name: "风险评估", value: 85, color: "#ef4444" },
]

const complianceStatus = [
  { category: "KYC", compliant: 142, pending: 8, total: 150 },
  { category: "反洗钱", compliant: 132, pending: 18, total: 150 },
  { category: "FATCA", compliant: 138, pending: 12, total: 150 },
  { category: "CRS", compliant: 145, pending: 5, total: 150 },
]

const pendingReviews = [
  {
    id: 1,
    client: "TechCorp Inc.",
    type: "KYC更新",
    priority: "高",
    dueDate: "2024-01-20",
    assignedTo: "Alice Johnson",
    status: "进行中",
    daysOverdue: 0,
  },
  {
    id: 2,
    client: "Global Solutions Ltd.",
    type: "反洗钱筛查",
    priority: "紧急",
    dueDate: "2024-01-18",
    assignedTo: "Bob Smith",
    status: "已逾期",
    daysOverdue: 2,
  },
  {
    id: 3,
    client: "Innovation Partners",
    type: "风险评估",
    priority: "中",
    dueDate: "2024-01-25",
    assignedTo: "Carol Davis",
    status: "待处理",
    daysOverdue: 0,
  },
  {
    id: 4,
    client: "StartupXYZ",
    type: "文档审查",
    priority: "低",
    dueDate: "2024-01-30",
    assignedTo: "David Wilson",
    status: "已安排",
    daysOverdue: 0,
  },
]

const complianceAlerts = [
  {
    id: 1,
    type: "反洗钱警报",
    severity: "紧急",
    client: "Global Solutions Ltd.",
    description: "检测到可疑交易模式",
    date: "2024-01-15",
    status: "调查中",
  },
  {
    id: 2,
    type: "KYC到期",
    severity: "高",
    client: "TechCorp Inc.",
    description: "KYC文档将在5天后到期",
    date: "2024-01-14",
    status: "续期已启动",
  },
  {
    id: 3,
    type: "监管变更",
    severity: "中",
    client: "所有客户",
    description: "新的FATCA报告要求",
    date: "2024-01-13",
    status: "计划实施",
  },
  {
    id: 4,
    type: "文档缺失",
    severity: "低",
    client: "Innovation Partners",
    description: "缺少实益所有权信息",
    date: "2024-01-12",
    status: "已请求",
  },
]

const priorityColors = {
  紧急: "bg-red-100 text-red-800",
  高: "bg-orange-100 text-orange-800",
  中: "bg-yellow-100 text-yellow-800",
  低: "bg-green-100 text-green-800",
}

const statusColors = {
  "进行中": "bg-blue-100 text-blue-800",
  "已逾期": "bg-red-100 text-red-800",
  "待处理": "bg-yellow-100 text-yellow-800",
  "已安排": "bg-green-100 text-green-800",
  "调查中": "bg-red-100 text-red-800",
  "续期已启动": "bg-blue-100 text-blue-800",
  "计划实施": "bg-yellow-100 text-yellow-800",
  "已请求": "bg-orange-100 text-orange-800",
}

export default function CompliancePage() {
  

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">合规管理</h1>
            <p className="text-muted-foreground">合规监控与审查</p>
          </div>
          <div className="flex space-x-2">
            <Button variant="outline">合规报告</Button>
            <Button>新增审查</Button>
          </div>
        </div>

        {/* Compliance Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">合规评分</CardTitle>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">90%</div>
              <div className="flex items-center text-xs text-green-600">
                <CheckCircle className="h-3 w-3 mr-1" />
                比上月+2%
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">待审查</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{pendingReviews.length}</div>
              <p className="text-xs text-muted-foreground">
                {pendingReviews.filter((r) => r.status === "已逾期").length} 项已逾期
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">活跃警报</CardTitle>
              <AlertCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{complianceAlerts.length}</div>
              <p className="text-xs text-muted-foreground">
                {complianceAlerts.filter((a) => a.severity === "紧急").length} 项紧急
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">合规客户</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">135</div>
              <p className="text-xs text-muted-foreground">总共150个客户</p>
            </CardContent>
          </Card>
        </div>

        {/* Compliance Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Compliance Overview */}
          <Card>
            <CardHeader>
              <CardTitle>合规概览</CardTitle>
              <CardDescription>按类别划分的整体合规状态</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {complianceMetrics.map((metric, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{metric.name}</span>
                      <span className="text-sm text-muted-foreground">{metric.value}%</span>
                    </div>
                    <Progress value={metric.value} className="h-2" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Compliance Status by Category */}
          <Card>
            <CardHeader>
              <CardTitle>按类别状态</CardTitle>
              <CardDescription>合规状态明细</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={complianceStatus}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="category" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="compliant" fill="#10b981" name="合规" />
                  <Bar dataKey="pending" fill="#f59e0b" name="待处理" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Pending Reviews */}
        <Card>
          <CardHeader>
            <CardTitle>待审查</CardTitle>
            <CardDescription>需要关注的合规审查</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>客户</TableHead>
                  <TableHead>审查类型</TableHead>
                  <TableHead>优先级</TableHead>
                  <TableHead>截止日期</TableHead>
                  <TableHead>分配给</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pendingReviews.map((review) => (
                  <TableRow key={review.id}>
                    <TableCell>
                      <span className="font-medium">{review.client}</span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <FileText className="h-4 w-4 text-muted-foreground" />
                        <span>{review.type}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={priorityColors[review.priority as keyof typeof priorityColors]}>
                        {review.priority}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p>{review.dueDate}</p>
                        {review.daysOverdue > 0 && (
                          <p className="text-xs text-red-600">已逾期{review.daysOverdue}天</p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{review.assignedTo}</TableCell>
                    <TableCell>
                      <Badge className={statusColors[review.status as keyof typeof statusColors]}>
                        {review.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end space-x-2">
                        <Button variant="ghost" size="sm">
                          查看
                        </Button>
                        <Button variant="ghost" size="sm">
                          完成
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Compliance Alerts */}
        <Card>
          <CardHeader>
            <CardTitle>合规警报</CardTitle>
            <CardDescription>活跃的合规监控警报</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>警报类型</TableHead>
                  <TableHead>严重性</TableHead>
                  <TableHead>客户</TableHead>
                  <TableHead>描述</TableHead>
                  <TableHead>日期</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {complianceAlerts.map((alert) => (
                  <TableRow key={alert.id}>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Activity className="h-4 w-4 text-muted-foreground" />
                        <span>{alert.type}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={priorityColors[alert.severity as keyof typeof priorityColors]}>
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
                          调查
                        </Button>
                        <Button variant="ghost" size="sm">
                          解决
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Compliance Summary */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {complianceStatus.map((status) => (
            <Card key={status.category}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">{status.category}合规</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">合规</span>
                    <span className="text-sm font-medium">{status.compliant}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">待处理</span>
                    <span className="text-sm font-medium">{status.pending}</span>
                  </div>
                  <Progress value={(status.compliant / status.total) * 100} className="h-2" />
                  <p className="text-xs text-muted-foreground">
                    {Math.round((status.compliant / status.total) * 100)}%合规
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </MainLayout>
  )
}