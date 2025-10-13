"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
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
import { Search, Plus, Edit, Trash2, Upload, Download } from "lucide-react"
import { toast } from "@/components/ui/use-toast"
import * as XLSX from "xlsx"

// 定义产品分类类型
type ProductCategory = {
  id: string
  name_cn: string
  name_en: string | null
  description: string | null
  productCount: number
  createdAt: string
  updatedAt: string
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<ProductCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<ProductCategory | null>(null)
  const [formData, setFormData] = useState({
    name_cn: "",
    name_en: "",
    description: ""
  })
  const fileInputRef = useRef<HTMLInputElement>(null)

  // 获取产品分类数据
  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/products/categories')
      const data = await response.json()
      
      if (response.ok) {
        setCategories(data)
      } else {
        console.error("获取产品分类列表失败:", data.error)
        toast({
          title: "错误",
          description: "获取产品分类列表失败",
          variant: "destructive"
        })
      }
    } catch (error) {
      console.error("获取产品分类列表时出错:", error)
      toast({
        title: "错误",
        description: "获取产品分类列表时发生错误",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchCategories()
  }, [fetchCategories])

  // 导出Excel文件
  const handleExport = () => {
    // 创建工作簿
    const wb = XLSX.utils.book_new();
    
    // 使用明确的列顺序创建表头
    const headers = ["ID", "中文名称", "英文名称", "描述", "产品数量", "创建时间", "更新时间"];
    const worksheetData = [headers];
    
    // 添加数据行（即使没有数据也要添加表头）
    categories.forEach(category => {
      worksheetData.push([
        category.id,
        category.name_cn,
        category.name_en || "",
        category.description || "",
        category.productCount.toString(), // 转换为字符串
        new Date(category.createdAt).toLocaleString(),
        new Date(category.updatedAt).toLocaleString()
      ]);
    });
    
    // 创建工作表
    const ws = XLSX.utils.aoa_to_sheet(worksheetData);
    
    // 设置列宽
    const colWidths = [
      { wch: 20 }, // ID
      { wch: 20 }, // 中文名称
      { wch: 20 }, // 英文名称
      { wch: 30 }, // 描述
      { wch: 10 }, // 产品数量
      { wch: 20 }, // 创建时间
      { wch: 20 }  // 更新时间
    ];
    ws["!cols"] = colWidths;

    // 将工作表添加到工作簿
    XLSX.utils.book_append_sheet(wb, ws, "产品分类");

    // 导出文件
    XLSX.writeFile(wb, "产品分类.xlsx");
    
    toast({
      title: "导出成功",
      description: categories.length > 0 
        ? "产品分类已导出为Excel文件" 
        : "已导出Excel模板文件（无数据）"
    });
  };

  // 处理文件上传
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 重置文件输入
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    // 检查文件类型
    if (!file.name.endsWith(".xlsx") && !file.name.endsWith(".xls")) {
      toast({
        title: "错误",
        description: "请上传Excel文件 (.xlsx 或 .xls)",
        variant: "destructive"
      });
      return;
    }

    try {
      // 读取Excel文件
      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const data = new Uint8Array(event.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: "array" });
          
          // 获取第一个工作表
          const worksheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[worksheetName];
          
          // 转换为JSON
          const jsonData: any[] = XLSX.utils.sheet_to_json(worksheet);
          
          // 发送到服务器导入
          const response = await fetch("/api/products/categories/import", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ categories: jsonData }),
          });

          const result = await response.json();

          if (response.ok) {
            toast({
              title: "导入成功",
              description: `成功导入 ${result.importedCount} 个分类`
            });
            fetchCategories(); // 刷新数据
          } else {
            toast({
              title: "导入失败",
              description: result.error || "导入过程中发生错误",
              variant: "destructive"
            });
          }
        } catch (error) {
          console.error("解析Excel文件时出错:", error);
          toast({
            title: "错误",
            description: "解析Excel文件时发生错误",
            variant: "destructive"
          });
        }
      };
      reader.readAsArrayBuffer(file);
    } catch (error) {
      console.error("处理文件时出错:", error);
      toast({
        title: "错误",
        description: "处理文件时发生错误",
        variant: "destructive"
      });
    }
  };

  // 处理表单输入变化
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  // 提交新增分类表单
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const response = await fetch('/api/products/categories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name_cn: formData.name_cn,
          name_en: formData.name_en || null,
          description: formData.description || null,
        }),
      })

      const data = await response.json()
      
      if (response.ok) {
        toast({
          title: "成功",
          description: "产品分类创建成功"
        })
        setIsAddDialogOpen(false)
        setFormData({ name_cn: "", name_en: "", description: "" })
        fetchCategories()
      } else {
        console.error("创建产品分类失败:", data.error)
        toast({
          title: "错误",
          description: data.error || "创建产品分类失败",
          variant: "destructive"
        })
      }
    } catch (error) {
      console.error("创建产品分类时出错:", error)
      toast({
        title: "错误",
        description: "创建产品分类时发生错误",
        variant: "destructive"
      })
    }
  }

  // 提交编辑分类表单
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!editingCategory) return
    
    try {
      const response = await fetch(`/api/products/categories`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: editingCategory.id,
          name_cn: formData.name_cn,
          name_en: formData.name_en || null,
          description: formData.description || null,
        }),
      })

      const data = await response.json()
      
      if (response.ok) {
        toast({
          title: "成功",
          description: "产品分类更新成功"
        })
        setIsEditDialogOpen(false)
        setEditingCategory(null)
        setFormData({ name_cn: "", name_en: "", description: "" })
        fetchCategories()
      } else {
        console.error("更新产品分类失败:", data.error)
        toast({
          title: "错误",
          description: data.error || "更新产品分类失败",
          variant: "destructive"
        })
      }
    } catch (error) {
      console.error("更新产品分类时出错:", error)
      toast({
        title: "错误",
        description: "更新产品分类时发生错误",
        variant: "destructive"
      })
    }
  }

  // 删除分类
  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/products/categories`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id }),
      })

      const data = await response.json()
      
      if (response.ok) {
        toast({
          title: "成功",
          description: "产品分类删除成功"
        })
        fetchCategories()
      } else {
        console.error("删除产品分类失败:", data.error)
        toast({
          title: "错误",
          description: data.error || "删除产品分类失败",
          variant: "destructive"
        })
      }
    } catch (error) {
      console.error("删除产品分类时出错:", error)
      toast({
        title: "错误",
        description: "删除产品分类时发生错误",
        variant: "destructive"
      })
    }
  }

  // 打开编辑对话框
  const openEditDialog = (category: ProductCategory) => {
    setEditingCategory(category)
    setFormData({
      name_cn: category.name_cn,
      name_en: category.name_en || "",
      description: category.description || ""
    })
    setIsEditDialogOpen(true)
  }

  // 过滤分类数据
  const filteredCategories = categories.filter(category => 
    category.name_cn.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (category.name_en && category.name_en.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (category.description && category.description.toLowerCase().includes(searchTerm.toLowerCase()))
  )

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">产品分类管理</h1>
            <p className="text-muted-foreground">管理产品分类信息</p>
          </div>
          <div className="flex space-x-2">
            <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
              <Upload className="h-4 w-4 mr-2" />
              导入
            </Button>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept=".xlsx,.xls" 
              onChange={(e) => handleFileUpload(e)}
            />
            <Button variant="outline" onClick={handleExport}>
              <Download className="h-4 w-4 mr-2" />
              导出
            </Button>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  新增分类
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <form onSubmit={handleSubmit}>
                  <DialogHeader>
                    <DialogTitle>新增产品分类</DialogTitle>
                    <DialogDescription>
                      添加新的产品分类信息
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="name_cn">中文名称 *</Label>
                      <Input
                        id="name_cn"
                        name="name_cn"
                        value={formData.name_cn}
                        onChange={handleInputChange}
                        placeholder="输入中文名称"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="name_en">英文名称</Label>
                      <Input
                        id="name_en"
                        name="name_en"
                        value={formData.name_en}
                        onChange={handleInputChange}
                        placeholder="输入英文名称"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="description">描述</Label>
                      <Textarea
                        id="description"
                        name="description"
                        value={formData.description}
                        onChange={handleInputChange}
                        placeholder="输入分类描述"
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type="submit">创建分类</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Categories Management */}
        <Card>
          <CardHeader>
            <CardTitle>分类列表</CardTitle>
            <CardDescription>管理产品分类信息</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-4 mb-6">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="搜索分类..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              {loading && (
                <div className="flex items-center text-sm text-muted-foreground">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-muted-foreground mr-2" />
                  加载中...
                </div>
              )}
            </div>

            {/* Categories Table */}
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>中文名称</TableHead>
                  <TableHead>英文名称</TableHead>
                  <TableHead>描述</TableHead>
                  <TableHead>产品数</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCategories.map((category) => (
                  <TableRow key={category.id}>
                    <TableCell className="font-medium">{category.name_cn}</TableCell>
                    <TableCell>{category.name_en || "-"}</TableCell>
                    <TableCell>
                      {category.description ? (
                        <span className="text-muted-foreground">{category.description}</span>
                      ) : (
                        "-"
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{category.productCount}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openEditDialog(category)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(category.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredCategories.length === 0 && !loading && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground">
                      暂无数据
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Edit Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <form onSubmit={handleEditSubmit}>
              <DialogHeader>
                <DialogTitle>编辑产品分类</DialogTitle>
                <DialogDescription>
                  修改产品分类信息
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-name_cn">中文名称 *</Label>
                  <Input
                    id="edit-name_cn"
                    name="name_cn"
                    value={formData.name_cn}
                    onChange={handleInputChange}
                    placeholder="输入中文名称"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-name_en">英文名称</Label>
                  <Input
                    id="edit-name_en"
                    name="name_en"
                    value={formData.name_en}
                    onChange={handleInputChange}
                    placeholder="输入英文名称"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-description">描述</Label>
                  <Textarea
                    id="edit-description"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="输入分类描述"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit">更新分类</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  )
}