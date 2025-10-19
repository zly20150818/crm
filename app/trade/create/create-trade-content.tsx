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
import { ProductSelectorDialog } from "@/components/quotation/product-selector-dialog";
import { Badge } from "@/components/ui/badge";
import { MainLayout } from "@/components/layout/main-layout";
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
import { TradeTerms, CostType } from "@/types/trade";
import { quotationCalculationService } from "@/services/trade/QuotationCalculationService";
import { countryPortService } from "@/services/trade/CountryPortService";
import { paypalService } from "@/services/trade/PaypalService";
import { geolocationService } from "@/services/trade/GeolocationService";
import { shippingCostService } from "@/services/trade/ShippingCostService";
import type { Country, Port } from "@/services/trade/CountryPortService";

export default function CreateTradeContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const [isQuotationMode, setIsQuotationMode] = useState(true);
  const [customers, setCustomers] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [countries, setCountries] = useState<Country[]>([]);
  const [ports, setPorts] = useState<Port[]>([]);
  const [filteredPorts, setFilteredPorts] = useState<Port[]>([]);
  const [paymentTerms, setPaymentTerms] = useState<any[]>([]);
  const [shippingMethods, setShippingMethods] = useState<any[]>([]);
  const [deliveryTerms, setDeliveryTerms] = useState<any[]>([]);
  const [bankInfoList, setBankInfoList] = useState<any[]>([]);
  const [paypalConfigs, setPaypalConfigs] = useState<any[]>([]);
  const [exporterInfoList, setExporterInfoList] = useState<any[]>([]);
  const [isProductSelectorOpen, setIsProductSelectorOpen] = useState(false);
  
  // 报价/订单数据状态
  const [tradeData, setTradeData] = useState({
    customer: null as any,
    date: new Date().toISOString().split('T')[0], // 报价日期或订单日期
    expiryDate: "", // 仅报价使用
    deliveryDate: "", // 仅订单使用
    tradeTerms: "FOB" as TradeTerms,
    originCountry: "CN",
    destinationCountry: "",
    incotermsPlace: "",
    originPort: "",
    destinationPort: "",
    shippingMethodId: "",
    deliveryTermId: "",
    bankInfoId: "",
    deliveryTime: "",
    deliveryPlace: "",
    paypalEmail: "",
    paymentTermId: "",
    currency: "USD",
    notes: "",
    exporterInfoId: "",
    quotationNumber: "",
    orderNumber: "",
    termsAndConditions: "",
    signature: "",
  });
  
  // 添加距离和费用计算状态
  const [distanceInfo, setDistanceInfo] = useState({
    exporterToPortDistance: 0,
    portToPortDistance: 0,
  });
  
  const [shippingCostInfo, setShippingCostInfo] = useState({
    domesticFreight: 0,
    internationalFreight: 0,
    insurance: 0,
    handlingFee: 0,
    totalCost: 0,
    estimatedTransitTime: 0,
  });
  
  const [tradeItems, setTradeItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // 费用数据状态
  const [costData, setCostData] = useState({
    domesticFreight: 0,
    internationalFreight: 0,
    exportDuty: 0,
    importDuty: 0,
    insurance: 0,
    handlingFee: 0,
    otherCosts: 0,
  });
  
  // 添加利润率状态
  const [profitMargin, setProfitMargin] = useState(0.15);
  
  // 计算参数
  const [calcParams, setCalcParams] = useState({
    productCost: 80.00,
    quantity: 500,
    unitPrice: 80.00,
    totalProductCost: 40000.00,
    
    weight: 250,
    volume: 5,
    distance: 12000,
    origin: "上海",
    destination: "纽约",
    
    tradeTerms: "FOB" as TradeTerms,
    destinationCountry: "美国",
    productType: "LED Products",
    
    customerCreditLevel: "A",
    
    currency: "USD",
  });
  
  // 计算结果
  const [calculatedCostBreakdown, setCalculatedCostBreakdown] = useState<any[]>([]);
  const [calculatedPricingInfo, setCalculatedPricingInfo] = useState<any>(null);

  // 获取数据
  useEffect(() => {
    const fetchData = async () => {
      try {
        // 获取国家和港口数据
        const countryList = countryPortService.getCountries();
        setCountries(countryList);
        
        // 并行获取所有数据
        const [
          portsResponses,
          paymentTermsResponse,
          shippingMethodsResponse,
          deliveryTermsResponse,
          bankInfoResponse,
          paypalConfigsResponse,
          customerResponse,
          productResponse,
          exporterInfoResponse
        ] = await Promise.all([
          // 获取港口数据
          Promise.all([
            fetch('/api/origin-ports'),
            fetch('/api/destination-ports')
          ]),
          fetch('/api/payment-terms'),
          fetch('/api/shipping-methods'),
          fetch('/api/delivery-terms'),
          fetch('/api/bank-info'),
          fetch('/api/paypal-config'),
          fetch('/api/quotations/data?type=customers'),
          fetch('/api/quotations/data?type=products'),
          fetch('/api/exporter-info')
        ]);
        
        // 处理港口数据
        const [originPortsResponse, destinationPortsResponse] = portsResponses;
        const originPortsData = await originPortsResponse.json();
        const destinationPortsData = await destinationPortsResponse.json();
        
        // 合并港口数据
        const allPorts = [
          ...(originPortsData.ports || []).map((port: any) => ({
            id: port.id,
            name: port.name,
            code: port.code,
            country: "CN",
            city: port.city,
            type: 'SEAPORT'
          })),
          ...(destinationPortsData.ports || []).map((port: any) => ({
            id: port.id,
            name: port.name,
            code: port.code,
            country: port.country,
            city: port.city,
            type: 'SEAPORT'
          }))
        ];
        
        setPorts(allPorts);
        setFilteredPorts(allPorts);
        
        // 处理其他数据
        const paymentTermsData = await paymentTermsResponse.json();
        setPaymentTerms(paymentTermsData.paymentTerms || []);
        
        const shippingMethodsData = await shippingMethodsResponse.json();
        setShippingMethods(shippingMethodsData.shippingMethods || []);
        
        const deliveryTermsData = await deliveryTermsResponse.json();
        setDeliveryTerms(deliveryTermsData.deliveryTerms || []);
        
        const bankInfoData = await bankInfoResponse.json();
        setBankInfoList(bankInfoData.bankInfoList || []);
        
        const paypalConfigsData = await paypalConfigsResponse.json();
        setPaypalConfigs(paypalConfigsData.config ? [paypalConfigsData.config] : []);
        
        const customerData = await customerResponse.json();
        setCustomers(customerData.customers);
        
        const productData = await productResponse.json();
        setProducts(productData.products);
        
        const exporterInfoData = await exporterInfoResponse.json();
        setExporterInfoList(exporterInfoData.exporters || []);
        
      } catch (error) {
        console.error('获取数据时出错:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // 计算总重量和总体积
  const totalWeight = tradeItems.reduce((sum, item) => sum + (item.weight || 0) * item.quantity, 0);
  const totalVolume = tradeItems.reduce((sum, item) => sum + (item.volume || 0) * item.quantity, 0);

  // 计算成本分解
  const calculateCostBreakdown = () => {
    const { 
      domesticFreight, 
      internationalFreight, 
      exportDuty, 
      importDuty, 
      insurance, 
      handlingFee,
      otherCosts
    } = costData;
    
    const productCost = tradeItems.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);
    
    const totalCost = productCost + domesticFreight + internationalFreight + 
                     exportDuty + importDuty + insurance + handlingFee + otherCosts;
    
    return [
      { 
        id: "cost_001", 
        costType: "PRODUCT_COST", 
        description: "产品成本", 
        amount: productCost, 
        currency: tradeData.currency || "USD",
        percentage: (productCost / totalCost) * 100 
      },
      { 
        id: "cost_002", 
        costType: "DOMESTIC_FREIGHT", 
        description: "国内运费", 
        amount: domesticFreight, 
        currency: tradeData.currency || "USD",
        percentage: (domesticFreight / totalCost) * 100 
      },
      { 
        id: "cost_003", 
        costType: "EXPORT_DUTY", 
        description: "出口关税", 
        amount: exportDuty, 
        currency: tradeData.currency || "USD",
        percentage: (exportDuty / totalCost) * 100 
      },
      { 
        id: "cost_004", 
        costType: "INTERNATIONAL_FREIGHT", 
        description: "国际运费", 
        amount: internationalFreight, 
        currency: tradeData.currency || "USD",
        percentage: (internationalFreight / totalCost) * 100 
      },
      { 
        id: "cost_005", 
        costType: "IMPORT_DUTY", 
        description: "进口关税", 
        amount: importDuty, 
        currency: tradeData.currency || "USD",
        percentage: (importDuty / totalCost) * 100 
      },
      { 
        id: "cost_006", 
        costType: "INSURANCE", 
        description: "保险费", 
        amount: insurance, 
        currency: tradeData.currency || "USD",
        percentage: (insurance / totalCost) * 100 
      },
      { 
        id: "cost_007", 
        costType: "HANDLING_FEE", 
        description: "手续费", 
        amount: handlingFee, 
        currency: tradeData.currency || "USD",
        percentage: (handlingFee / totalCost) * 100 
      },
      { 
        id: "cost_008", 
        costType: "OTHER", 
        description: "其他费用", 
        amount: otherCosts, 
        currency: tradeData.currency || "USD",
        percentage: (otherCosts / totalCost) * 100 
      },
    ];
  };

  // 计算包含利润的价格
  const calculatePricingInfo = (costBreakdown: any[]) => {
    if (!tradeData.customer || tradeItems.length === 0 || costBreakdown.length === 0) {
      return null;
    }
    
    const finalTotal = costBreakdown.reduce((sum, item) => sum + item.amount, 0);
    
    if (finalTotal <= 0) {
      return null;
    }
    
    // 使用用户输入的利润率而不是自动计算的利润率
    const userProfitMargin = profitMargin;
    
    const profitAmount = finalTotal * userProfitMargin;
    const finalPrice = finalTotal + profitAmount;
    
    return {
      finalTotalAmount: parseFloat(finalPrice.toFixed(2)),
      originalTotalAmount: parseFloat(finalTotal.toFixed(2)),
      profitAmount: parseFloat(profitAmount.toFixed(2)),
      profitMargin: userProfitMargin
    };
  };

  // 处理客户选择
  const handleCustomerSelect = (customer: any) => {
    setTradeData(prev => ({ 
      ...prev, 
      customer, 
      destinationCountry: customer.country || ""
    }));
  };

  // 处理产品选择
  const handleAddItem = () => {
    setIsProductSelectorOpen(true);
  };

  // 处理产品选择确认
  const handleProductsSelect = (selectedProducts: any[]) => {
    const newItems = selectedProducts.map((product: any) => ({
      id: `item_${Date.now()}_${product.id}`,
      productId: product.id,
      productName: product.name || product.name_en || '未命名产品',
      sku: product.sku,
      quantity: product.quantity,
      unitPrice: product.unitPrice,
      totalAmount: product.unitPrice * product.quantity,
      currency: tradeData.currency || "USD",
      unit: product.unit,
      weight: product.weight || 0,
      volume: product.volume || 0,
    }));

    // 只有当没有重复的产品时才添加
    setTradeItems(prev => {
      const existingProductIds = new Set(prev.map((item: any) => item.productId));
      const uniqueNewItems = newItems.filter((item: any) => !existingProductIds.has(item.productId));
      return [...prev, ...uniqueNewItems];
    });
  };

  // 处理数量修改
  const handleQuantityChange = (itemId: string, quantity: number) => {
    setTradeItems(prevItems => 
      prevItems.map(item => {
        if (item.id === itemId) {
          const newQuantity = Math.max(1, quantity);
          return {
            ...item,
            quantity: newQuantity,
            totalAmount: item.unitPrice * newQuantity
          };
        }
        return item;
      })
    );
  };

  // 处理删除项目
  const handleRemoveItem = (itemId: string) => {
    setTradeItems(tradeItems.filter(item => item.id !== itemId));
  };

  // 计算距离和费用
  const calculateDistancesAndCosts = async () => {
    try {
      // 获取出口方信息
      if (tradeData.exporterInfoId && tradeData.originPort) {
        const exporterResponse = await fetch(`/api/exporter-info/${tradeData.exporterInfoId}`);
        const exporterData = await exporterResponse.json();
        
        const portResponse = await fetch(`/api/origin-ports/${tradeData.originPort}`);
        const portData = await portResponse.json();
        
        // 计算出口方到装运港的距离
        if (exporterData.exporter && portData.port) {
          const exporterCoords = {
            latitude: exporterData.exporter.latitude || 0,
            longitude: exporterData.exporter.longitude || 0
          };
          
          const portCoords = {
            latitude: portData.port.latitude || 0,
            longitude: portData.port.longitude || 0
          };
          
          if (exporterCoords.latitude && exporterCoords.longitude && 
              portCoords.latitude && portCoords.longitude) {
            const distance = geolocationService.calculateDistance(exporterCoords, portCoords);
            setDistanceInfo(prev => ({
              ...prev,
              exporterToPortDistance: distance
            }));
          }
        }
      }
      
      // 计算装运港到目的港的距离和费用
      if (tradeData.originPort && tradeData.destinationPort) {
        const shippingCostParams = {
          weight: totalWeight,
          volume: totalVolume,
          originPortId: tradeData.originPort,
          destinationPortId: tradeData.destinationPort,
          tradeTerms: tradeData.tradeTerms,
          currency: tradeData.currency
        };
        
        // 调用运输费用服务计算费用
        // 注意：这里需要后端API支持
        /*
        const costResult = await shippingCostService.calculateShippingCost(shippingCostParams);
        setShippingCostInfo(costResult);
        
        // 更新费用数据
        setCostData({
          ...costData,
          domesticFreight: costResult.domesticFreight,
          internationalFreight: costResult.internationalFreight,
          insurance: costResult.insurance,
          handlingFee: costResult.handlingFee
        });
        */
      }
    } catch (error) {
      console.error('计算距离和费用时出错:', error);
    }
  };

  // 处理提交
  const handleSubmit = async () => {
    if (!tradeData.customer) {
      alert('请选择客户');
      return;
    }

    if (tradeItems.length === 0) {
      alert('请添加至少一个项目');
      return;
    }

    try {
      // 计算成本分解和定价信息（仅报价模式）
      let costBreakdown: any[] = [];
      let pricingInfo = null;
      
      if (isQuotationMode) {
        costBreakdown = calculateCostBreakdown();
        pricingInfo = calculatePricingInfo(costBreakdown);
        
        setCalculatedCostBreakdown(costBreakdown);
        setCalculatedPricingInfo(pricingInfo);
      }

      // 准备API数据
      const tradePayload: any = {
        customerId: tradeData.customer.id,
        ...(isQuotationMode 
          ? { 
              quotationDate: tradeData.date,
              expiryDate: tradeData.expiryDate,
            } 
          : { 
              orderDate: tradeData.date,
              deliveryDate: tradeData.deliveryDate,
            }),
        tradeTerms: tradeData.tradeTerms,
        currency: tradeData.currency,
        notes: tradeData.notes,
        paymentTermId: tradeData.paymentTermId || undefined,
        originCountry: tradeData.originCountry || undefined,
        destinationCountry: tradeData.destinationCountry,
        incotermsPlace: tradeData.incotermsPlace || undefined,
        originPortId: tradeData.originPort || undefined,
        destinationPortId: tradeData.destinationPort || undefined,
        shippingMethodId: tradeData.shippingMethodId || undefined,
        deliveryTermId: tradeData.deliveryTermId || undefined,
        bankInfoId: tradeData.bankInfoId || undefined,
        deliveryTime: tradeData.deliveryTime || undefined,
        deliveryPlace: tradeData.deliveryPlace || undefined,
        paypalEmail: tradeData.paypalEmail || undefined,
        exporterInfoId: tradeData.exporterInfoId || undefined,
        items: tradeItems.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalAmount: item.totalAmount,
          notes: item.notes,
        })),
        ...(isQuotationMode 
          ? { 
              costBreakdowns: costBreakdown,
            } 
          : {}
        ),
      };

      // 发送请求到API
      const endpoint = isQuotationMode ? '/api/quotations' : '/api/orders';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(tradePayload),
      });

      if (response.ok) {
        const result = await response.json();
        alert(`${isQuotationMode ? '报价' : '订单'}创建成功！`);
        router.push(isQuotationMode ? '/quotations' : '/orders');
      } else {
        const errorData = await response.json();
        alert(`创建失败: ${errorData.error}`);
      }
    } catch (error) {
      console.error('创建时出错:', error);
      alert('创建失败，请查看控制台了解详情');
    }
  };

  const handleBack = () => {
    router.push(isQuotationMode ? '/quotations' : '/orders');
  };

  // 计算总计
  const calculateTotals = () => {
    const totalAmount = tradeItems.reduce((sum, item) => sum + item.totalAmount, 0);
    return { totalAmount, totalWeight, totalVolume };
  };

  const { totalAmount, totalWeight: itemsTotalWeight, totalVolume: itemsTotalVolume } = calculateTotals();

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

  return (
    <MainLayout>
      <div className="container mx-auto py-6">
      <ProductSelectorDialog
        open={isProductSelectorOpen}
        onOpenChange={setIsProductSelectorOpen}
        onProductsSelect={handleProductsSelect}
        existingProducts={tradeItems}
      />
      
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <Button variant="outline" onClick={handleBack}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            返回
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              {isQuotationMode ? "创建外贸报价" : "创建外贸订单"}
            </h1>
            <p className="text-muted-foreground">
              {isQuotationMode ? "输入报价详细信息" : "输入订单详细信息"}
            </p>
          </div>
        </div>
        <div className="flex space-x-2">
          <Button 
            variant={isQuotationMode ? "default" : "outline"} 
            onClick={() => setIsQuotationMode(true)}
          >
            报价模式
          </Button>
          <Button 
            variant={!isQuotationMode ? "default" : "outline"} 
            onClick={() => setIsQuotationMode(false)}
          >
            订单模式
          </Button>
          <Button variant="outline" onClick={handleBack}>
            取消
          </Button>
          <Button onClick={handleSubmit}>
            {isQuotationMode ? "创建报价" : "创建订单"}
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
              <div className="space-y-4">
                <div>
                  <Label>客户</Label>
                  <Select 
                    value={tradeData.customer?.id || ""} 
                    onValueChange={(customerId) => {
                      const customer = customers.find(c => c.id === customerId);
                      if (customer) handleCustomerSelect(customer);
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="选择客户" />
                    </SelectTrigger>
                    <SelectContent>
                      {customers.map((customer) => (
                        <SelectItem key={customer.id} value={customer.id}>
                          <div className="flex justify-between">
                            <span>{customer.name}</span>
                            <Badge variant="secondary" className="ml-2">
                              {customer.creditLevel}
                            </Badge>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                {tradeData.customer && (
                  <div className="p-4 bg-secondary/30 rounded-lg">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm text-muted-foreground">公司</Label>
                        <p>{tradeData.customer.company || tradeData.customer.company_en}</p>
                      </div>
                      <div>
                        <Label className="text-sm text-muted-foreground">国家</Label>
                        <p>{tradeData.customer.country}</p>
                      </div>
                      <div>
                        <Label className="text-sm text-muted-foreground">信用等级</Label>
                        <p>{tradeData.customer.creditLevel}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Package className="mr-2 h-4 w-4" />
                {isQuotationMode ? "报价项目" : "订单项目"}
              </CardTitle>
              <CardDescription>添加{isQuotationMode ? "报价" : "订单"}包含的产品和数量</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mb-4">
                <Button onClick={handleAddItem}>
                  <Plus className="mr-2 h-4 w-4" />
                  添加产品
                </Button>
              </div>

              {tradeItems.length > 0 && (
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
                    {tradeItems.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>{item.productName}</TableCell>
                        <TableCell>{item.sku}</TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            value={item.quantity}
                            onChange={(e) => handleQuantityChange(item.id, parseInt(e.target.value) || 1)}
                            min="1"
                            className="w-20"
                          />
                        </TableCell>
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
                      <TableCell>{tradeData.currency} {totalAmount.toFixed(2)}</TableCell>
                      <TableCell></TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{isQuotationMode ? "报价详情" : "订单详情"}</CardTitle>
              <CardDescription>基本信息和条款</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="date">
                  {isQuotationMode ? "报价日期" : "订单日期"}
                </Label>
                <Input
                  id="date"
                  type="date"
                  value={tradeData.date}
                  onChange={(e) => setTradeData({ ...tradeData, date: e.target.value })}
                />
              </div>
              
              {isQuotationMode ? (
                <>
                  <div>
                    <Label htmlFor="expiryDate">报价有效期</Label>
                    <Input
                      id="expiryDate"
                      type="date"
                      value={tradeData.expiryDate}
                      onChange={(e) => setTradeData({ ...tradeData, expiryDate: e.target.value })}
                    />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <Label htmlFor="deliveryDate">交期</Label>
                    <Input
                      id="deliveryDate"
                      type="date"
                      value={tradeData.deliveryDate}
                      onChange={(e) => setTradeData({ ...tradeData, deliveryDate: e.target.value })}
                    />
                  </div>
                </>
              )}
              
              <div>
                <Label htmlFor="tradeTerms">贸易条件</Label>
                <Select 
                  value={tradeData.tradeTerms} 
                  onValueChange={(value) => setTradeData({ ...tradeData, tradeTerms: value as TradeTerms })}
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
                  value={tradeData.originCountry}
                  onChange={(e) => setTradeData({ ...tradeData, originCountry: e.target.value })}
                  placeholder="起运国"
                />
              </div>
              
              <div>
                <Label htmlFor="destinationCountry">目的国</Label>
                <Input
                  id="destinationCountry"
                  value={tradeData.destinationCountry}
                  onChange={(e) => setTradeData({ ...tradeData, destinationCountry: e.target.value })}
                  placeholder="目的国"
                />
              </div>
              
              {isQuotationMode && (
                <>
                  <div>
                    <Label htmlFor="incotermsPlace">贸易术语地点</Label>
                    <Input
                      id="incotermsPlace"
                      value={tradeData.incotermsPlace}
                      onChange={(e) => setTradeData({ ...tradeData, incotermsPlace: e.target.value })}
                      placeholder="如：上海港"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="profitMargin">利润率 (%)</Label>
                    <Input
                      id="profitMargin"
                      type="number"
                      value={profitMargin * 100}
                      onChange={(e) => setProfitMargin(parseFloat(e.target.value) / 100 || 0)}
                      min="0"
                      max="100"
                      step="0.1"
                    />
                  </div>
                </>
              )}
              
              <div>
                <Label htmlFor="paymentTermId">付款条件</Label>
                <Select 
                  value={tradeData.paymentTermId || ""} 
                  onValueChange={(value) => setTradeData({ ...tradeData, paymentTermId: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="选择付款条件" />
                  </SelectTrigger>
                  <SelectContent>
                    {paymentTerms.map((term: any) => (
                      <SelectItem key={term.id} value={term.id}>
                        {term.name} ({term.name_en})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="notes">备注</Label>
                <Textarea
                  id="notes"
                  value={tradeData.notes}
                  onChange={(e) => setTradeData({ ...tradeData, notes: e.target.value })}
                  placeholder="备注信息"
                />
              </div>
            </CardContent>
          </Card>

          {isQuotationMode && (
            <Card>
              <CardHeader>
                <CardTitle>费用计算</CardTitle>
                <CardDescription>成本和利润计算</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="domesticFreight">国内运费</Label>
                    <Input
                      id="domesticFreight"
                      type="number"
                      value={costData.domesticFreight}
                      onChange={(e) => setCostData({ ...costData, domesticFreight: parseFloat(e.target.value) || 0 })}
                      min="0"
                      step="0.01"
                    />
                  </div>
                  <div>
                    <Label htmlFor="internationalFreight">国际运费</Label>
                    <Input
                      id="internationalFreight"
                      type="number"
                      value={costData.internationalFreight}
                      onChange={(e) => setCostData({ ...costData, internationalFreight: parseFloat(e.target.value) || 0 })}
                      min="0"
                      step="0.01"
                    />
                  </div>
                  <div>
                    <Label htmlFor="exportDuty">出口关税</Label>
                    <Input
                      id="exportDuty"
                      type="number"
                      value={costData.exportDuty}
                      onChange={(e) => setCostData({ ...costData, exportDuty: parseFloat(e.target.value) || 0 })}
                      min="0"
                      step="0.01"
                    />
                  </div>
                  <div>
                    <Label htmlFor="importDuty">进口关税</Label>
                    <Input
                      id="importDuty"
                      type="number"
                      value={costData.importDuty}
                      onChange={(e) => setCostData({ ...costData, importDuty: parseFloat(e.target.value) || 0 })}
                      min="0"
                      step="0.01"
                    />
                  </div>
                  <div>
                    <Label htmlFor="insurance">保险费</Label>
                    <Input
                      id="insurance"
                      type="number"
                      value={costData.insurance}
                      onChange={(e) => setCostData({ ...costData, insurance: parseFloat(e.target.value) || 0 })}
                      min="0"
                      step="0.01"
                    />
                  </div>
                  <div>
                    <Label htmlFor="handlingFee">手续费</Label>
                    <Input
                      id="handlingFee"
                      type="number"
                      value={costData.handlingFee}
                      onChange={(e) => setCostData({ ...costData, handlingFee: parseFloat(e.target.value) || 0 })}
                      min="0"
                      step="0.01"
                    />
                  </div>
                  <div>
                    <Label htmlFor="otherCosts">其他费用</Label>
                    <Input
                      id="otherCosts"
                      type="number"
                      value={costData.otherCosts}
                      onChange={(e) => setCostData({ ...costData, otherCosts: parseFloat(e.target.value) || 0 })}
                      min="0"
                      step="0.01"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>运输信息</CardTitle>
              <CardDescription>港口和运输方式</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="exporterInfoId">出口方</Label>
                <Select 
                  value={tradeData.exporterInfoId || ""} 
                  onValueChange={(value) => setTradeData({ ...tradeData, exporterInfoId: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="选择出口方" />
                  </SelectTrigger>
                  <SelectContent>
                    {exporterInfoList.map((exporter: any) => (
                      <SelectItem key={exporter.id} value={exporter.id}>
                        {exporter.companyName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="originPort">装运港</Label>
                <Select 
                  value={tradeData.originPort || ""} 
                  onValueChange={(value) => setTradeData({ ...tradeData, originPort: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="选择装运港" />
                  </SelectTrigger>
                  <SelectContent>
                    {ports.filter(port => port.country === "CN").map((port: any) => (
                      <SelectItem key={port.id} value={port.id}>
                        {port.name} {port.code && `(${port.code})`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="destinationPort">目的港</Label>
                <Select 
                  value={tradeData.destinationPort || ""} 
                  onValueChange={(value) => setTradeData({ ...tradeData, destinationPort: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="选择目的港" />
                  </SelectTrigger>
                  <SelectContent>
                    {ports.filter(port => port.country !== "CN").map((port: any) => (
                      <SelectItem key={port.id} value={port.id}>
                        {port.name}, {port.country} {port.code && `(${port.code})`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="shippingMethodId">运输方式</Label>
                <Select 
                  value={tradeData.shippingMethodId || ""} 
                  onValueChange={(value) => setTradeData({ ...tradeData, shippingMethodId: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="选择运输方式" />
                  </SelectTrigger>
                  <SelectContent>
                    {shippingMethods.map((method: any) => (
                      <SelectItem key={method.id} value={method.id}>
                        {method.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="deliveryTermId">交货条件</Label>
                <Select 
                  value={tradeData.deliveryTermId || ""} 
                  onValueChange={(value) => setTradeData({ ...tradeData, deliveryTermId: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="选择交货条件" />
                  </SelectTrigger>
                  <SelectContent>
                    {deliveryTerms.map((term: any) => (
                      <SelectItem key={term.id} value={term.id}>
                        {term.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="deliveryTime">交货时间</Label>
                <Input
                  id="deliveryTime"
                  type="date"
                  value={tradeData.deliveryTime}
                  onChange={(e) => setTradeData({ ...tradeData, deliveryTime: e.target.value })}
                />
              </div>
              
              <div>
                <Label htmlFor="deliveryPlace">交货地点</Label>
                <Input
                  id="deliveryPlace"
                  value={tradeData.deliveryPlace}
                  onChange={(e) => setTradeData({ ...tradeData, deliveryPlace: e.target.value })}
                  placeholder="交货地点"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>支付信息</CardTitle>
              <CardDescription>银行和支付方式</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="bankInfoId">银行信息</Label>
                <Select 
                  value={tradeData.bankInfoId || ""} 
                  onValueChange={(value) => setTradeData({ ...tradeData, bankInfoId: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="选择银行信息" />
                  </SelectTrigger>
                  <SelectContent>
                    {bankInfoList.map((bank: any) => (
                      <SelectItem key={bank.id} value={bank.id}>
                        {bank.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="paypalEmail">PayPal邮箱</Label>
                <Select 
                  value={tradeData.paypalEmail || ""} 
                  onValueChange={(value) => setTradeData({ ...tradeData, paypalEmail: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="选择PayPal账户" />
                  </SelectTrigger>
                  <SelectContent>
                    {paypalConfigs.map((config: any) => (
                      <SelectItem key={config.id} value={config.email}>
                        {config.email}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      </div>
    </MainLayout>
  );
}