"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MainLayout } from "@/components/layout/main-layout"
import { Search, Plus, Package, TrendingUp, Users, DollarSign, Edit, Eye, MoreHorizontal, Upload, Download } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useRouter } from 'next/navigation';
import { toast } from "@/components/ui/use-toast"
import * as XLSX from "xlsx"

// 定义产品类型
type Product = {
  id: string;
  name_en: string;
  name_cn: string;
  category: string;
  description_en: string;
  description_cn: string;
  price: number;
  minInvestment: number;
  riskLevel: string;
  status: string;
  clients: number;
  totalInvested: number;
  performance: number;
  features: string[];
  unit: string;
  sku: string;
  images: string[]; // 添加图片数组
  createdAt: Date;
  updatedAt: Date;
};

// 定义产品类别类型
type Category = {
  id: string;
  name: string;
  description: string;
  productCount: number;
  createdAt: Date;
  updatedAt: Date;
};

const statusColors = {
  活跃: "bg-green-100 text-green-800",
  有限: "bg-yellow-100 text-yellow-800",
  不活跃: "bg-red-100 text-red-800",
  其他: "bg-gray-100 text-gray-800",
};

const riskColors = {
  低: "bg-green-100 text-green-800",
  中: "bg-yellow-100 text-yellow-800",
  高: "bg-orange-100 text-orange-800",
  很高: "bg-red-100 text-red-800",
  其他: "bg-gray-100 text-gray-800",
};

// 自定义 Hook 用于管理产品数据
function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });
  
  const fetchProducts = useCallback(async (search: string, category: string, page: number) => {
    try {
      console.log('fetchProducts called with:', { search, category, page }); // 添加日志
      setLoading(true);
      const params = new URLSearchParams({
        search,
        category: category !== "全部" ? category : "",
        page: page.toString(),
        limit: "10"
      });
      
      const url = `/api/products?${params}`;
      console.log('Fetching from URL:', url); // 添加日志
      
      const response = await fetch(url);
      const data = await response.json();
      
      console.log('API response:', data); // 添加日志
      
      if (response.ok) {
        setProducts(data.products);
        setPagination({
          page: data.pagination.page,
          totalPages: data.pagination.totalPages,
          total: data.pagination.total,
        });
      } else {
        console.error("获取产品列表失败:", data.error);
      }
    } catch (error) {
      console.error("获取产品列表时出错:", error);
    } finally {
      setLoading(false);
    }
  }, []);
  
  return { products, loading, pagination, fetchProducts, setPagination };
}

export default function ProductsPage() {
  const router = useRouter();
  type CategoryOption = { id: string; name?: string; name_cn: string; name_en?: string | null };
  const [categories, setCategories] = useState<CategoryOption[]>([{ id: 'all', name_cn: '全部', name_en: 'All' }]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("全部");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchTerm);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { products, loading, pagination, fetchProducts, setPagination } = useProducts();

  // 防抖处理搜索
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 300); // 300ms 防抖延迟

    return () => clearTimeout(timer);
  }, [searchTerm]);

  // 从API获取产品类别数据
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoadingCategories(true);
        const response = await fetch('/api/products/categories');
        const data = await response.json();
        
        if (response.ok) {
          const options: CategoryOption[] = data.map((cat: any) => ({ id: cat.id, name_cn: cat.name_cn, name_en: cat.name_en }));
          setCategories([{ id: 'all', name_cn: '全部', name_en: 'All' }, ...options]);
        } else {
          console.error("获取产品类别失败:", data.error);
          // 如果API失败，使用默认类别（包含中英文占位）
          setCategories([
            { id: 'all', name_cn: '全部', name_en: 'All' },
            { id: 'auto', name_cn: '汽车配件', name_en: 'Automotive' },
            { id: 'lighting', name_cn: '照明设备', name_en: 'Lighting' },
            { id: 'electronics', name_cn: '电子产品', name_en: 'Electronics' },
            { id: 'machinery', name_cn: '机械设备', name_en: 'Machinery' },
          ]);
        }
      } catch (error) {
        console.error("获取产品类别时出错:", error);
        // 如果出错，使用默认类别（包含中英文占位）
        setCategories([
          { id: 'all', name_cn: '全部', name_en: 'All' },
          { id: 'auto', name_cn: '汽车配件', name_en: 'Automotive' },
          { id: 'lighting', name_cn: '照明设备', name_en: 'Lighting' },
          { id: 'electronics', name_cn: '电子产品', name_en: 'Electronics' },
          { id: 'machinery', name_cn: '机械设备', name_en: 'Machinery' },
        ]);
      } finally {
        setLoadingCategories(false);
      }
    };

    fetchCategories();
  }, []);

  // 获取产品数据 - 只在搜索条件变化时执行
  useEffect(() => {
    fetchProducts(debouncedSearchTerm, selectedCategory, 1); // 搜索时重置到第一页
  }, [debouncedSearchTerm, selectedCategory, fetchProducts]);

  const handlePageChange = useCallback((newPage: number) => {
    console.log('handlePageChange called with newPage:', newPage);
    console.log('Current pagination state:', pagination);
    // 确保新页面在有效范围内
    const validPage = Math.max(1, Math.min(newPage, pagination.totalPages));
    if (validPage !== pagination.page) {
      console.log('Fetching products for page:', validPage);
      fetchProducts(debouncedSearchTerm, selectedCategory, validPage);
    } else {
      console.log('Page unchanged or out of range:', newPage, 'Current page:', pagination.page, 'Total pages:', pagination.totalPages);
    }
  }, [debouncedSearchTerm, selectedCategory, fetchProducts, pagination]);

  // 导出Excel文件
  const handleExport = async () => {
    try {
      // 获取所有产品数据
      const response = await fetch('/api/products/export');
      const exportData = await response.json();
      
      if (!response.ok) {
        throw new Error(exportData.error || '导出失败');
      }

      // 创建工作簿
      const wb = XLSX.utils.book_new();
      
      // 使用明确的列顺序创建表头
      const headers = [
        "ID", "SKU", "中文名称", "英文名称", "类别", "中文描述", "英文描述", 
        "单价", "单位", "重量", "体积", "HS编码", "规格", "包装信息", 
        "认证", "是否激活", "创建时间", "更新时间"
      ];
      const worksheetData = [headers];
      
      // 添加数据行
      exportData.forEach((product: any) => {
        worksheetData.push([
          product.ID,
          product.SKU,
          product.中文名称,
          product.英文名称,
          product.类别,
          product.中文描述,
          product.英文描述,
          product.单价,
          product.单位,
          product.重量,
          product.体积,
          product.HS编码,
          product.规格,
          product.包装信息,
          product.认证,
          product.是否激活,
          product.创建时间,
          product.更新时间
        ]);
      });
      
      // 创建工作表
      const ws = XLSX.utils.aoa_to_sheet(worksheetData);
      
      // 设置列宽
      const colWidths = [
        { wch: 25 }, // ID
        { wch: 20 }, // SKU
        { wch: 25 }, // 中文名称
        { wch: 25 }, // 英文名称
        { wch: 15 }, // 类别
        { wch: 30 }, // 中文描述
        { wch: 30 }, // 英文描述
        { wch: 10 }, // 单价
        { wch: 10 }, // 单位
        { wch: 10 }, // 重量
        { wch: 10 }, // 体积
        { wch: 15 }, // HS编码
        { wch: 20 }, // 规格
        { wch: 20 }, // 包装信息
        { wch: 20 }, // 认证
        { wch: 10 }, // 是否激活
        { wch: 20 }, // 创建时间
        { wch: 20 }  // 更新时间
      ];
      ws["!cols"] = colWidths;

      // 将工作表添加到工作簿
      XLSX.utils.book_append_sheet(wb, ws, "产品数据");

      // 导出文件
      XLSX.writeFile(wb, "产品数据.xlsx");
      
      toast({
        title: "导出成功",
        description: `产品数据已导出为Excel文件，共${exportData.length}条记录`
      });
    } catch (error) {
      console.error("导出产品数据时出错:", error);
      toast({
        title: "导出失败",
        description: "导出产品数据时发生错误",
        variant: "destructive"
      });
    }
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
          const response = await fetch("/api/products/import", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ products: jsonData }),
          });

          const result = await response.json();

          if (response.ok) {
            toast({
              title: "导入成功",
              description: `成功导入 ${result.importedCount} 个产品`
            });
            fetchProducts(debouncedSearchTerm, selectedCategory, 1); // 刷新数据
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

  // 移除整页加载，避免输入框失焦；改为局部加载指示

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">产品管理</h1>
            <p className="text-muted-foreground">管理产品目录与定价</p>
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
            <Button onClick={() => router.push('/products/create')}>
              <Plus className="h-4 w-4 mr-2" />
              新增产品
            </Button>
          </div>
        </div>

        {/* Product Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">产品总数</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{pagination.total}</div>
              <p className="text-xs text-muted-foreground">可用产品</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">上架产品</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{products.filter((p) => p.status === "活跃" || p.status === "Active").length}</div>
              <p className="text-xs text-muted-foreground">当前上架</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">客户总数</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{products.reduce((sum, p) => sum + p.clients, 0)}</div>
              <p className="text-xs text-muted-foreground">所有产品客户数</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">管理资产总额</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                ${Math.round(products.reduce((sum, p) => sum + p.totalInvested, 0) / 1000000).toFixed(1)}M
              </div>
              <p className="text-xs text-muted-foreground">管理资产</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">有图产品</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{products.filter((p) => p.images && p.images.length > 0).length}</div>
              <p className="text-xs text-muted-foreground">已上传图片</p>
            </CardContent>
          </Card>
        </div>

        {/* Products Management */}
        <Card>
          <CardHeader>
            <CardTitle>产品管理</CardTitle>
            <CardDescription>管理外贸产品</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-4 mb-6">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  ref={searchInputRef}
                  placeholder="搜索产品..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                  }}
                  className="pl-10"
                />
              </div>
              <Select value={selectedCategory} onValueChange={setSelectedCategory} disabled={loadingCategories}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder={loadingCategories ? "加载类别中..." : "选择类别"} />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.name_cn}>
                      {category.name_cn}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {loading && (
                <div className="flex items-center text-sm text-muted-foreground">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-muted-foreground mr-2" />
                  加载中...
                </div>
              )}
            </div>

            {/* Products Table */}
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>产品 (EN)</TableHead>
                  <TableHead>产品 (CN)</TableHead>
                  <TableHead>类别</TableHead>
                  <TableHead>SKU</TableHead>
                  <TableHead>单位</TableHead>
                  <TableHead>单价</TableHead>
                  <TableHead>主图</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{product.name_en}</p>
                        <p className="text-sm text-muted-foreground">{product.description_en}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{product.name_cn}</p>
                        <p className="text-sm text-muted-foreground">{product.description_cn}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{product.category}</Badge>
                    </TableCell>
                    <TableCell>
                      <p className="font-mono text-sm">{product.sku}</p>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{product.unit}</Badge>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">${product.price?.toLocaleString() || '0'}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      {product.images && product.images.length > 0 ? (
                        <img 
                          src={product.images[0]} 
                          alt="主图" 
                          className="w-12 h-12 object-cover rounded border"
                        />
                      ) : (
                        <div className="w-12 h-12 bg-gray-200 rounded border flex items-center justify-center">
                          <span className="text-xs text-gray-500">无图</span>
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => router.push(`/products/${product.id}`)}>
                            <Eye className="mr-2 h-4 w-4" />
                            查看/编辑
                          </DropdownMenuItem>
                          <DropdownMenuItem>导出数据</DropdownMenuItem>
                          <DropdownMenuItem>关联订单</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {/* Pagination Controls */}
            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-between mt-6">
                <div className="text-sm text-muted-foreground">
                  显示第 {(pagination.page - 1) * 10 + 1}-{Math.min(pagination.page * 10, pagination.total)} 条，
                  共 {pagination.total} 条
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      console.log('Previous page button clicked, current page:', pagination.page);
                      handlePageChange(pagination.page - 1);
                    }}
                    disabled={pagination.page === 1}
                  >
                    上一页
                  </Button>
                  
                  {/* 页码显示逻辑 */}
                  <div className="flex items-center space-x-1">
                    {(() => {
                      const pages = [];
                      const totalPages = pagination.totalPages;
                      const currentPage = pagination.page;
                      
                      // 确定要显示的页码范围
                      let startPage = Math.max(1, currentPage - 2);
                      let endPage = Math.min(totalPages, currentPage + 2);
                      
                      // 如果范围不足以显示5页，则扩展范围
                      if (endPage - startPage < 4) {
                        if (startPage === 1) {
                          endPage = Math.min(totalPages, startPage + 4);
                        } else if (endPage === totalPages) {
                          startPage = Math.max(1, endPage - 4);
                        }
                      }
                      
                      // 添加第一页（如果不在范围内）
                      if (startPage > 1) {
                        pages.push(
                          <Button
                            key={1}
                            variant={pagination.page === 1 ? "default" : "outline"}
                            size="sm"
                            onClick={() => {
                              console.log('First page button clicked');
                              handlePageChange(1);
                            }}
                          >
                            1
                          </Button>
                        );
                        if (startPage > 2) {
                          pages.push(
                            <span key="ellipsis-start" className="px-2">...</span>
                          );
                        }
                      }
                      
                      // 添加中间页码
                      for (let i = startPage; i <= endPage; i++) {
                        pages.push(
                          <Button
                            key={i}
                            variant={pagination.page === i ? "default" : "outline"}
                            size="sm"
                            onClick={() => {
                              console.log('Page number button clicked, page:', i);
                              handlePageChange(i);
                            }}
                          >
                            {i}
                          </Button>
                        );
                      }
                      
                      // 添加最后一页（如果不在范围内）
                      if (endPage < totalPages) {
                        if (endPage < totalPages - 1) {
                          pages.push(
                            <span key="ellipsis-end" className="px-2">...</span>
                          );
                        }
                        pages.push(
                          <Button
                            key={totalPages}
                            variant={pagination.page === totalPages ? "default" : "outline"}
                            size="sm"
                            onClick={() => {
                              console.log('Last page button clicked, page:', totalPages);
                              handlePageChange(totalPages);
                            }}
                          >
                            {totalPages}
                          </Button>
                        );
                      }
                      
                      return pages;
                    })()}
                  </div>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      console.log('Next page button clicked, current page:', pagination.page);
                      handlePageChange(pagination.page + 1);
                    }}
                    disabled={pagination.page === pagination.totalPages}
                  >
                    下一页
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Product Categories */}
        <Card>
          <CardHeader>
            <CardTitle>产品类别</CardTitle>
            <CardDescription>按类别查看产品概览</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {categories.slice(1).map((category) => {
                const displayName = category.name_cn;
                const categoryProducts = products.filter((p) => 
                  p.category.toLowerCase().includes(displayName.toLowerCase())
                );
                const totalProducts = categoryProducts.length;

                return (
                  <div key={category.id} className="p-4 border rounded-lg">
                    <h3 className="font-medium mb-2">{displayName}</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">产品数:</span>
                        <span className="font-medium">{totalProducts}</span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}