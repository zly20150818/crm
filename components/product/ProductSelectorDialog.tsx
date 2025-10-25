// components/product/ProductSelectorDialog.tsx
// 简化的产品选择器对话框组件（替代原来的报价模块组件）

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Search, Plus, X } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  sku: string;
  unitPrice: number;
  unit: string;
  weight?: number;
  volume?: number;
  quantity?: number;
}

interface ProductSelectorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onProductsSelect: (selectedProducts: Product[]) => void;
  existingProducts: Product[];
}

export const ProductSelectorDialog: React.FC<ProductSelectorDialogProps> = ({
  open,
  onOpenChange,
  onProductsSelect,
  existingProducts
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [products] = useState<Product[]>([
    // 示例产品数据
    {
      id: '1',
      name: 'LED灯泡',
      sku: 'LED-001',
      unitPrice: 2.5,
      unit: '个',
      weight: 0.1,
      volume: 0.001
    },
    {
      id: '2',
      name: 'LED灯管',
      sku: 'LED-002',
      unitPrice: 8.0,
      unit: '根',
      weight: 0.3,
      volume: 0.002
    },
    {
      id: '3',
      name: 'LED面板灯',
      sku: 'LED-003',
      unitPrice: 15.0,
      unit: '个',
      weight: 0.5,
      volume: 0.005
    }
  ]);
  
  const [selectedProducts, setSelectedProducts] = useState<Product[]>([]);
  
  const filteredProducts = products.filter(product => 
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  const handleSelectProduct = (product: Product) => {
    // 检查是否已选择
    if (!selectedProducts.some(p => p.id === product.id)) {
      setSelectedProducts([...selectedProducts, { ...product, quantity: 100 }]);
    }
  };
  
  const handleQuantityChange = (productId: string, quantity: number) => {
    setSelectedProducts(selectedProducts.map(product => 
      product.id === productId ? { ...product, quantity: Math.max(1, quantity) } : product
    ));
  };
  
  const handleRemoveProduct = (productId: string) => {
    setSelectedProducts(selectedProducts.filter(product => product.id !== productId));
  };
  
  const handleConfirm = () => {
    onProductsSelect(selectedProducts);
    onOpenChange(false);
    setSelectedProducts([]);
  };
  
  const handleClose = () => {
    onOpenChange(false);
    setSelectedProducts([]);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>选择产品</DialogTitle>
          <DialogDescription>
            从产品库中选择要添加的产品
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* 搜索和筛选 */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="搜索产品名称或SKU..."
                className="pl-8"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="产品分类" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部分类</SelectItem>
                <SelectItem value="lighting">照明设备</SelectItem>
                <SelectItem value="electronics">电子设备</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          {/* 已选择的产品 */}
          {selectedProducts.length > 0 && (
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-2">已选择的产品</h3>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>产品</TableHead>
                    <TableHead>SKU</TableHead>
                    <TableHead>数量</TableHead>
                    <TableHead>单价</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {selectedProducts.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell>{product.name}</TableCell>
                      <TableCell>{product.sku}</TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          min="1"
                          value={product.quantity || 1}
                          onChange={(e) => handleQuantityChange(product.id, parseInt(e.target.value) || 1)}
                          className="w-20"
                        />
                      </TableCell>
                      <TableCell>{product.unitPrice.toFixed(2)}</TableCell>
                      <TableCell className="text-right">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => handleRemoveProduct(product.id)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
          
          {/* 产品列表 */}
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>产品名称</TableHead>
                  <TableHead>SKU</TableHead>
                  <TableHead>单价</TableHead>
                  <TableHead>单位</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProducts.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell>{product.name}</TableCell>
                    <TableCell>{product.sku}</TableCell>
                    <TableCell>{product.unitPrice.toFixed(2)}</TableCell>
                    <TableCell>{product.unit}</TableCell>
                    <TableCell className="text-right">
                      <Button 
                        size="sm" 
                        onClick={() => handleSelectProduct(product)}
                        disabled={selectedProducts.some(p => p.id === product.id)}
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        添加
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          
          {/* 操作按钮 */}
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={handleClose}>
              取消
            </Button>
            <Button 
              onClick={handleConfirm}
              disabled={selectedProducts.length === 0}
            >
              确认选择 ({selectedProducts.length})
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};