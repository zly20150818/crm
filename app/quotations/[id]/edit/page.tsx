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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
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
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  ArrowLeft,
  Plus,
  Search,
  Package,
  Trash2,
  Calendar,
  MapPin,
  Calculator,
  DollarSign,
  Settings,
  AlertTriangle,
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { QuotationStatus, TradeTerms, CostType } from "@/types/trade";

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
  { id: "prod_001", name: "高品质LED灯具", sku: "LED-LT-20W", unitPrice: 80.00, unit: "PCS", currency: "USD", weight: 0.5, volume: 0.01 },
  { id: "prod_002", name: "LED驱动电源", sku: "LED-PS-20W", unitPrice: 10.00, unit: "PCS", currency: "USD", weight: 0.2, volume: 0.005 },
  { id: "prod_003", name: "安装支架", sku: "LED-MNT-001", unitPrice: 1.20, unit: "PCS", currency: "USD", weight: 0.1, volume: 0.002 },
  { id: "prod_004", name: "智能控制器", sku: "LED-CTL-001", unitPrice: 25.00, unit: "PCS", currency: "USD", weight: 0.3, volume: 0.007 },
  { id: "prod_005", name: "遥控器", sku: "LED-RC-001", unitPrice: 8.50, unit: "PCS", currency: "USD", weight: 0.05, volume: 0.001 },
];

// Mock data for the quotation being edited
const mockQuotation = {
  id: "quo_001",
  quotationNumber: "QP2024120001",
  customer: {
    id: "cust_001",
    name: "ABC Trading Co.",
    company: "ABC Trading Company Ltd.",
    country: "美国",
    creditLevel: "A"
  },
  quotationDate: "2024-12-01",
  expiryDate: "2024-12-31",
  tradeTerms: "FOB" as TradeTerms,
  originCountry: "中国",
  destinationCountry: "美国",
  incotermsPlace: "上海港",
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
      unit: "PCS",
      weight: 0.5,
      volume: 0.01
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
      unit: "PCS",
      weight: 0.2,
      volume: 0.005
    }
  ],
  status: "DRAFT" as QuotationStatus
};

// Cost calculation functions
const calculateDomesticShipping = ({
  weight,
  volume,
  distance,
  origin,
  destination
}: {
  weight: number,
  volume: number,
  distance: number,
  origin: string,
  destination: string
}): number => {
  const volumeWeight = volume / 6000; // 空运标准
  const chargeableWeight = Math.max(weight, volumeWeight);
  
  // 基础运费计算
  let baseRate = 0.8; // 默认费率
  if (distance > 500) baseRate = 2.0;
  else if (distance > 300) baseRate = 1.5;
  else if (distance > 100) baseRate = 1.2;
  
  const baseFreight = chargeableWeight * baseRate;
  const fuelSurcharge = baseFreight * 0.15;
  const handlingFee = Math.max(50, weight * 0.001);
  
  return baseFreight + fuelSurcharge + handlingFee;
};

const calculateExportDuty = (amount: number, productType: string, destinationCountry: string): number => {
  // 简化的关税计算，实际应用中需要根据具体产品和国家的关税表
  const baseRate = 0.05; // 5% 基础关税率
  return amount * baseRate;
};

const calculateInsurance = (amount: number, tradeTerms: TradeTerms): number => {
  // CIF条件下保险费通常为基础金额的1.1%
  if (tradeTerms === 'CIF') {
    return amount * 0.011;
  }
  // FOB条件下客户通常自己购买保险，但我们可以提供作为参考
  return 0;
};

const calculateHandlingFee = (amount: number, customerCreditLevel: string): number => {
  // 根据客户信用等级计算手续费，AA级-95折，A级-98折，B级-100%，C级-110%
  let discount = 1.0;
  switch (customerCreditLevel) {
    case 'AA': discount = 0.95; break;
    case 'A': discount = 0.98; break;
    case 'B': discount = 1.0; break;
    case 'C': discount = 1.1; break;
  }
  
  return amount * 0.03 * discount; // 3% 手续费
};

export default function EditQuotationPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { user } = useAuth();
  const [quotationData, setQuotationData] = useState<any>(null);
  const [quotationItems, setQuotationItems] = useState<any[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [quantity, setQuantity] = useState(1);
  const [openCustomerPopover, setOpenCustomerPopover] = useState(false);
  const [openProductPopover, setOpenProductPopover] = useState(false);
  const [searchCustomer, setSearchCustomer] = useState("");
  const [searchProduct, setSearchProduct] = useState("");
  const [showAdvancedCalc, setShowAdvancedCalc] = useState(false);
  const [calcParams, setCalcParams] = useState({
    productCost: 80.00,           // 产品单价
    quantity: 500,                // 数量
    unitPrice: 80.00,             // 单价
    totalProductCost: 40000.00,   // 总产品成本
    
    // 物流参数
    weight: 250,                  // 总重量(kg) - 500件 * 0.5kg/件
    volume: 5,                    // 总体积(m³) - 500件 * 0.01m³/件
    distance: 12000,              // 运输距离(km) - 上海到纽约
    origin: "上海",
    destination: "纽约",
    
    // 贸易参数
    tradeTerms: "FOB" as TradeTerms,            // 贸易条件
    destinationCountry: "美国",
    productType: "LED Products",  // 产品类型
    
    // 客户参数
    customerCreditLevel: "A",     // 客户信用等级
    
    // 其他参数
    currency: "USD",              // 货币
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // In a real app, we would fetch the quotation from the API
    // using the quotation ID from the URL params
    setQuotationData({
      ...mockQuotation,
      customer: mockQuotation.customer
    });
    setQuotationItems([...mockQuotation.items]);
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
    setQuotationData({ 
      ...quotationData, 
      customer, 
      destinationCountry: customer.country 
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
      weight: selectedProduct.weight,
      volume: selectedProduct.volume,
    };

    setQuotationItems([...quotationItems, newItem]);
    setSelectedProduct(null);
    setQuantity(1);
  };

  const handleRemoveItem = (itemId: string) => {
    setQuotationItems(quotationItems.filter(item => item.id !== itemId));
  };

  const calculateTotalAmount = () => {
    return quotationItems.reduce((sum, item) => sum + item.totalAmount, 0);
  };

  const calculateTotals = () => {
    const totalAmount = calculateTotalAmount();
    const totalWeight = quotationItems.reduce((sum, item) => sum + (item.weight * item.quantity), 0);
    const totalVolume = quotationItems.reduce((sum, item) => sum + (item.volume * item.quantity), 0);

    return { totalAmount, totalWeight, totalVolume };
  };

  const { totalAmount, totalWeight, totalVolume } = calculateTotals();

  // Calculate cost breakdown
  const calculateCostBreakdown = () => {
    if (!quotationData?.customer) return [];

    const productCost = totalAmount;
    const domesticFreight = calculateDomesticShipping({
      weight: totalWeight,
      volume: totalVolume,
      distance: calcParams.distance,
      origin: calcParams.origin,
      destination: calcParams.destination
    });
    const exportDuty = calculateExportDuty(productCost, "LED Products", quotationData.destinationCountry);
    const insurance = calculateInsurance(productCost + domesticFreight, quotationData.tradeTerms);
    const handlingFee = calculateHandlingFee(productCost, quotationData.customer.creditLevel);
    
    // Other costs (estimated)
    const otherCosts = totalAmount * 0.05; // 5% of product cost for other expenses

    return [
      { id: "cost_001", costType: "PRODUCT_COST", description: "产品成本", amount: productCost, currency: "USD", percentage: (productCost / (productCost + domesticFreight + exportDuty + insurance + handlingFee + otherCosts)) * 100 },
      { id: "cost_002", costType: "DOMESTIC_FREIGHT", description: "国内运费", amount: domesticFreight, currency: "USD", percentage: (domesticFreight / (productCost + domesticFreight + exportDuty + insurance + handlingFee + otherCosts)) * 100 },
      { id: "cost_003", costType: "EXPORT_DUTY", description: "出口关税", amount: exportDuty, currency: "USD", percentage: (exportDuty / (productCost + domesticFreight + exportDuty + insurance + handlingFee + otherCosts)) * 100 },
      { id: "cost_004", costType: "INSURANCE", description: "保险费", amount: insurance, currency: "USD", percentage: (insurance / (productCost + domesticFreight + exportDuty + insurance + handlingFee + otherCosts)) * 100 },
      { id: "cost_005", costType: "HANDLING_FEE", description: "手续费", amount: handlingFee, currency: "USD", percentage: (handlingFee / (productCost + domesticFreight + exportDuty + insurance + handlingFee + otherCosts)) * 100 },
      { id: "cost_006", costType: "OTHER", description: "其他费用", amount: otherCosts, currency: "USD", percentage: (otherCosts / (productCost + domesticFreight + exportDuty + insurance + handlingFee + otherCosts)) * 100 },
    ];
  };

  const costBreakdown = calculateCostBreakdown();
  const finalTotal = costBreakdown.reduce((sum, item) => sum + item.amount, 0);

  const handleSubmit = () => {
    if (!quotationData.customer) {
      alert('请选择客户');
      return;
    }

    if (quotationItems.length === 0) {
      alert('请添加至少一个报价项目');
      return;
    }

    if (!quotationData.expiryDate) {
      alert('请输入报价到期日');
      return;
    }

    // In a real app, we would send the updated quotation data to the API
    console.log('Updating quotation:', {
      ...quotationData,
      items: quotationItems,
      totalAmount: finalTotal,
      costBreakdown,
      itemsCount: quotationItems.length
    });

    // Simulate successful update
    alert('报价更新成功！');
    router.push(`/quotations/${quotationData.id}`);
  };

  const handleBack = () => {
    router.push(`/quotations/${quotationData?.id}`);
  };

  // Cost type badge component
  const CostTypeBadge = ({ type }: { type: CostType }) => {
    const typeConfig: Record<CostType, { text: string; variant: "default" | "secondary" | "destructive" | "outline" | "success" | "warning" }> = {
      PRODUCT_COST: { text: "产品成本", variant: "default" },
      DOMESTIC_FREIGHT: { text: "国内运费", variant: "default" },
      EXPORT_DUTY: { text: "出口关税", variant: "default" },
      INSURANCE: { text: "保险费", variant: "default" },
      INTERNATIONAL_FREIGHT: { text: "国际运费", variant: "default" },
      IMPORT_DUTY: { text: "进口关税", variant: "default" },
      HANDLING_FEE: { text: "手续费", variant: "default" },
      OTHER: { text: "其他", variant: "default" },
    };

    const config = typeConfig[type] || { text: type, variant: "outline" };
    
    return (
      <Badge variant={config.variant}>
        {config.text}
      </Badge>
    );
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

  if (!quotationData) {
    return (
      <div className="container mx-auto py-6">
        <div className="text-center py-10">
          <h2 className="text-xl font-semibold">报价未找到</h2>
          <Button onClick={() => router.push('/quotations')} className="mt-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            返回报价列表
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
            <h1 className="text-3xl font-bold tracking-tight">编辑报价: {quotationData.quotationNumber}</h1>
            <p className="text-muted-foreground">更新报价信息</p>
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
              <CardDescription>选择报价的客户</CardDescription>
            </CardHeader>
            <CardContent>
              <Popover open={openCustomerPopover} onOpenChange={setOpenCustomerPopover}>
                <PopoverTrigger asChild>
                  <Button 
                    variant="outline" 
                    className={`w-full justify-start ${!quotationData.customer ? "text-muted-foreground" : ""}`}
                  >
                    {quotationData.customer ? (
                      <div className="flex justify-between w-full">
                        <span>{quotationData.customer.name}</span>
                        <span className="text-xs bg-secondary px-2 py-1 rounded">
                          {quotationData.customer.creditLevel}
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
              
              {quotationData.customer && (
                <div className="mt-4 p-4 bg-secondary/30 rounded-lg">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-sm text-muted-foreground">公司</Label>
                      <p>{quotationData.customer.company}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">国家</Label>
                      <p>{quotationData.customer.country}</p>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">信用等级</Label>
                      <p>{quotationData.customer.creditLevel}</p>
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
                报价项目
              </CardTitle>
              <CardDescription>添加或编辑报价包含的产品和数量</CardDescription>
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
                  {quotationItems.map((item) => (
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
                    <TableCell colSpan={4} className="text-right">小计</TableCell>
                    <TableCell>{quotationData.currency} {totalAmount.toFixed(2)}</TableCell>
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
              <CardTitle>报价详情</CardTitle>
              <CardDescription>基本信息和条款</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="quotationNumber">报价号</Label>
                <Input
                  id="quotationNumber"
                  value={quotationData.quotationNumber}
                  onChange={(e) => setQuotationData({ ...quotationData, quotationNumber: e.target.value })}
                  placeholder="报价号"
                />
              </div>
              
              <div>
                <Label htmlFor="quotationDate">报价日期</Label>
                <Input
                  id="quotationDate"
                  type="date"
                  value={quotationData.quotationDate}
                  onChange={(e) => setQuotationData({ ...quotationData, quotationDate: e.target.value })}
                />
              </div>
              
              <div>
                <Label htmlFor="expiryDate">到期日</Label>
                <Input
                  id="expiryDate"
                  type="date"
                  value={quotationData.expiryDate}
                  onChange={(e) => setQuotationData({ ...quotationData, expiryDate: e.target.value })}
                />
              </div>
              
              <div>
                <Label htmlFor="tradeTerms">贸易条件</Label>
                <Select 
                  value={quotationData.tradeTerms} 
                  onValueChange={(value) => setQuotationData({ ...quotationData, tradeTerms: value as TradeTerms })}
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
                  value={quotationData.originCountry}
                  onChange={(e) => setQuotationData({ ...quotationData, originCountry: e.target.value })}
                  placeholder="起运国"
                />
              </div>
              
              <div>
                <Label htmlFor="destinationCountry">目的国</Label>
                <Input
                  id="destinationCountry"
                  value={quotationData.destinationCountry}
                  onChange={(e) => setQuotationData({ ...quotationData, destinationCountry: e.target.value })}
                  placeholder="目的国"
                />
              </div>
              
              <div>
                <Label htmlFor="incotermsPlace">贸易术语地点</Label>
                <Input
                  id="incotermsPlace"
                  value={quotationData.incotermsPlace}
                  onChange={(e) => setQuotationData({ ...quotationData, incotermsPlace: e.target.value })}
                  placeholder="如：上海港"
                />
              </div>
              
              <div>
                <Label htmlFor="paymentTerms">付款条件</Label>
                <Textarea
                  id="paymentTerms"
                  value={quotationData.paymentTerms}
                  onChange={(e) => setQuotationData({ ...quotationData, paymentTerms: e.target.value })}
                  placeholder="付款条件，如：30% TT in advance, 70% against B/L copy"
                />
              </div>
              
              <div>
                <Label htmlFor="notes">备注</Label>
                <Textarea
                  id="notes"
                  value={quotationData.notes}
                  onChange={(e) => setQuotationData({ ...quotationData, notes: e.target.value })}
                  placeholder="报价备注信息"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>成本分解</CardTitle>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setShowAdvancedCalc(!showAdvancedCalc)}
              >
                <Settings className="h-4 w-4" />
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>类型</TableHead>
                      <TableHead>金额</TableHead>
                      <TableHead>占比</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {costBreakdown.map((cost) => (
                      <TableRow key={cost.id}>
                        <TableCell>
                          <CostTypeBadge type={cost.costType as CostType} />
                        </TableCell>
                        <TableCell>{cost.currency} {cost.amount.toFixed(2)}</TableCell>
                        <TableCell>{cost.percentage.toFixed(1)}%</TableCell>
                      </TableRow>
                    ))}
                    <TableRow className="font-semibold">
                      <TableCell>总计</TableCell>
                      <TableCell>{quotationData.currency} {finalTotal.toFixed(2)}</TableCell>
                      <TableCell>100.0%</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
                
                <Accordion type="single" collapsible className="mt-4">
                  <AccordionItem value="calculation-details">
                    <AccordionTrigger>查看计算详情</AccordionTrigger>
                    <AccordionContent>
                      <div className="text-sm text-muted-foreground space-y-2">
                        <p><span className="font-medium">基础产品成本:</span> {quotationData.currency} {totalAmount.toFixed(2)}</p>
                        <p><span className="font-medium">总重量:</span> {totalWeight.toFixed(2)} kg</p>
                        <p><span className="font-medium">总体积:</span> {totalVolume.toFixed(2)} m³</p>
                        <p><span className="font-medium">运输距离:</span> {calcParams.distance} km</p>
                        <p><span className="font-medium">客户信用等级折扣:</span> {quotationData.customer?.creditLevel === 'AA' ? '5%' : quotationData.customer?.creditLevel === 'A' ? '2%' : '0%'} {quotationData.customer ? '' : '(选择客户后生效)'}</p>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>报价摘要</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">项目数量</span>
                  <span>{quotationItems.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">基础金额</span>
                  <span>{quotationData.currency} {totalAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">总成本</span>
                  <span className="font-medium">{quotationData.currency} {finalTotal.toFixed(2)}</span>
                </div>
                <div className="pt-4 border-t">
                  <div className="flex justify-between font-semibold">
                    <span>最终报价</span>
                    <span>{quotationData.currency} {finalTotal.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Advanced Calculation Settings */}
      <Dialog open={showAdvancedCalc} onOpenChange={setShowAdvancedCalc}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>高级计算参数</DialogTitle>
            <DialogDescription>
              配置智能报价计算的参数
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div>
              <Label htmlFor="distance">运输距离 (公里)</Label>
              <Input 
                id="distance"
                type="number" 
                value={calcParams.distance}
                onChange={(e) => setCalcParams({...calcParams, distance: parseInt(e.target.value) || 0})}
              />
            </div>
            <div>
              <Label htmlFor="origin">起运地</Label>
              <Input 
                id="origin"
                value={calcParams.origin}
                onChange={(e) => setCalcParams({...calcParams, origin: e.target.value})}
              />
            </div>
            <div>
              <Label htmlFor="destination">目的地</Label>
              <Input 
                id="destination"
                value={calcParams.destination}
                onChange={(e) => setCalcParams({...calcParams, destination: e.target.value})}
              />
            </div>
          </div>
          <div className="flex justify-end">
            <Button onClick={() => setShowAdvancedCalc(false)}>关闭</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}