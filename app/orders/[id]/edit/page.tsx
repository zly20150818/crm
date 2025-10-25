"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Textarea 
} from "@/components/ui/textarea";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { 
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import {
  ArrowLeft,
  Plus,
  Search,
  Package,
  Trash2,
  Calendar,
  MapPin,
  DollarSign,
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";

// Mock data for customers
const mockCustomers = [
  { id: "cust_001", name: "ABC Trading Co.", company: "ABC Trading Company Ltd.", country: "美国", creditLevel: "A" },
  { id: "cust_002", name: "XYZ Importers Ltd.", company: "XYZ Importers Limited", country: "德国", creditLevel: "B" },
  { id: "cust_003", name: "Global Distributors", company: "Global Distribution Corp", country: "英国", creditLevel: "A" },
  { id: "cust_004", name: "Pacific Trading Corp.", company: "Pacific Trading Corporation", country: "日本", creditLevel: "C" },
  { id: "cust_005", name: "European Buyers Assoc.", company: "European Buyers Association", country: "法国", creditLevel: "A" },
];

// Mock data for products
const mockProducts = [
  { id: "prod_001", name: "高品质LED灯具", sku: "LED-LT-20W", unitPrice: 80.00, unit: "PCS", currency: "USD" },
  { id: "prod_002", name: "LED驱动电源", sku: "LED-PS-20W", unitPrice: 10.00, unit: "PCS", currency: "USD" },
  { id: "prod_003", name: "安装支架", sku: "LED-MNT-001", unitPrice: 1.20, unit: "PCS", currency: "USD" },
  { id: "prod_004", name: "智能控制器", sku: "LED-CTL-001", unitPrice: 25.00, unit: "PCS", currency: "USD" },
  { id: "prod_005", name: "遥控器", sku: "LED-RC-001", unitPrice: 8.50, unit: "PCS", currency: "USD" },
];

// Mock data for the order being edited
const mockOrder = {
  id: "ord_001",
  orderNumber: "FOB2024120001",
  customer: {
    id: "cust_001",
    name: "ABC Trading Co.",
    company: "ABC Trading Company Ltd.",
    country: "美国",
    creditLevel: "A"
  },
  orderDate: "2024-12-01",
  deliveryDate: "2025-01-15",
  tradeTerms: "FOB",
  originCountry: "中国",
  destinationCountry: "美国",
  paymentTerms: "30% TT in advance, 70% against B/L copy",
  currency: "USD",
  notes: "客户要求特殊包装，需要防潮处理",
  items: [
    {
      id: "item_001",
      productId: "prod_001",
      productName: "高品质LED灯具",
      sku: "LED-LT-20W",
      quantity: 500,
      unitPrice: 80.00,
      totalAmount: 40000.00,
      currency: "USD",
      unit: "PCS"
    },
    {
      id: "item_002",
      productId: "prod_002",
      productName: "LED驱动电源",
      sku: "LED-PS-20W",
      quantity: 500,
      unitPrice: 10.00,
      totalAmount: 5000.00,
      currency: "USD",
      unit: "PCS"
    }
  ]
};

export default function EditOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { user } = useAuth();
  const [orderData, setOrderData] = useState<any>(null);
  const [orderItems, setOrderItems] = useState<any[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [quantity, setQuantity] = useState(1);
  const [openCustomerPopover, setOpenCustomerPopover] = useState(false);
  const [openProductPopover, setOpenProductPopover] = useState(false);
  const [searchCustomer, setSearchCustomer] = useState("");
  const [searchProduct, setSearchProduct] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // In a real app, we would fetch the order from the API
    // using the order ID from the URL params
    setOrderData({
      ...mockOrder,
      customer: mockOrder.customer
    });
    setOrderItems([...mockOrder.items]);
    setLoading(false);
  }, []);

  const filteredCustomers = mockCustomers.filter(customer =>
    customer.name.toLowerCase().includes(searchCustomer.toLowerCase()) ||
    customer.company.toLowerCase().includes(searchCustomer.toLowerCase())
  );

  const filteredProducts = mockProducts.filter(product =>
    product.name.toLowerCase().includes(searchProduct.toLowerCase()) ||
    product.sku.toLowerCase().includes(searchProduct.toLowerCase())
  );

  const handleCustomerSelect = (customer: any) => {
    setOrderData({ 
      ...orderData, 
      customer, 
      destinationCountry: customer.country || "" // 添加默认值防止undefined
    });
    setOpenCustomerPopover(false);
    setSearchCustomer("");
  };

  const handleProductSelect = (product: any) => {
    setSelectedProduct(product);
    setOpenProductPopover(false);
    setSearchProduct("");
  };

  const handleAddItem = () => {
    if (!selectedProduct) {
      alert('请选择产品');
      return;
    }

    if (quantity <= 0) {
      alert('请输入有效的数量');
      return;
    }

    const newItem = {
      id: `item_${Date.now()}`,
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      sku: selectedProduct.sku,
      quantity,
      unitPrice: selectedProduct.unitPrice,
      totalAmount: selectedProduct.unitPrice * quantity,
      currency: selectedProduct.currency,
      unit: selectedProduct.unit,
    };

    setOrderItems([...orderItems, newItem]);
    setSelectedProduct(null);
    setQuantity(1);
  };

  const handleRemoveItem = (itemId: string) => {
    setOrderItems(orderItems.filter(item => item.id !== itemId));
  };

  const calculateTotals = () => {
    const totalAmount = orderItems.reduce((sum, item) => sum + item.totalAmount, 0);
    const totalWeight = orderItems.reduce((sum, item) => sum + (item.quantity * 0.5), 0); // Assume 0.5kg per item
    const totalVolume = orderItems.reduce((sum, item) => sum + (item.quantity * 0.01), 0); // Assume 0.01m³ per item

    return { totalAmount, totalWeight, totalVolume };
  };

  const { totalAmount, totalWeight, totalVolume } = calculateTotals();

  const handleSubmit = () => {
    if (!orderData.customer) {
      alert('请选择客户');
      return;
    }

    if (orderItems.length === 0) {
      alert('请添加至少一个订单项目');
      return;
    }

    // In a real app, we would send the updated order data to the API
    console.log('Updating order:', {
      ...orderData,
      items: orderItems,
      totalAmount,
      totalWeight,
      totalVolume
    });

    // Simulate successful update
    alert('订单更新成功！');
    router.push(`/orders/${orderData.id}`);
  };

  const handleBack = () => {
    router.push(`/orders/${orderData?.id}`);
  };

  if (loading) {
    return (
      <div className="container mx-auto py-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          <div className="h-96 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (!orderData) {
    return (
      <div className="container mx-auto py-6">
        <div className="text-center py-10">
          <h2 className="text-xl font-semibold">订单未找到</h2>
          <Button onClick={() => router.push('/orders')} className="mt-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            返回订单列表
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <Button variant="outline" onClick={handleBack}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            返回
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">编辑订单: {orderData.orderNumber}</h1>
            <p className="text-muted-foreground">更新订单信息</p>
          </div>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline" onClick={handleBack}>
            取消
          </Button>
          <Button onClick={handleSubmit}>
            保存更改
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <MapPin className="mr-2 h-4 w-4" />
                客户信息
              </CardTitle>
              <CardDescription>选择下单的客户</CardDescription>
            </CardHeader>
            <CardContent>
              <Popover open={openCustomerPopover} onOpenChange={setOpenCustomerPopover}>
                <PopoverTrigger asChild>
                  <Button 
                    variant="outline" 
                    className={`w-full justify-start ${!orderData.customer ? "text-muted-foreground" : ""}`}
                  >
                    {orderData.customer ? (
                      <div className="flex justify-between w-full">
                        <span>{orderData.customer.name}</span>
                        <span className="text-xs bg-secondary px-2 py-1 rounded">
                          {orderData.customer.creditLevel}
                        </span>
                      </div>
                    ) : (
                      <>
                        <Search className="mr-2 h-4 w-4" />
                        选择客户...
                      </>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="p-0" align="start">
                  <Command>
                    <CommandInput 
                      placeholder="搜索客户..." 
                      value={searchCustomer}
                      onValueChange={setSearchCustomer}
                    />
                    <CommandEmpty>未找到客户</CommandEmpty>
                    <CommandGroup>
                      {filteredCustomers.map((customer) => (
                        <CommandItem
                          key={customer.id}
                          value={customer.name}
                          onSelect={() => handleCustomerSelect(customer)}
                        >
                          <div className="flex justify-between w-full">
                            <div>
                              <div>{customer.name}</div>
                              <div className="text-xs text-muted-foreground">{customer.company}</div>
                            </div>
                            <span className="text-xs bg-secondary px-2 py-1 rounded">
                              {customer.creditLevel}
                            </span>
                          </div>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </Command>
                </PopoverContent>
              </Popover>
              
              {orderData.customer && (
                <div className="mt-4 p-4 bg-secondary/30 rounded-lg">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-sm text-muted-foreground">公司</Label>
                      <p>{orderData.customer.company}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">国家</Label>
                      <p>{orderData.customer.country}</p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Package className="mr-2 h-4 w-4" />
                订单项目
              </CardTitle>
              <CardDescription>添加或编辑订单包含的产品和数量</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-12 gap-3 mb-4">
                <div className="col-span-6">
                  <Popover open={openProductPopover} onOpenChange={setOpenProductPopover}>
                    <PopoverTrigger asChild>
                      <Button 
                        variant="outline" 
                        className={`w-full justify-start ${!selectedProduct ? "text-muted-foreground" : ""}`}
                      >
                        {selectedProduct ? (
                          <>{selectedProduct.name} ({selectedProduct.sku})</>
                        ) : (
                          <>
                            <Search className="mr-2 h-4 w-4" />
                            选择产品...
                          </>
                        )}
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
                        <CommandGroup>
                          {filteredProducts.map((product) => (
                            <CommandItem
                              key={product.id}
                              value={product.name}
                              onSelect={() => handleProductSelect(product)}
                            >
                              <div>
                                <div>{product.name}</div>
                                <div className="text-xs text-muted-foreground">SKU: {product.sku}</div>
                              </div>
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>
                <div className="col-span-3">
                  <Label htmlFor="quantity">数量</Label>
                  <Input
                    id="quantity"
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    min="1"
                  />
                </div>
                <div className="col-span-3 flex items-end">
                  <Button onClick={handleAddItem} disabled={!selectedProduct}>
                    <Plus className="mr-2 h-4 w-4" />
                    添加
                  </Button>
                </div>
              </div>

              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>产品名称</TableHead>
                    <TableHead>SKU</TableHead>
                    <TableHead>数量</TableHead>
                    <TableHead>单价</TableHead>
                    <TableHead>小计</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orderItems.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>{item.productName}</TableCell>
                      <TableCell>{item.sku}</TableCell>
                      <TableCell>{item.quantity.toLocaleString()}</TableCell>
                      <TableCell>{item.currency} {item.unitPrice.toFixed(2)}</TableCell>
                      <TableCell>{item.currency} {item.totalAmount.toFixed(2)}</TableCell>
                      <TableCell className="text-right">
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => handleRemoveItem(item.id)}
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="font-semibold">
                    <TableCell colSpan={4} className="text-right">总计</TableCell>
                    <TableCell>{orderData.currency} {totalAmount.toFixed(2)}</TableCell>
                    <TableCell></TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>订单详情</CardTitle>
              <CardDescription>基本信息和条款</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="orderNumber">订单号</Label>
                <Input
                  id="orderNumber"
                  value={orderData.orderNumber}
                  onChange={(e) => setOrderData({ ...orderData, orderNumber: e.target.value })}
                  placeholder="订单号"
                />
              </div>
              
              <div>
                <Label htmlFor="orderDate">订单日期</Label>
                <Input
                  id="orderDate"
                  type="date"
                  value={orderData.orderDate}
                  onChange={(e) => setOrderData({ ...orderData, orderDate: e.target.value })}
                />
              </div>
              
              <div>
                <Label htmlFor="deliveryDate">交期</Label>
                <Input
                  id="deliveryDate"
                  type="date"
                  value={orderData.deliveryDate}
                  onChange={(e) => setOrderData({ ...orderData, deliveryDate: e.target.value })}
                />
              </div>
              
              <div>
                <Label htmlFor="tradeTerms">贸易条件</Label>
                <Select 
                  value={orderData.tradeTerms} 
                  onValueChange={(value) => setOrderData({ ...orderData, tradeTerms: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="FOB">FOB (装运港船上交货)</SelectItem>
                    <SelectItem value="CIF">CIF (成本加保险费、运费)</SelectItem>
                    <SelectItem value="EXW">EXW (工厂交货)</SelectItem>
                    <SelectItem value="DDP">DDP (完税后交货)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="originCountry">起运国</Label>
                <Input
                  id="originCountry"
                  value={orderData.originCountry}
                  onChange={(e) => setOrderData({ ...orderData, originCountry: e.target.value })}
                  placeholder="起运国"
                />
              </div>
              
              <div>
                <Label htmlFor="destinationCountry">目的国</Label>
                <Input
                  id="destinationCountry"
                  value={orderData.destinationCountry}
                  onChange={(e) => setOrderData({ ...orderData, destinationCountry: e.target.value })}
                  placeholder="目的国"
                />
              </div>
              
              <div>
                <Label htmlFor="paymentTerms">付款条件</Label>
                <Textarea
                  id="paymentTerms"
                  value={orderData.paymentTerms}
                  onChange={(e) => setOrderData({ ...orderData, paymentTerms: e.target.value })}
                  placeholder="付款条件，如：30% TT in advance, 70% against B/L copy"
                />
              </div>
              
              <div>
                <Label htmlFor="notes">备注</Label>
                <Textarea
                  id="notes"
                  value={orderData.notes}
                  onChange={(e) => setOrderData({ ...orderData, notes: e.target.value })}
                  placeholder="订单备注信息"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>订单摘要</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">项目数量</span>
                  <span>{orderItems.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">总金额</span>
                  <span className="font-medium">{orderData.currency} {totalAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">总重量</span>
                  <span>{totalWeight.toFixed(2)} kg</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">总体积</span>
                  <span>{totalVolume.toFixed(2)} m³</span>
                </div>
                <div className="pt-4 border-t">
                  <div className="flex justify-between font-semibold">
                    <span>订单总额</span>
                    <span>{orderData.currency} {totalAmount.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}