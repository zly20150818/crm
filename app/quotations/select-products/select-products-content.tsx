"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { 
  Input 
} from "@/components/ui/input";
import { 
  Label 
} from "@/components/ui/label";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Checkbox 
} from "@/components/ui/checkbox";
import {
  ArrowLeft,
  Search,
  Package,
  X,
} from "lucide-react";
import { MainLayout } from "@/components/layout/main-layout";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Product {
  id: string;
  name: string;
  name_en?: string;
  sku: string;
  unitPrice: number;
  unit: string;
  weight?: number;
  volume?: number;
}

// Helper function to get product name
const getProductName = (product: Product) => {
  return product.name || product.name_en || '未命名产品';
};

export default function SelectProductsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProducts, setSelectedProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  // 添加分页和分类状态
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
    limit: 10
  });
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("全部");

  // 获取回调URL
  const callbackUrl = searchParams.get('callbackUrl') || '/quotations/create/single-page';

  // 获取已选择的产品信息（如果有的话）
  const [selectedProductInfo, setSelectedProductInfo] = useState<{id: string, quantity: number}[]>([]);

  useEffect(() => {
    // 从localStorage中读取已选择的产品信息
    const storedSelectedProductInfo = localStorage.getItem('selectedProductInfo');
    if (storedSelectedProductInfo) {
      try {
        const info = JSON.parse(storedSelectedProductInfo);
        setSelectedProductInfo(Array.isArray(info) ? info : []);
      } catch (error) {
        console.error('解析已选择产品信息时出错:', error);
        setSelectedProductInfo([]);
      }
      // 清除localStorage中的数据
      localStorage.removeItem('selectedProductInfo');
    }
  }, []);

  // 获取产品类别数据和初始产品数据
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // 并行获取类别和产品数据
        const [categoriesResponse, productsResponse] = await Promise.all([
          fetch('/api/products/categories'),
          fetch('/api/products?page=1&limit=10')
        ]);
        
        // 处理类别数据
        const categoriesData = await categoriesResponse.json();
        if (categoriesResponse.ok) {
          // 添加"全部"选项作为第一个选项
          setCategories([{ id: 'all', name: '全部' }, ...categoriesData]);
        }
        
        // 处理产品数据
        const productsData = await productsResponse.json();
        if (productsResponse.ok) {
          // 确保产品数据使用unitPrice字段
          const productsWithUnitPrice = (productsData.products || []).map((product: any) => ({
            ...product,
            unitPrice: product.unitPrice ?? product.price ?? 0  // 使用unitPrice，如果不存在则使用price，如果都不存在则默认为0
          }));
          
          // 过滤掉已选择的产品
          const filteredProducts = productsWithUnitPrice.filter(
            (product: Product) => !selectedProductInfo.some(info => info.id === product.id)
          );
          
          setProducts(filteredProducts);
          setPagination({
            page: productsData.pagination.page,
            totalPages: productsData.pagination.totalPages,
            total: productsData.pagination.total,
            limit: productsData.pagination.limit
          });
        }
      } catch (error) {
        console.error('获取初始数据时出错:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // 获取产品数据
  const fetchProducts = async (page: number = 1) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        search: searchTerm,
        category: selectedCategory !== "全部" ? selectedCategory : "",
        page: page.toString(),
        limit: pagination.limit.toString()
      });
      
      const response = await fetch(`/api/products?${params}`);
      const data = await response.json();
      
      if (response.ok) {
        // 确保产品数据使用unitPrice字段
        const productsWithUnitPrice = (data.products || []).map((product: any) => ({
          ...product,
          unitPrice: product.unitPrice ?? product.price ?? 0  // 使用unitPrice，如果不存在则使用price，如果都不存在则默认为0
        }));
        
        // 过滤掉已选择的产品
        const filteredProducts = productsWithUnitPrice.filter(
          (product: Product) => !selectedProductInfo.some(info => info.id === product.id)
        );
        
        setProducts(filteredProducts);
        setPagination({
          page: data.pagination.page,
          totalPages: data.pagination.totalPages,
          total: data.pagination.total,
          limit: data.pagination.limit
        });
      }
    } catch (error) {
      console.error('获取产品数据时出错:', error);
    } finally {
      setLoading(false);
    }
  };

  // 当搜索条件或分类改变时重新获取数据
  useEffect(() => {
    fetchProducts(1); // 重置到第一页
  }, [searchTerm, selectedCategory]);

  // 处理页面切换
  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      fetchProducts(newPage);
    }
  };

  // Check if a product is already selected
  const isSelected = (productId: string) => {
    return selectedProducts.some(item => item.id === productId) || 
           selectedProductInfo.some(info => info.id === productId);
  };

  // Handle checkbox change
  const handleCheckboxChange = (product: Product, checked: boolean) => {
    if (checked) {
      setSelectedProducts([...selectedProducts, product]);
      // 设置数量，如果之前已存在则使用之前的数量，否则默认为1
      const existingInfo = selectedProductInfo.find(info => info.id === product.id);
      setQuantities(prev => ({
        ...prev,
        [product.id]: existingInfo ? existingInfo.quantity : (prev[product.id] || 1)
      }));
    } else {
      setSelectedProducts(selectedProducts.filter(item => item.id !== product.id));
      // 移除数量设置
      const newQuantities = { ...quantities };
      delete newQuantities[product.id];
      setQuantities(newQuantities);
    }
  };

  // Handle quantity change
  const handleQuantityChange = (productId: string, quantity: number) => {
    setQuantities(prev => ({
      ...prev,
      [productId]: quantity,
    }));
  };

  // Remove a product from selection
  const removeProduct = (productId: string) => {
    setSelectedProducts(selectedProducts.filter(item => item.id !== productId));
    // 移除数量设置
    const newQuantities = { ...quantities };
    delete newQuantities[productId];
    setQuantities(newQuantities);
  };

  // Get product quantity
  const getProductQuantity = (productId: string) => {
    return quantities[productId] || 1;
  };

  // Handle confirm selection
  const handleConfirmSelection = () => {
    // 准备选中的产品数据，包含数量信息
    const productsWithQuantities = selectedProducts.map(product => ({
      ...product,
      quantity: getProductQuantity(product.id)
    }));
    
    // 将数据传递回父页面
    if (window.opener) {
      window.opener.postMessage({
        type: 'PRODUCTS_SELECTED',
        products: productsWithQuantities
      }, window.location.origin);
      
      // 关闭当前窗口并返回到回调URL
      window.close();
    } else {
      // 如果没有 opener，使用 localStorage 传递数据，然后跳转
      localStorage.setItem('selectedProducts', JSON.stringify(productsWithQuantities));
      router.push(callbackUrl);
    }
  };

  // Handle back
  const handleBack = () => {
    router.push(callbackUrl);
  };

  if (loading && products.length === 0) {
    return (
      <MainLayout>
        <div className="container mx-auto py-6">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            <div className="h-96 bg-gray-200 rounded"></div>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="container mx-auto py-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <Button variant="outline" onClick={handleBack}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              返回
            </Button>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">选择报价产品</h1>
              <p className="text-muted-foreground">选择要添加到报价中的产品</p>
            </div>
          </div>
          <div className="flex space-x-2">
            <Button variant="outline" onClick={handleBack}>
              取消
            </Button>
            <Button onClick={handleConfirmSelection} disabled={selectedProducts.length === 0}>
              确认选择 ({selectedProducts.length})
            </Button>
          </div>
        </div>

        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Search className="mr-2 h-4 w-4" />
                搜索产品
              </CardTitle>
              <CardDescription>通过产品名称、SKU等信息搜索</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4">
                <div className="w-64">
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger>
                      <SelectValue placeholder="选择类别" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category.id} value={category.name}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex-1">
                  <Input
                    placeholder="搜索产品..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Selected products */}

          {/* Product list */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Package className="mr-2 h-4 w-4" />
                产品列表
              </CardTitle>
              <CardDescription>从以下产品中选择要添加到报价中的产品</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="border rounded-md">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12"></TableHead>
                      <TableHead>产品名称</TableHead>
                      <TableHead>SKU</TableHead>
                      <TableHead>单价</TableHead>
                      <TableHead>数量</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {products.map((product) => (
                      <TableRow 
                        key={product.id} 
                        className={isSelected(product.id) ? "bg-muted" : ""}
                      >
                        <TableCell>
                          <Checkbox
                            checked={isSelected(product.id)}
                            onCheckedChange={(checked) => handleCheckboxChange(product, !!checked)}
                          />
                        </TableCell>
                        <TableCell>
                          <div>{getProductName(product)}</div>
                          <div className="text-xs text-muted-foreground">
                            {product.unit}
                          </div>
                        </TableCell>
                        <TableCell>{product.sku}</TableCell>
                        <TableCell>{(product.unitPrice || 0).toFixed(2)}</TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Input
                              type="number"
                              min="1"
                              value={getProductQuantity(product.id)}
                              onChange={(e) => handleQuantityChange(product.id, parseInt(e.target.value) || 1)}
                              className="w-20"
                              disabled={!isSelected(product.id)}
                            />
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                
                {/* Pagination Controls */}
                {pagination.totalPages > 1 && (
                  <div className="flex items-center justify-between mt-4">
                    <div className="text-sm text-muted-foreground">
                      显示第 {(pagination.page - 1) * pagination.limit + 1}-{Math.min(pagination.page * pagination.limit, pagination.total)} 条，
                      共 {pagination.total} 条
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePageChange(pagination.page - 1)}
                        disabled={pagination.page === 1}
                      >
                        上一页
                      </Button>
                      
                      <div className="flex items-center space-x-1">
                        {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                          // 计算要显示的页码
                          let startPage = Math.max(1, pagination.page - 2);
                          let endPage = Math.min(pagination.totalPages, startPage + 4);
                          
                          // 如果接近末尾，调整起始页
                          if (endPage - startPage < 4) {
                            startPage = Math.max(1, endPage - 4);
                          }
                          
                          const pageNum = startPage + i;
                          if (pageNum <= endPage) {
                            return (
                              <Button
                                key={pageNum}
                                variant={pagination.page === pageNum ? "default" : "outline"}
                                size="sm"
                                onClick={() => handlePageChange(pageNum)}
                              >
                                {pageNum}
                              </Button>
                            );
                          }
                          return null;
                        })}
                      </div>
                      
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
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </MainLayout>
  );
}