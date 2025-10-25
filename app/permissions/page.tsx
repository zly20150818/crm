"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { MainLayout } from "@/components/layout/main-layout"
import { Search, Plus, Shield, Users, Settings, Edit, Trash2 } from "lucide-react"

const roles = [
  {
    id: 1,
    name: "超级管理员",
    description: "拥有所有系统权限",
    userCount: 2,
    permissions: ["user_management", "role_management", "system_settings", "data_export", "compliance_management"],
    color: "bg-red-100 text-red-800",
  },
  {
    id: 2,
    name: "管理员",
    description: "拥有管理权限和有限的系统设置权限",
    userCount: 5,
    permissions: ["user_management", "lead_management", "order_management", "reports"],
    color: "bg-blue-100 text-blue-800",
  },
  {
    id: 3,
    name: "销售经理",
    description: "销售团队管理和报告访问权限",
    userCount: 8,
    permissions: ["lead_management", "order_management", "client_management", "sales_reports"],
    color: "bg-green-100 text-green-800",
  },
  {
    id: 4,
    name: "风险分析师",
    description: "风险管理和合规监控权限",
    userCount: 3,
    permissions: ["risk_management", "compliance_monitoring", "risk_reports"],
    color: "bg-yellow-100 text-yellow-800",
  },
  {
    id: 5,
    name: "销售代表",
    description: "基本销售操作和客户交互权限",
    userCount: 15,
    permissions: ["lead_view", "client_interaction", "basic_reports"],
    color: "bg-purple-100 text-purple-800",
  },
]

const allPermissions = [
  { id: "user_management", name: "用户管理", category: "管理" },
  { id: "role_management", name: "角色管理", category: "管理" },
  { id: "system_settings", name: "系统设置", category: "管理" },
  { id: "lead_management", name: "线索管理", category: "销售" },
  { id: "order_management", name: "订单管理", category: "销售" },
  { id: "client_management", name: "客户管理", category: "销售" },
  { id: "product_management", name: "产品管理", category: "销售" },
  { id: "risk_management", name: "风险管理", category: "风险与合规" },
  { id: "compliance_monitoring", name: "合规监控", category: "风险与合规" },
  { id: "asset_management", name: "资产管理", category: "财务" },
  { id: "transaction_management", name: "交易管理", category: "财务" },
  { id: "reports", name: "所有报告", category: "报告" },
  { id: "sales_reports", name: "销售报告", category: "报告" },
  { id: "risk_reports", name: "风险报告", category: "报告" },
  { id: "data_export", name: "数据导出", category: "数据" },
  { id: "data_import", name: "数据导入", category: "数据" },
]

export default function PermissionsPage() {
  
  const [searchTerm, setSearchTerm] = useState("")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([])

  const filteredRoles = roles.filter(
    (role) =>
      role.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      role.description.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const permissionsByCategory = allPermissions.reduce(
    (acc, permission) => {
      if (!acc[permission.category]) {
        acc[permission.category] = []
      }
      acc[permission.category].push(permission)
      return acc
    },
    {} as Record<string, typeof allPermissions>,
  )

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">权限管理</h1>
            <p className="text-muted-foreground">角色与权限配置</p>
          </div>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                新增角色
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>新增角色</DialogTitle>
                <DialogDescription>创建具有特定权限的新角色</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="role-name">角色名称</Label>
                  <Input id="role-name" placeholder="请输入角色名称" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="role-description">描述</Label>
                  <Textarea id="role-description" placeholder="请输入角色描述" />
                </div>
                <div className="space-y-4">
                  <Label>权限</Label>
                  {Object.entries(permissionsByCategory).map(([category, permissions]) => (
                    <div key={category} className="space-y-2">
                      <h4 className="font-medium text-sm">{category}</h4>
                      <div className="grid grid-cols-2 gap-2 pl-4">
                        {permissions.map((permission) => (
                          <div key={permission.id} className="flex items-center space-x-2">
                            <Checkbox
                              id={permission.id}
                              checked={selectedPermissions.includes(permission.id)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setSelectedPermissions([...selectedPermissions, permission.id])
                                } else {
                                  setSelectedPermissions(selectedPermissions.filter((p) => p !== permission.id))
                                }
                              }}
                            />
                            <Label htmlFor={permission.id} className="text-sm">
                              {permission.name}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <DialogFooter>
                <Button type="submit">创建角色</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Role Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">总角色数</CardTitle>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{roles.length}</div>
              <p className="text-xs text-muted-foreground">活跃角色</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">总用户数</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{roles.reduce((sum, role) => sum + role.userCount, 0)}</div>
              <p className="text-xs text-muted-foreground">拥有角色的用户</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">权限数</CardTitle>
              <Settings className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{allPermissions.length}</div>
              <p className="text-xs text-muted-foreground">可用权限</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">分类数</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{Object.keys(permissionsByCategory).length}</div>
              <p className="text-xs text-muted-foreground">权限分类</p>
            </CardContent>
          </Card>
        </div>

        {/* Roles Management */}
        <Card>
          <CardHeader>
            <CardTitle>角色管理</CardTitle>
            <CardDescription>管理用户角色及其权限</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-4 mb-6">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="搜索角色..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Roles Table */}
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>角色</TableHead>
                  <TableHead>用户数</TableHead>
                  <TableHead>权限</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRoles.map((role) => (
                  <TableRow key={role.id}>
                    <TableCell>
                      <div>
                        <div className="flex items-center space-x-2">
                          <Badge className={role.color}>{role.name}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">{role.description}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="font-medium">{role.userCount}</span>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {role.permissions.slice(0, 3).map((permission) => (
                          <Badge key={permission} variant="outline" className="text-xs">
                            {allPermissions.find((p) => p.id === permission)?.name}
                          </Badge>
                        ))}
                        {role.permissions.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{role.permissions.length - 3} 更多
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end space-x-2">
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" className="text-red-600">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Permission Matrix */}
        <Card>
          <CardHeader>
            <CardTitle>权限矩阵</CardTitle>
            <CardDescription>按分类查看权限概览</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {Object.entries(permissionsByCategory).map(([category, permissions]) => (
                <div key={category}>
                  <h3 className="font-medium mb-3">{category}</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {permissions.map((permission) => (
                      <div key={permission.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <span className="text-sm">{permission.name}</span>
                        <Badge variant="outline" className="text-xs">
                          {roles.filter((role) => role.permissions.includes(permission.id)).length} 个角色
                        </Badge>
                      </div>
                    ))}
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