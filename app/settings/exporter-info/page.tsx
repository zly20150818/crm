"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { MainLayout } from "@/components/layout/main-layout"
import { Plus, Edit, Trash2, Save, X, ArrowLeft } from "lucide-react"
import { toast } from "sonner"
import { useRouter } from "next/navigation"

interface ExporterInfo {
  id: string
  companyName: string
  companyNameEn: string | null
  companyAddress: string
  companyAddressEn: string | null
  contactPerson: string
  contactPersonEn: string | null
  phoneNumber: string
  contactMobile: string | null
  email: string
  customsCode: string | null
  aeoCertification: string | null
  isActive: boolean
}

export default function ExporterInfoSettings() {
  const [exporters, setExporters] = useState<ExporterInfo[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [dialogMode, setDialogMode] = useState<'create' | 'edit'>('create')
  const [currentExporterId, setCurrentExporterId] = useState<string | null>(null)
  const [formData, setFormData] = useState({ 
    companyName: '', 
    companyNameEn: '',
    companyAddress: '', 
    companyAddressEn: '',
    contactPerson: '', 
    contactPersonEn: '',
    phoneNumber: '', 
    contactMobile: '',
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

  // Handle form input changes
  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  // Add new exporter
  const handleAddExporter = async () => {
    if (!formData.companyName.trim()) {
      toast.error('公司名称不能为空')
      return
    }

    if (!formData.companyAddress.trim()) {
      toast.error('公司地址不能为空')
      return
    }

    if (!formData.contactPerson.trim()) {
      toast.error('联系人不能为空')
      return
    }

    if (!formData.phoneNumber.trim()) {
      toast.error('电话不能为空')
      return
    }

    if (!formData.email.trim()) {
      toast.error('邮箱不能为空')
      return
    }

    try {
      const response = await fetch('/api/exporter-info', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        const result = await response.json()
        setExporters([...exporters, result.exporter])
        setFormData({ 
          companyName: '', 
          companyNameEn: '',
          companyAddress: '', 
          companyAddressEn: '',
          contactPerson: '', 
          contactPersonEn: '',
          phoneNumber: '', 
          contactMobile: '',
          email: '', 
          customsCode: '', 
          aeoCertification: '', 
          isActive: true
        })
        setIsDialogOpen(false)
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
  const handleUpdateExporter = async () => {
    if (!formData.companyName.trim()) {
      toast.error('公司名称不能为空')
      return
    }

    if (!formData.companyAddress.trim()) {
      toast.error('公司地址不能为空')
      return
    }

    if (!formData.contactPerson.trim()) {
      toast.error('联系人不能为空')
      return
    }

    if (!formData.phoneNumber.trim()) {
      toast.error('电话不能为空')
      return
    }

    if (!formData.email.trim()) {
      toast.error('邮箱不能为空')
      return
    }

    if (!currentExporterId) {
      toast.error('未找到要更新的出口方信息')
      return
    }

    try {
      const response = await fetch(`/api/exporter-info?id=${currentExporterId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        const result = await response.json()
        setExporters(exporters.map(exporter => exporter.id === currentExporterId ? result.exporter : exporter))
        setIsDialogOpen(false)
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

  // Open dialog for creating new exporter
  const openCreateDialog = () => {
    setDialogMode('create')
    setCurrentExporterId(null)
    setFormData({ 
      companyName: '', 
      companyNameEn: '',
      companyAddress: '', 
      companyAddressEn: '',
      contactPerson: '', 
      contactPersonEn: '',
      phoneNumber: '', 
      contactMobile: '',
      email: '', 
      customsCode: '', 
      aeoCertification: '', 
      isActive: true
    })
    setIsDialogOpen(true)
  }

  // Open dialog for editing exporter
  const openEditDialog = (exporter: ExporterInfo) => {
    setDialogMode('edit')
    setCurrentExporterId(exporter.id)
    setFormData({ 
      companyName: exporter.companyName,
      companyNameEn: exporter.companyNameEn || '',
      companyAddress: exporter.companyAddress,
      companyAddressEn: exporter.companyAddressEn || '',
      contactPerson: exporter.contactPerson,
      contactPersonEn: exporter.contactPersonEn || '',
      phoneNumber: exporter.phoneNumber,
      contactMobile: exporter.contactMobile || '',
      email: exporter.email,
      customsCode: exporter.customsCode || '',
      aeoCertification: exporter.aeoCertification || '',
      isActive: exporter.isActive
    })
    setIsDialogOpen(true)
  }

  // Close dialog
  const closeDialog = () => {
    setIsDialogOpen(false)
    setCurrentExporterId(null)
  }

  // Handle form submission
  const handleSubmit = () => {
    if (dialogMode === 'create') {
      handleAddExporter()
    } else {
      handleUpdateExporter()
    }
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="outline" onClick={() => router.back()}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              返回
            </Button>
            <div>
              <h1 className="text-3xl font-bold">出口方信息管理</h1>
              <p className="text-muted-foreground">管理系统中使用的出口方信息</p>
            </div>
          </div>
        </div>

        {/* Dialog for creating/editing exporter info */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {dialogMode === 'create' ? '添加出口方信息' : '编辑出口方信息'}
              </DialogTitle>
              <DialogDescription>
                {dialogMode === 'create' 
                  ? '添加新的出口方信息到系统中' 
                  : '编辑现有的出口方信息'}
              </DialogDescription>
            </DialogHeader>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="dialog-company-name">公司名称 *</Label>
                <Input
                  id="dialog-company-name"
                  value={formData.companyName}
                  onChange={(e) => handleInputChange('companyName', e.target.value)}
                  placeholder="请输入公司名称"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dialog-company-name-en">公司名称 (英文)</Label>
                <Input
                  id="dialog-company-name-en"
                  value={formData.companyNameEn}
                  onChange={(e) => handleInputChange('companyNameEn', e.target.value)}
                  placeholder="请输入公司英文名称"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="dialog-company-address">公司地址 *</Label>
                <Textarea
                  id="dialog-company-address"
                  value={formData.companyAddress}
                  onChange={(e) => handleInputChange('companyAddress', e.target.value)}
                  placeholder="请输入公司地址"
                  className="min-h-[80px]"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="dialog-company-address-en">公司地址 (英文)</Label>
                <Textarea
                  id="dialog-company-address-en"
                  value={formData.companyAddressEn}
                  onChange={(e) => handleInputChange('companyAddressEn', e.target.value)}
                  placeholder="请输入公司英文地址"
                  className="min-h-[80px]"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dialog-contact-person">联系人 *</Label>
                <Input
                  id="dialog-contact-person"
                  value={formData.contactPerson}
                  onChange={(e) => handleInputChange('contactPerson', e.target.value)}
                  placeholder="请输入联系人"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dialog-contact-person-en">联系人 (英文)</Label>
                <Input
                  id="dialog-contact-person-en"
                  value={formData.contactPersonEn}
                  onChange={(e) => handleInputChange('contactPersonEn', e.target.value)}
                  placeholder="请输入联系人英文名"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dialog-phone-number">电话 *</Label>
                <Input
                  id="dialog-phone-number"
                  value={formData.phoneNumber}
                  onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
                  placeholder="请输入电话"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dialog-contact-mobile">联系人手机</Label>
                <Input
                  id="dialog-contact-mobile"
                  value={formData.contactMobile}
                  onChange={(e) => handleInputChange('contactMobile', e.target.value)}
                  placeholder="请输入联系人手机号"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="dialog-email">邮箱 *</Label>
                <Input
                  id="dialog-email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  placeholder="请输入邮箱"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dialog-customs-code">海关编码</Label>
                <Input
                  id="dialog-customs-code"
                  value={formData.customsCode}
                  onChange={(e) => handleInputChange('customsCode', e.target.value)}
                  placeholder="请输入海关编码"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dialog-aeo-certification">AEO认证</Label>
                <Input
                  id="dialog-aeo-certification"
                  value={formData.aeoCertification}
                  onChange={(e) => handleInputChange('aeoCertification', e.target.value)}
                  placeholder="请输入AEO认证信息"
                />
              </div>
              <div className="space-y-2 flex items-end">
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={formData.isActive}
                    onCheckedChange={(checked) => handleInputChange('isActive', checked)}
                  />
                  <Label>启用</Label>
                </div>
              </div>
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={closeDialog}>取消</Button>
              <Button onClick={handleSubmit}>
                {dialogMode === 'create' ? '添加' : '保存'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>出口方信息列表</CardTitle>
                <CardDescription>管理系统中所有的出口方信息</CardDescription>
              </div>
              <Button onClick={openCreateDialog}>
                <Plus className="h-4 w-4 mr-2" />
                添加出口方信息
              </Button>
            </div>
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
                    <TableHead>联系人手机</TableHead>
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
                      <TableCell className="font-medium">
                        <div>{exporter.companyName}</div>
                        {exporter.companyNameEn && (
                          <div className="text-sm text-muted-foreground">{exporter.companyNameEn}</div>
                        )}
                      </TableCell>
                      <TableCell>
                        <div>{exporter.contactPerson}</div>
                        {exporter.contactPersonEn && (
                          <div className="text-sm text-muted-foreground">{exporter.contactPersonEn}</div>
                        )}
                      </TableCell>
                      <TableCell>{exporter.phoneNumber}</TableCell>
                      <TableCell>{exporter.contactMobile || '-'}</TableCell>
                      <TableCell>{exporter.email}</TableCell>
                      <TableCell>{exporter.customsCode || '-'}</TableCell>
                      <TableCell>{exporter.aeoCertification || '-'}</TableCell>
                      <TableCell>
                        <Badge variant={exporter.isActive ? "default" : "secondary"}>
                          {exporter.isActive ? "启用" : "禁用"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button size="sm" variant="outline" onClick={() => openEditDialog(exporter)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          onClick={() => handleDeleteExporter(exporter.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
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