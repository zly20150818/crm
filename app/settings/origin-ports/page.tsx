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

interface OriginPort {
  id: string
  name: string
  name_en: string | null
  code: string | null
  city: string | null
  province: string | null
  isActive: boolean
  isCommon: boolean
}

export default function OriginPortsSettings() {
  const [ports, setPorts] = useState<OriginPort[]>([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [newPort, setNewPort] = useState({ 
    name: '', 
    name_en: '', 
    code: '', 
    city: '', 
    province: '', 
    isActive: true, 
    isCommon: false 
  })
  const [editPort, setEditPort] = useState({ 
    name: '', 
    name_en: '', 
    code: '', 
    city: '', 
    province: '', 
    isActive: true, 
    isCommon: false 
  })
  const router = useRouter()

  // Fetch origin ports
  useEffect(() => {
    const fetchPorts = async () => {
      try {
        const response = await fetch('/api/origin-ports')
        const data = await response.json()
        setPorts(data.ports || [])
        setLoading(false)
      } catch (error) {
        console.error('Error fetching origin ports:', error)
        toast.error('获取装运港数据失败')
        setLoading(false)
      }
    }

    fetchPorts()
  }, [])

  // Add new port
  const handleAddPort = async () => {
    if (!newPort.name.trim()) {
      toast.error('装运港中文名称不能为空')
      return
    }

    try {
      const response = await fetch('/api/origin-ports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPort)
      })

      if (response.ok) {
        const result = await response.json()
        setPorts([...ports, result.port])
        setNewPort({ 
          name: '', 
          name_en: '', 
          code: '', 
          city: '', 
          province: '', 
          isActive: true, 
          isCommon: false 
        })
        toast.success('装运港添加成功')
      } else {
        const error = await response.json()
        toast.error(error.error || '添加装运港失败')
      }
    } catch (error) {
      console.error('Error adding port:', error)
      toast.error('添加装运港失败')
    }
  }

  // Update port
  const handleUpdatePort = async (id: string) => {
    if (!editPort.name.trim()) {
      toast.error('装运港中文名称不能为空')
      return
    }

    try {
      const response = await fetch(`/api/origin-ports?id=${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editPort)
      })

      if (response.ok) {
        const result = await response.json()
        setPorts(ports.map(port => port.id === id ? result.port : port))
        setEditingId(null)
        toast.success('装运港更新成功')
      } else {
        const error = await response.json()
        toast.error(error.error || '更新装运港失败')
      }
    } catch (error) {
      console.error('Error updating port:', error)
      toast.error('更新装运港失败')
    }
  }

  // Delete port
  const handleDeletePort = async (id: string) => {
    try {
      const response = await fetch(`/api/origin-ports?id=${id}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        setPorts(ports.filter(port => port.id !== id))
        toast.success('装运港删除成功')
      } else {
        const error = await response.json()
        toast.error(error.error || '删除装运港失败')
      }
    } catch (error) {
      console.error('Error deleting port:', error)
      toast.error('删除装运港失败')
    }
  }

  // Start editing
  const startEditing = (port: OriginPort) => {
    setEditingId(port.id)
    setEditPort({ 
      name: port.name, 
      name_en: port.name_en || '', 
      code: port.code || '', 
      city: port.city || '', 
      province: port.province || '', 
      isActive: port.isActive, 
      isCommon: port.isCommon 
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
            <Button variant="outline" onClick={() => router.back()}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              返回
            </Button>
            <div>
              <h1 className="text-3xl font-bold">装运港管理</h1>
              <p className="text-muted-foreground">管理系统中使用的装运港信息（国内专用）</p>
            </div>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>添加装运港</CardTitle>
            <CardDescription>添加新的国内装运港到系统中</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="port-name">中文名称 *</Label>
                <Input
                  id="port-name"
                  value={newPort.name}
                  onChange={(e) => setNewPort({ ...newPort, name: e.target.value })}
                  placeholder="请输入装运港中文名称"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="port-name-en">英文名称</Label>
                <Input
                  id="port-name-en"
                  value={newPort.name_en}
                  onChange={(e) => setNewPort({ ...newPort, name_en: e.target.value })}
                  placeholder="请输入装运港英文名称"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="port-code">港口代码</Label>
                <Input
                  id="port-code"
                  value={newPort.code}
                  onChange={(e) => setNewPort({ ...newPort, code: e.target.value })}
                  placeholder="请输入港口代码"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="port-city">所在城市</Label>
                <Input
                  id="port-city"
                  value={newPort.city}
                  onChange={(e) => setNewPort({ ...newPort, city: e.target.value })}
                  placeholder="请输入所在城市"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="port-province">所在省份</Label>
                <Input
                  id="port-province"
                  value={newPort.province}
                  onChange={(e) => setNewPort({ ...newPort, province: e.target.value })}
                  placeholder="请输入所在省份"
                />
              </div>
              <div className="space-y-2 flex items-end">
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={newPort.isActive}
                    onCheckedChange={(checked) => setNewPort({ ...newPort, isActive: checked })}
                  />
                  <Label>启用</Label>
                </div>
                <div className="flex items-center space-x-2 ml-4">
                  <Switch
                    checked={newPort.isCommon}
                    onCheckedChange={(checked) => setNewPort({ ...newPort, isCommon: checked })}
                  />
                  <Label>常用</Label>
                </div>
              </div>
            </div>
            <div className="flex justify-end">
              <Button onClick={handleAddPort}>
                <Plus className="h-4 w-4 mr-2" />
                添加装运港
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>装运港列表</CardTitle>
            <CardDescription>管理系统中所有的国内装运港</CardDescription>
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
                    <TableHead>中文名称</TableHead>
                    <TableHead>英文名称</TableHead>
                    <TableHead>港口代码</TableHead>
                    <TableHead>城市</TableHead>
                    <TableHead>省份</TableHead>
                    <TableHead>状态</TableHead>
                    <TableHead>常用</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ports.map((port) => (
                    <TableRow key={port.id}>
                      {editingId === port.id ? (
                        <>
                          <TableCell>
                            <Input
                              value={editPort.name}
                              onChange={(e) => setEditPort({ ...editPort, name: e.target.value })}
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              value={editPort.name_en}
                              onChange={(e) => setEditPort({ ...editPort, name_en: e.target.value })}
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              value={editPort.code}
                              onChange={(e) => setEditPort({ ...editPort, code: e.target.value })}
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              value={editPort.city}
                              onChange={(e) => setEditPort({ ...editPort, city: e.target.value })}
                            />
                          </TableCell>
                          <TableCell>
                            <Input
                              value={editPort.province}
                              onChange={(e) => setEditPort({ ...editPort, province: e.target.value })}
                            />
                          </TableCell>
                          <TableCell>
                            <Switch
                              checked={editPort.isActive}
                              onCheckedChange={(checked) => setEditPort({ ...editPort, isActive: checked })}
                            />
                          </TableCell>
                          <TableCell>
                            <Switch
                              checked={editPort.isCommon}
                              onCheckedChange={(checked) => setEditPort({ ...editPort, isCommon: checked })}
                            />
                          </TableCell>
                          <TableCell className="text-right space-x-2">
                            <Button size="sm" onClick={() => handleUpdatePort(port.id)}>
                              <Save className="h-4 w-4" />
                            </Button>
                            <Button size="sm" variant="outline" onClick={cancelEditing}>
                              <X className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </>
                      ) : (
                        <>
                          <TableCell className="font-medium">{port.name}</TableCell>
                          <TableCell>{port.name_en || '-'}</TableCell>
                          <TableCell>{port.code || '-'}</TableCell>
                          <TableCell>{port.city || '-'}</TableCell>
                          <TableCell>{port.province || '-'}</TableCell>
                          <TableCell>
                            <Badge variant={port.isActive ? "default" : "secondary"}>
                              {port.isActive ? "启用" : "禁用"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant={port.isCommon ? "default" : "secondary"}>
                              {port.isCommon ? "是" : "否"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right space-x-2">
                            <Button size="sm" variant="outline" onClick={() => startEditing(port)}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => handleDeletePort(port.id)}>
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