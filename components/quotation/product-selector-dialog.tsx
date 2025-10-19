"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
  Search,
  Package,
} from "lucide-react";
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

interface ProductSelectorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onProductsSelect: (products: Product[]) => void;
  existingProducts: Product[];
}

// Helper function to get product name
const getProductName = (product: Product) => {
  return product.name || product.name_en || '未命名产品';
};

export function ProductSelectorDialog({
  open,
  onOpenChange,
  onProductsSelect,
  existingProducts
}: ProductSelectorDialogProps) {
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

  // 获取产品类别数据
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch('/api/products/categories');
        const data = await response.json();
        
        if (response.ok) {
          // 添加"全部"选项作为第一个选项
          setCategories([{ id: 'all', name: '全部' }, ...data]);
        }
      } catch (error) {
        console.error('获取产品类别时出错:', error);
      }
    };

    fetchCategories();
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
          (product: Product) => !existingProducts.some(info => info.id === product.id)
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

  // 初始加载产品数据
  useEffect(() => {
    if (open) {
      fetchProducts();
    }
  }, [open]);

  // 当搜索条件或分类改变时重新获取数据
  useEffect(() => {
    if (open) {
      fetchProducts(1); // 重置到第一页
    }
  }, [searchTerm, selectedCategory, open]);

  // 处理页面切换
  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      fetchProducts(newPage);
    }
  };

  // Check if a product is already selected
  const isSelected = (productId: string) => {
    return selectedProducts.some(item => item.id === productId) || 
           existingProducts.some(info => info.id === productId);
  };

  // Handle checkbox change
  const handleCheckboxChange = (product: Product, checked: boolean) => {
    if (checked) {
      setSelectedProducts([...selectedProducts, product]);
      // 设置数量，默认为1
      setQuantities(prev => ({
        ...prev,
        [product.id]: prev[product.id] || 1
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
    
    onProductsSelect(productsWithQuantities);
    onOpenChange(false);
    
    // 重置状态
    setSelectedProducts([]);
    setQuantities({});
    setSearchTerm("");
    setSelectedCategory("全部");
  };

  // Handle cancel
  const handleCancel = () => {
    onOpenChange(false);
    
    // 重置状态
    setSelectedProducts([]);
    setQuantities({});
    setSearchTerm("");
    setSelectedCategory("全部");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>选择报价产品</DialogTitle>
          <DialogDescription>选择要添加到报价中的产品</DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-6">
          {/* Search and filter */}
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

          {/* Product list */}
          <div className="border rounded-md">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12"></TableHead>
                  <TableHead>产品名称</TableHead>
                  <TableHead>SKU</TableHead>
                  <TableHead>单价</TableHead>
                  <TableHead>数量</TableHead>
                  <TableHead>总价</TableHead>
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
                    <TableCell>{product.unitPrice ? product.unitPrice.toFixed(2) : '0.00'}</TableCell>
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
                    <TableCell>{product.unitPrice ? product.unitPrice.toFixed(2) : '0.00'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            
            {/* Pagination Controls */}
            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-between mt-4 p-4">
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
        </div>
        
        <div className="flex justify-end space-x-2">
          <Button variant="outline" onClick={handleCancel}>
            取消
          </Button>
          <Button onClick={handleConfirmSelection} disabled={selectedProducts.length === 0}>
            确认选择 ({selectedProducts.length})
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}