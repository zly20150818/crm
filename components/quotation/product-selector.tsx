"use client";

import { useState } from "react";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { 
  Button 
} from "@/components/ui/button";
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
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import { 
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { 
  Checkbox 
} from "@/components/ui/checkbox";
import {
  Search,
  Plus,
  X,
} from "lucide-react";

interface Product {
  id: string;
  name?: string;
  name_en?: string;
  sku: string;
  unitPrice: number;
  unit: string;
  weight?: number;
  volume?: number;
}

interface SelectedProduct extends Product {
  quantity: number;
}

interface ProductSelectorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  products: Product[];
  selectedProducts: SelectedProduct[];
  onSelectionChange: (products: SelectedProduct[]) => void;
}

export function ProductSelector({
  open,
  onOpenChange,
  products,
  selectedProducts,
  onSelectionChange,
}: ProductSelectorProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [openProductPopover, setOpenProductPopover] = useState(false);
  const [searchProduct, setSearchProduct] = useState("");

  // Filter products based on search term
  const filteredProducts = products.filter(product =>
    product.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.name_en?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Filter products for popover
  const filteredPopoverProducts = products.filter(product =>
    product.name?.toLowerCase().includes(searchProduct.toLowerCase()) ||
    product.name_en?.toLowerCase().includes(searchProduct.toLowerCase()) ||
    product.sku.toLowerCase().includes(searchProduct.toLowerCase())
  );

  // Check if a product is already selected
  const isSelected = (productId: string) => {
    return selectedProducts.some(item => item.id === productId);
  };

  // Handle product selection
  const handleProductSelect = (product: Product) => {
    if (!isSelected(product.id)) {
      const newProduct: SelectedProduct = {
        ...product,
        quantity: quantities[product.id] || 1,
      };
      onSelectionChange([...selectedProducts, newProduct]);
    }
    setOpenProductPopover(false);
    setSearchProduct("");
  };

  // Handle quantity change
  const handleQuantityChange = (productId: string, quantity: number) => {
    setQuantities(prev => ({
      ...prev,
      [productId]: quantity,
    }));

    // Update selected product quantity if it exists
    const updatedProducts = selectedProducts.map(item => 
      item.id === productId ? { ...item, quantity } : item
    );
    onSelectionChange(updatedProducts);
  };

  // Handle checkbox change
  const handleCheckboxChange = (productId: string, checked: boolean) => {
    if (checked) {
      const product = products.find(p => p.id === productId);
      if (product) {
        const newProduct: SelectedProduct = {
          ...product,
          quantity: quantities[productId] || 1,
        };
        onSelectionChange([...selectedProducts, newProduct]);
      }
    } else {
      onSelectionChange(selectedProducts.filter(item => item.id !== productId));
    }
  };

  // Remove a product from selection
  const removeProduct = (productId: string) => {
    onSelectionChange(selectedProducts.filter(item => item.id !== productId));
  };

  // Get product quantity
  const getProductQuantity = (productId: string) => {
    const selected = selectedProducts.find(item => item.id === productId);
    return selected ? selected.quantity : quantities[productId] || 1;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>选择报价产品</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Search and manual add */}
          <div className="grid grid-cols-12 gap-3">
            <div className="col-span-8">
              <Popover open={openProductPopover} onOpenChange={setOpenProductPopover}>
                <PopoverTrigger asChild>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start text-muted-foreground"
                  >
                    <Search className="mr-2 h-4 w-4" />
                    搜索产品...
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="p-0" align="start">
                  <Command>
                    <CommandInput 
                      placeholder="搜索产品..." 
                      value={searchProduct}
                      onValueChange={setSearchProduct}
                    />
                    <CommandEmpty>未找到产品</CommandEmpty>
                    <CommandGroup className="max-h-60 overflow-y-auto">
                      {filteredPopoverProducts.map((product) => (
                        <CommandItem
                          key={product.id}
                          value={product.name || product.name_en || product.sku}
                          onSelect={() => handleProductSelect(product)}
                        >
                          <div>
                            <div>{product.name || product.name_en}</div>
                            <div className="text-xs text-muted-foreground">SKU: {product.sku}</div>
                          </div>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>
            <div className="col-span-4 flex items-end">
              <Input
                placeholder="搜索产品..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {/* Selected products */}
          {selectedProducts.length > 0 && (
            <div>
              <h3 className="text-lg font-medium mb-2">已选择的产品</h3>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>产品名称</TableHead>
                    <TableHead>SKU</TableHead>
                    <TableHead>单价</TableHead>
                    <TableHead>数量</TableHead>
                    <TableHead>小计</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {selectedProducts.map((product) => (
                    <TableRow key={`selected-${product.id}`}>
                      <TableCell>{product.name || product.name_en}</TableCell>
                      <TableCell>{product.sku}</TableCell>
                      <TableCell>{product.unitPrice.toFixed(2)}</TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          min="1"
                          value={product.quantity}
                          onChange={(e) => handleQuantityChange(product.id, parseInt(e.target.value) || 1)}
                          className="w-20"
                        />
                      </TableCell>
                      <TableCell>{(product.unitPrice * product.quantity).toFixed(2)}</TableCell>
                      <TableCell className="text-right">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => removeProduct(product.id)}
                        >
                          <X className="h-4 w-4 text-red-500" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {/* Product list */}
          <div>
            <h3 className="text-lg font-medium mb-2">产品列表</h3>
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
                  {filteredProducts.map((product) => (
                    <TableRow 
                      key={product.id} 
                      className={isSelected(product.id) ? "bg-muted" : ""}
                    >
                      <TableCell>
                        <Checkbox
                          checked={isSelected(product.id)}
                          onCheckedChange={(checked) => handleCheckboxChange(product.id, !!checked)}
                        />
                      </TableCell>
                      <TableCell>
                        <div>{product.name || product.name_en}</div>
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
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              取消
            </Button>
            <Button onClick={() => onOpenChange(false)}>
              确认选择 ({selectedProducts.length})
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}