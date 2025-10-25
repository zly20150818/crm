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
import { CostPriceType } from "@/types/trade"

// 定义产品类型
type Product = {
  id: string;
  name_en: string;
  name: string;
  category: string;
  description_en: string;
  description: string;
  price: number;
  costPriceType: CostPriceType; // 添加成本价类型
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
  name_en: string | null;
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
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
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
  type CategoryOption = { id: string; name?: string; name_en?: string | null };
  const [categories, setCategories] = useState<CategoryOption[]>([{ id: 'all', name: '全部', name_en: 'All' }]);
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
          const options: CategoryOption[] = data.map((cat: any) => ({ id: cat.id, name: cat.name, name_en: cat.name_en }));
          setCategories([{ id: 'all', name: '全部', name_en: 'All' }, ...options]);
        } else {
          console.error("获取产品类别失败:", data.error);
          // 如果API失败，使用默认类别（包含中英文占位）
          setCategories([
            { id: 'all', name: '全部', name_en: 'All' },
            { id: 'auto', name: '汽车配件', name_en: 'Automotive' },
            { id: 'lighting', name: '照明设备', name_en: 'Lighting' },
            { id: 'electronics', name: '电子产品', name_en: 'Electronics' },
            { id: 'machinery', name: '机械设备', name_en: 'Machinery' },
          ]);
        }
      } catch (error) {
        console.error("获取产品类别时出错:", error);
        // 如果出错，使用默认类别（包含中英文占位）
        setCategories([
          { id: 'all', name: '全部', name_en: 'All' },
          { id: 'auto', name: '汽车配件', name_en: 'Automotive' },
          { id: 'lighting', name: '照明设备', name_en: 'Lighting' },
          { id: 'electronics', name: '电子产品', name_en: 'Electronics' },
          { id: 'machinery', name: '机械设备', name_en: 'Machinery' },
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
      
      if (!response.ok) {
        throw new Error('导出失败');
      }
      
      const data = await response.json();
      
      // 创建工作簿
      const wb = XLSX.utils.book_new();
      
      // 准备数据
      const exportData = data.products.map((product: Product) => ({
        'SKU': product.sku,
        '中文名称': product.name,
        '英文名称': product.name_en,
        '类别': product.category,
        '单位': product.unit,
        '成本价': product.price,
        '价格类型': product.costPriceType === CostPriceType.INCLUDE_TAX ? '含税价' : '不含税价',
        '最低投资': product.minInvestment,
        '风险等级': product.riskLevel,
        '状态': product.status,
        '客户数': product.clients,
        '总投资': product.totalInvested,
        '业绩': product.performance,
        '创建时间': new Date(product.createdAt).toLocaleDateString('zh-CN')
      }));
      
      // 创建工作表
      const ws = XLSX.utils.json_to_sheet(exportData);
      
      // 添加到工作簿
      XLSX.utils.book_append_sheet(wb, ws, '产品列表');
      
      // 导出文件
      XLSX.writeFile(wb, '产品列表.xlsx');
      
      toast({
        title: "导出成功",
        description: "产品列表已导出为Excel文件",
      });
    } catch (error) {
      console.error('导出Excel时出错:', error);
      toast({
        title: "导出失败",
        description: "导出产品列表时发生错误",
        variant: "destructive",
      });
    }
  };

  // 处理文件上传
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = new Uint8Array(event.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);

        console.log('导入的数据:', jsonData);
        
        toast({
          title: "导入成功",
          description: `成功导入 ${jsonData.length} 条产品数据`,
        });
      } catch (error) {
        console.error('解析Excel文件时出错:', error);
        toast({
          title: "导入失败",
          description: "解析Excel文件时发生错误",
          variant: "destructive",
        });
      }
    };
    reader.readAsArrayBuffer(file);
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="container mx-auto py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
            <div className="h-96 bg-gray-200 rounded"></div>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="container mx-auto py-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold">产品管理</h1>
            <p className="text-muted-foreground">
              管理您的产品目录和库存
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                ref={searchInputRef}
                type="search"
                placeholder="搜索产品..."
                className="pl-8 w-full sm:w-64"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="选择类别" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.name || category.name_en || ''}>
                    {category.name || category.name_en}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={handleExport}>
                    <Download className="h-4 w-4 mr-2" />
                    导出Excel
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => fileInputRef.current?.click()}>
                    <Upload className="h-4 w-4 mr-2" />
                    导入Excel
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <Button onClick={() => router.push('/products/create')}>
                <Plus className="h-4 w-4 mr-2" />
                添加产品
              </Button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                总产品数
              </CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{pagination.total}</div>
              <p className="text-xs text-muted-foreground">
                当前类别下的产品总数
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                平均价格
              </CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                ¥{(products.reduce((sum, product) => sum + product.price, 0) / (products.length || 1)).toFixed(2)}
              </div>
              <p className="text-xs text-muted-foreground">
                所有产品的平均成本价
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                活跃产品
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {products.filter(p => p.status === '活跃').length}
              </div>
              <p className="text-xs text-muted-foreground">
                当前状态为活跃的产品数
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                客户总数
              </CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {products.reduce((sum, product) => sum + product.clients, 0)}
              </div>
              <p className="text-xs text-muted-foreground">
                所有产品的客户总数
              </p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>产品列表</CardTitle>
            <CardDescription>
              管理您的产品目录
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>产品</TableHead>
                  <TableHead>SKU</TableHead>
                  <TableHead>类别</TableHead>
                  <TableHead>成本价</TableHead>
                  <TableHead>价格类型</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell>
                      <div className="font-medium">{product.name}</div>
                      <div className="text-sm text-muted-foreground">
                        {product.name_en}
                      </div>
                    </TableCell>
                    <TableCell>{product.sku}</TableCell>
                    <TableCell>{product.category}</TableCell>
                    <TableCell>
                      <div className="font-medium">¥{product.price.toFixed(2)}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {product.costPriceType === CostPriceType.INCLUDE_TAX ? '含税价' : '不含税价'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={statusColors[product.status as keyof typeof statusColors] || statusColors.其他}>
                        {product.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end space-x-2">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => router.push(`/products/${product.id}`)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => router.push(`/products/${product.id}`)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            
            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-between mt-4">
                <div className="text-sm text-muted-foreground">
                  第 {pagination.page} 页，共 {pagination.totalPages} 页
                </div>
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(pagination.page - 1)}
                    disabled={pagination.page === 1}
                  >
                    上一页
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(pagination.page + 1)}
                    disabled={pagination.page === pagination.totalPages}
                  >
                    下一页
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      
      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls"
        className="hidden"
        onChange={handleFileUpload}
      />
    </MainLayout>
  );
}