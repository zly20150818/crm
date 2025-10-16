"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { MainLayout } from "@/components/layout/main-layout"
import { Plus, Edit, Trash2, Save, X, ArrowLeft } from "lucide-react"
import { toast } from "sonner"
import { useRouter } from "next/navigation"

interface ExporterInfo {
  id: string
  companyName: string
  companyAddress: string
  contactPerson: string
  phoneNumber: string
  email: string
  customsCode: string | null
  aeoCertification: string | null
  isActive: boolean
}

export default function ExporterInfoSettings() {
  const [exporters, setExporters] = useState<ExporterInfo[]>([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [newExporter, setNewExporter] = useState({ 
    companyName: '', 
    companyAddress: '', 
    contactPerson: '', 
    phoneNumber: '', 
    email: '', 
    customsCode: '', 
    aeoCertification: '', 
    isActive: true
  })
  const [editExporter, setEditExporter] = useState({ 
    companyName: '', 
    companyAddress: '', 
    contactPerson: '', 
    phoneNumber: '', 
    email: '', 
    customsCode: '', 
    aeoCertification: '', 
    isActive: true
  })
  const router = useRouter()

  // Fetch exporter info
  useEffect(() => {
    const fetchExporters = async () => {
      try {
        const response = await fetch('/api/exporter-info')
        const data = await response.json()
        setExporters(data.exporters || [])
        setLoading(false)
      } catch (error) {
        console.error('Error fetching exporter info:', error)
        toast.error('获取出口方信息失败')
        setLoading(false)
      }
    }

    fetchExporters()
  }, [])

  // Add new exporter
  const handleAddExporter = async () => {
    if (!newExporter.companyName.trim()) {
      toast.error('公司名称不能为空')
      return
    }

    if (!newExporter.companyAddress.trim()) {
      toast.error('公司地址不能为空')
      return
    }

    if (!newExporter.contactPerson.trim()) {
      toast.error('联系人不能为空')
      return
    }

    if (!newExporter.phoneNumber.trim()) {
      toast.error('电话不能为空')
      return
    }

    if (!newExporter.email.trim()) {
      toast.error('邮箱不能为空')
      return
    }

    try {
      const response = await fetch('/api/exporter-info', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newExporter)
      })

      if (response.ok) {
        const result = await response.json()
        setExporters([...exporters, result.exporter])
        setNewExporter({ 
          companyName: '', 
          companyAddress: '', 
          contactPerson: '', 
          phoneNumber: '', 
          email: '', 
          customsCode: '', 
          aeoCertification: '', 
          isActive: true
        })
        toast.success('出口方信息添加成功')
      } else {
        const error = await response.json()
        toast.error(error.error || '添加出口方信息失败')
      }
    } catch (error) {
      console.error('Error adding exporter:', error)
      toast.error('添加出口方信息失败')
    }
  }

  // Update exporter
  const handleUpdateExporter = async (id: string) => {
    if (!editExporter.companyName.trim()) {
      toast.error('公司名称不能为空')
      return
    }

    if (!editExporter.companyAddress.trim()) {
      toast.error('公司地址不能为空')
      return
    }

    if (!editExporter.contactPerson.trim()) {
      toast.error('联系人不能为空')
      return
    }

    if (!editExporter.phoneNumber.trim()) {
      toast.error('电话不能为空')
      return
    }

    if (!editExporter.email.trim()) {
      toast.error('邮箱不能为空')
      return
    }

    try {
      const response = await fetch(`/api/exporter-info?id=${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editExporter)
      })

      if (response.ok) {
        const result = await response.json()
        setExporters(exporters.map(exporter => exporter.id === id ? result.exporter : exporter))
        setEditingId(null)
        toast.success('出口方信息更新成功')
      } else {
        const error = await response.json()
        toast.error(error.error || '更新出口方信息失败')
      }
    } catch (error) {
      console.error('Error updating exporter:', error)
      toast.error('更新出口方信息失败')
    }
  }

  // Delete exporter
  const handleDeleteExporter = async (id: string) => {
    try {
      const response = await fetch(`/api/exporter-info?id=${id}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        setExporters(exporters.filter(exporter => exporter.id !== id))
        toast.success('出口方信息删除成功')
      } else {
        const error = await response.json()
        toast.error(error.error || '删除出口方信息失败')
      }
    } catch (error) {
      console.error('Error deleting exporter:', error)
      toast.error('删除出口方信息失败')
    }
  }

  // Start editing
  const startEditing = (exporter: ExporterInfo) => {
    setEditingId(exporter.id)
    setEditExporter({ 
      companyName: exporter.companyName,
      companyAddress: exporter.companyAddress,
      contactPerson: exporter.contactPerson,
      phoneNumber: exporter.phoneNumber,
      email: exporter.email,
      customsCode: exporter.customsCode || '',
      aeoCertification: exporter.aeoCertification || '',
      isActive: exporter.isActive
    })
  }

  // Cancel editing
  const cancelEditing = () => {
    setEditingId(null)
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="outline" size="icon" onClick={() => router.back()}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold">出口方信息管理</h1>
              <p className="text-muted-foreground">管理系统中使用的出口方信息</p>
            </div>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>添加出口方信息</CardTitle>
            <CardDescription>添加新的出口方信息到系统中</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="company-name">公司名称 *</Label>
                <Input
                  id="company-name"
                  value={newExporter.companyName}
                  onChange={(e) => setNewExporter({ ...newExporter, companyName: e.target.value })}
                  placeholder="请输入公司名称"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="company-address">公司地址 *</Label>
                <Input
                  id="company-address"
                  value={newExporter.companyAddress}
                  onChange={(e) => setNewExporter({ ...newExporter, companyAddress: e.target.value })}
                  placeholder="请输入公司地址"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact-person">联系人 *</Label>
                <Input
                  id="contact-person"
                  value={newExporter.contactPerson}
                  onChange={(e) => setNewExporter({ ...newExporter, contactPerson: e.target.value })}
                  placeholder="请输入联系人"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone-number">电话 *</Label>
                <Input
                  id="phone-number"
                  value={newExporter.phoneNumber}
                  onChange={(e) => setNewExporter({ ...newExporter, phoneNumber: e.target.value })}
                  placeholder="请输入电话"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">邮箱 *</Label>
                <Input
                  id="email"
                  value={newExporter.email}
                  onChange={(e) => setNewExporter({ ...newExporter, email: e.target.value })}
                  placeholder="请输入邮箱"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="customs-code">海关编码</Label>
                <Input
                  id="customs-code"
                  value={newExporter.customsCode}
                  onChange={(e) => setNewExporter({ ...newExporter, customsCode: e.target.value })}
                  placeholder="请输入海关编码"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="aeo-certification">AEO认证</Label>
                <Input
                  id="aeo-certification"
                  value={newExporter.aeoCertification}
                  onChange={(e) => setNewExporter({ ...newExporter, aeoCertification: e.target.value })}
                  placeholder="请输入AEO认证信息"
                />
              </div>
              <div className="space-y-2 flex items-end">
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={newExporter.isActive}
                    onCheckedChange={(checked) => setNewExporter({ ...newExporter, isActive: checked })}
                  />
                  <Label>启用</Label>
                </div>
              </div>
            </div>
            <div className="flex justify-end">
              <Button onClick={handleAddExporter}>
                <Plus className="h-4 w-4 mr-2" />
                添加出口方信息
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>出口方信息列表</CardTitle>
            <CardDescription>管理系统中所有的出口方信息</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>公司名称</TableHead>
                    <TableHead>联系人</TableHead>
                    <TableHead>电话</TableHead>
                    <TableHead>邮箱</TableHead>
                    <TableHead>海关编码</TableHead>
                    <TableHead>AEO认证</TableHead>
                    <TableHead>状态</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {exporters.map((exporter) => (
                    <TableRow key={exporter.id}>
                      {editingId === exporter.id ? (
                        <>
                          <TableCell>
                            <Input
                              value={editExporter.companyName}
                              onChange={(e) => setEditExporter({ ...editExporter, companyName: e.target.value })}
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              value={editExporter.contactPerson}
                              onChange={(e) => setEditExporter({ ...editExporter, contactPerson: e.target.value })}
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              value={editExporter.phoneNumber}
                              onChange={(e) => setEditExporter({ ...editExporter, phoneNumber: e.target.value })}
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              value={editExporter.email}
                              onChange={(e) => setEditExporter({ ...editExporter, email: e.target.value })}
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              value={editExporter.customsCode}
                              onChange={(e) => setEditExporter({ ...editExporter, customsCode: e.target.value })}
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              value={editExporter.aeoCertification}
                              onChange={(e) => setEditExporter({ ...editExporter, aeoCertification: e.target.value })}
                            />
                          </TableCell>
                          <TableCell>
                            <Switch
                              checked={editExporter.isActive}
                              onCheckedChange={(checked) => setEditExporter({ ...editExporter, isActive: checked })}
                            />
                          </TableCell>
                          <TableCell className="text-right space-x-2">
                            <Button size="sm" onClick={() => handleUpdateExporter(exporter.id)}>
                              <Save className="h-4 w-4" />
                            </Button>
                            <Button size="sm" variant="outline" onClick={cancelEditing}>
                              <X className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </>
                      ) : (
                        <>
                          <TableCell className="font-medium">{exporter.companyName}</TableCell>
                          <TableCell>{exporter.contactPerson}</TableCell>
                          <TableCell>{exporter.phoneNumber}</TableCell>
                          <TableCell>{exporter.email}</TableCell>
                          <TableCell>{exporter.customsCode || '-'}</TableCell>
                          <TableCell>{exporter.aeoCertification || '-'}</TableCell>
                          <TableCell>
                            <Badge variant={exporter.isActive ? "default" : "secondary"}>
                              {exporter.isActive ? "启用" : "禁用"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right space-x-2">
                            <Button size="sm" variant="outline" onClick={() => startEditing(exporter)}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleDeleteExporter(exporter.id)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  )
}