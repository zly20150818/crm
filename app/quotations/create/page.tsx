"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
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
  Badge 
} from "@/components/ui/badge";
import { MainLayout } from "@/components/layout/main-layout";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Calculator,
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { TradeTerms } from "@/types/trade";
import { ProductSelectorDialog } from "@/components/quotation/product-selector-dialog";

// 产品接口定义
interface Product {
  id: string;
  name: string;
  name_en?: string;
  sku: string;
  costPrice: number;
  unit: string;
  weight?: number;
  volume?: number;
  hsCode?: string;
}

// 付款条件接口定义
interface PaymentTerm {
  id: string;
  name: string;
  name_en?: string;
  abbreviation?: string;
  description: string;
  description_en?: string;
  isActive: boolean;
}

// 添加港口、运输方式、交货条件接口定义
interface OriginPort {
  id: string;
  name: string;
  name_en?: string;
  code?: string;
  city?: string;
  province?: string;
  isActive: boolean;
  isCommon: boolean;
}

interface DestinationPort {
  id: string;
  name: string;
  name_en?: string;
  code?: string;
  city?: string;
  country?: string;
  isActive: boolean;
  isCommon: boolean;
}

interface ShippingMethod {
  id: string;
  name: string;
  name_en?: string;
  description?: string;
  description_en?: string;
  isActive: boolean;
}

interface DeliveryTerm {
  id: string;
  name: string;
  name_en?: string;
  description?: string;
  description_en?: string;
  isActive: boolean;
}

// 报价项目接口定义
interface QuotationItem {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  hsCode?: string;
  quantity: number;
  unit: string;
  unitCost: number;        // 单位成本
  profitRate: number;      // 利润率 (%)
  unitPrice: number;       // 单价
  totalPrice: number;      // 总价
}

export default function QuotationCreatePage() {
  const router = useRouter();
  const { user } = useAuth();
  const [customers, setCustomers] = useState<any[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [paymentTerms, setPaymentTerms] = useState<PaymentTerm[]>([]); // 添加付款条件状态
  // 添加新的状态
  const [originPorts, setOriginPorts] = useState<OriginPort[]>([]);
  const [destinationPorts, setDestinationPorts] = useState<DestinationPort[]>([]);
  const [shippingMethods, setShippingMethods] = useState<ShippingMethod[]>([]);
  const [deliveryTerms, setDeliveryTerms] = useState<DeliveryTerm[]>([]);
  const [loading, setLoading] = useState(true);
  const [isProductSelectorOpen, setIsProductSelectorOpen] = useState(false);
  
  // 报价基本信息状态
  const [quotationInfo, setQuotationInfo] = useState({
    quotationNumber: "",     // 报价单号
    quotationDate: new Date().toISOString().split('T')[0], // 报价日期
    customerInfo: "",        // 客户信息
    currency: "USD",         // 币种
    tradeTerms: "FOB" as TradeTerms, // 贸易术语
    paymentTerms: "",        // 付款方式
    originPort: "",          // 装运港
    destinationPort: "",     // 目的港
    shippingMethod: "",      // 运输方式
    deliveryTerm: "",        // 交货条件
    expiryDate: "",          // 报价有效期
    notes: "",               // 备注
  });
  
  // 利润率配置状态
  const [profitRates, setProfitRates] = useState<any[]>([]);

  // 报价项目状态
  const [quotationItems, setQuotationItems] = useState<QuotationItem[]>([]);
  
  // 费用状态
  const [costs, setCosts] = useState({
    domesticFreight: 0,      // 国内运费
    internationalFreight: 0, // 国际运费
    insurance: 0,            // 保险费
    customsDuty: 0,          // 关税
    handlingFee: 0,          // 操作费
    otherCosts: 0,           // 其他费用
  });
  
  // 汇率表状态
  const [exchangeRates, setExchangeRates] = useState([
    { currency: "USD/CNY", rate: 7.2500, validDate: "2025-10-11" },
    { currency: "EUR/CNY", rate: 7.8500, validDate: "2025-10-11" },
    { currency: "GBP/CNY", rate: 9.2000, validDate: "2025-10-11" },
  ]);
  
  // 获取当前汇率
  const getCurrentExchangeRate = () => {
    const rateInfo = exchangeRates.find(rate => rate.currency.startsWith(quotationInfo.currency));
    return rateInfo ? rateInfo.rate : 1;
  };

  // 获取数据
  useEffect(() => {
    const fetchData = async () => {
      try {
        // 获取客户数据
        const customerResponse = await fetch('/api/quotations/data?type=customers');
        const customerData = await customerResponse.json();
        setCustomers(customerData.customers || []);
        
        // 获取产品数据
        const productResponse = await fetch('/api/quotations/data?type=products');
        const productData = await productResponse.json();
        setProducts(productData.products || []);
        
        // 获取付款条件数据
        const paymentTermsResponse = await fetch('/api/payment-terms');
        const paymentTermsData = await paymentTermsResponse.json();
        setPaymentTerms(paymentTermsData.paymentTerms || []);
        
        // 获取装运港数据
        const originPortsResponse = await fetch('/api/origin-ports');
        const originPortsData = await originPortsResponse.json();
        setOriginPorts(originPortsData.ports || []);
        
        // 获取目的港数据
        const destinationPortsResponse = await fetch('/api/destination-ports');
        const destinationPortsData = await destinationPortsResponse.json();
        setDestinationPorts(destinationPortsData.ports || []);
        
        // 获取运输方式数据
        const shippingMethodsResponse = await fetch('/api/shipping-methods');
        const shippingMethodsData = await shippingMethodsResponse.json();
        setShippingMethods(shippingMethodsData.shippingMethods || []);
        
        // 获取交货条件数据
        const deliveryTermsResponse = await fetch('/api/delivery-terms');
        const deliveryTermsData = await deliveryTermsResponse.json();
        setDeliveryTerms(deliveryTermsData.deliveryTerms || []);
        
        // 获取利润率配置数据
        const profitRatesResponse = await fetch('/api/profit-rates');
        const profitRatesData = await profitRatesResponse.json();
        setProfitRates(profitRatesData.profitRates || []);
        
        // 生成报价单号
        const newQuotationNumber = `QT${new Date().getFullYear()}${(new Date().getMonth() + 1).toString().padStart(2, '0')}${new Date().getDate().toString().padStart(2, '0')}${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
        setQuotationInfo(prev => ({
          ...prev,
          quotationNumber: newQuotationNumber
        }));
        
      } catch (error) {
        console.error('获取数据时出错:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // 处理基本信息变更
  const handleInfoChange = (field: string, value: string) => {
    setQuotationInfo(prev => ({ ...prev, [field]: value }));
    
    // 如果是贸易术语变更，需要重新计算所有项目的价格
    if (field === 'tradeTerms') {
      recalculateAllItems(value as TradeTerms);
    }
  };

  // 重新计算所有项目的价格
  const recalculateAllItems = (tradeTerms: TradeTerms) => {
    setQuotationItems(prevItems => 
      prevItems.map(item => {
        // 根据贸易术语获取对应的默认利润率
        const profitRateConfig = profitRates.find(rate => rate.tradeTerms === tradeTerms);
        const profitRate = profitRateConfig ? profitRateConfig.rate : 15; // 默认15%
        
        // 根据贸易术语和利润率计算单价
        let unitPrice = item.unitCost * (1 + profitRate / 100);
        
        // 如果是CIF贸易术语，需要加上额外费用
        if (tradeTerms === "CIF") {
          // CIF价格 = FOB价格 + 海运费 + 保险费
          // 这里我们简化处理，假设海运费和保险费已包含在成本中
          // 实际应用中可能需要更复杂的计算逻辑
        }
        
        // 重新计算总价
        const totalPrice = unitPrice * item.quantity;
        
        return {
          ...item,
          profitRate, // 更新利润率
          unitPrice,
          totalPrice
        };
      })
    );
  };

  // 添加产品到报价
  const handleAddProducts = (selectedProducts: Product[]) => {
    const newItems = selectedProducts.map(product => {
      const unitCost = product.costPrice || 0;
      // 获取当前贸易术语的默认利润率
      const currentTradeTerm = quotationInfo.tradeTerms;
      const profitRateConfig = profitRates.find(rate => rate.tradeTerms === currentTradeTerm);
      const profitRate = profitRateConfig ? profitRateConfig.rate : 15; // 默认15%
      const unitPrice = unitCost * (1 + profitRate / 100);
      
      return {
        id: `item_${Date.now()}_${product.id}`,
        productId: product.id,
        productName: product.name || product.name_en || '未命名产品',
        sku: product.sku,
        hsCode: product.hsCode || '',
        quantity: 1,
        unit: product.unit || 'PCS',
        unitCost,
        profitRate,
        unitPrice,
        totalPrice: unitPrice // 默认数量为1
      };
    });
    
    setQuotationItems(prev => [...prev, ...newItems]);
    setIsProductSelectorOpen(false);
  };

  // 移除报价项目
  const removeQuotationItem = (index: number) => {
    setQuotationItems(prevItems => prevItems.filter((_, i) => i !== index));
  };

  // 处理产品数量变更
  const handleQuantityChange = (index: number, value: string) => {
    const newQuantity = Math.max(1, parseInt(value) || 1);
    setQuotationItems(prevItems => 
      prevItems.map((item, i) => {
        if (i === index) {
          const unitPrice = item.unitCost * (1 + item.profitRate / 100);
          const totalPrice = unitPrice * newQuantity;
          
          return {
            ...item,
            quantity: newQuantity,
            unitPrice,
            totalPrice
          };
        }
        return item;
      })
    );
  };

  // 处理利润率变更
  const handleProfitRateChange = (index: number, value: string) => {
    const newProfitRate = parseFloat(value) || 0;
    setQuotationItems(prevItems => 
      prevItems.map((item, i) => {
        if (i === index) {
          const unitPrice = item.unitCost * (1 + newProfitRate / 100);
          const totalPrice = unitPrice * item.quantity;
          
          return {
            ...item,
            profitRate: newProfitRate,
            unitPrice,
            totalPrice
          };
        }
        return item;
      })
    );
  };

  // 统一调整所有产品的利润率
  const handleUniformProfitRateChange = (value: string) => {
    const newProfitRate = parseFloat(value) || 0;
    setQuotationItems(prevItems => 
      prevItems.map(item => {
        const unitPrice = item.unitCost * (1 + newProfitRate / 100);
        const totalPrice = unitPrice * item.quantity;
        
        return {
          ...item,
          profitRate: newProfitRate,
          unitPrice,
          totalPrice
        };
      })
    );
  };

  // 处理费用变更
  const handleExpenseChange = (field: string, value: string) => {
    const numericValue = parseFloat(value) || 0;
    setCosts(prev => ({ ...prev, [field]: numericValue }));
  };

  // 计算总重量和总体积
  const calculateTotalWeightAndVolume = () => {
    const totalWeight = quotationItems.reduce((sum, item) => {
      const product = products.find(p => p.id === item.productId);
      return sum + (product?.weight || 0) * item.quantity;
    }, 0);
    
    const totalVolume = quotationItems.reduce((sum, item) => {
      const product = products.find(p => p.id === item.productId);
      return sum + (product?.volume || 0) * item.quantity;
    }, 0);
    
    return { totalWeight, totalVolume };
  };

  // 自动计算费用（基于重量和体积）
  const calculateCostsAutomatically = () => {
    const { totalWeight, totalVolume } = calculateTotalWeightAndVolume();
    
    // 根据贸易术语确定需要计算的费用
    let domesticFreight = 0;
    let internationalFreight = 0;
    let insurance = 0;
    let customsDuty = 0;
    
    // 国内运费：所有贸易术语都可能产生
    domesticFreight = totalWeight * 10;
    
    // 根据不同的贸易术语计算相应的费用
    switch (quotationInfo.tradeTerms) {
      case "FOB":
        // FOB条件下，国际运费和保险费由买方承担，不包含在报价中
        internationalFreight = 0;
        insurance = 0;
        // 关税通常由买方在目的港支付，但也可以根据业务需要包含
        customsDuty = 0;
        break;
        
      case "CIF":
        // CIF条件下，卖方需要支付国际运费和保险费
        internationalFreight = totalVolume * 50;
        insurance = quotationItems.reduce((sum, item) => sum + item.unitCost * item.quantity, 0) * 0.001;
        // 关税通常由买方在目的港支付
        customsDuty = 0;
        break;
        
      case "EXW":
        // EXW条件下，所有费用由买方承担
        internationalFreight = 0;
        insurance = 0;
        customsDuty = 0;
        break;
        
      case "DDP":
        // DDP条件下，卖方承担所有费用，包括国际运费、保险费和关税
        internationalFreight = totalVolume * 50;
        insurance = quotationItems.reduce((sum, item) => sum + item.unitCost * item.quantity, 0) * 0.001;
        // 计算关税：基于产品总成本和HS编码
        quotationItems.forEach(item => {
          // 获取产品信息
          const product = products.find(p => p.id === item.productId);
          if (product) {
            // 如果有HS编码，可以根据HS编码计算关税
            // 这里是一个示例计算逻辑，实际应用中可能需要从数据库获取关税税率
            if (product.hsCode) {
              // 假设关税税率为5%，实际应用中应从数据库获取
              const dutyRate = 0.05;
              customsDuty += item.unitCost * item.quantity * dutyRate;
            }
          }
        });
        break;
        
      default:
        // 默认情况下，只计算国内运费
        internationalFreight = 0;
        insurance = 0;
        customsDuty = 0;
    }
    
    setCosts(prev => ({
      ...prev,
      domesticFreight,
      internationalFreight,
      insurance,
      customsDuty
    }));
  };

  // 计算总计
  const calculateTotals = () => {
    const subtotal = quotationItems.reduce((sum, item) => sum + item.totalPrice, 0);
    const total = quotationItems.reduce((sum, item) => sum + item.totalPrice, 0);
    
    // 添加费用总计
    const totalCosts = Object.values(costs).reduce((sum, cost) => sum + cost, 0);
    
    return { subtotal, total, totalCosts };
  };

  const { subtotal, total, totalCosts } = calculateTotals();
  const { totalWeight, totalVolume } = calculateTotalWeightAndVolume();

  // 处理提交
  const handleSubmit = async () => {
    try {
      // 验证必填字段
      if (!quotationInfo.customerInfo) {
        alert('请选择客户信息');
        return;
      }
      
      if (quotationItems.length === 0) {
        alert('请至少添加一个产品');
        return;
      }
      
      // 准备API数据
      const quotationPayload = {
        customerId: quotationInfo.customerInfo,
        quotationDate: quotationInfo.quotationDate,
        expiryDate: quotationInfo.expiryDate,
        tradeTerms: quotationInfo.tradeTerms,
        currency: quotationInfo.currency,
        notes: quotationInfo.notes,
        paymentTermId: quotationInfo.paymentTerms,
        originPortId: quotationInfo.originPort,
        destinationPortId: quotationInfo.destinationPort,
        shippingMethodId: quotationInfo.shippingMethod,
        deliveryTermId: quotationInfo.deliveryTerm,
        items: quotationItems.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalAmount: item.totalPrice,
        })),
      };

      // 发送请求到API
      const response = await fetch('/api/quotations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(quotationPayload),
      });

      if (response.ok) {
        const result = await response.json();
        alert('报价创建成功！');
        router.push('/quotations');
      } else {
        const errorData = await response.json();
        alert(`创建失败: ${errorData.error}`);
      }
    } catch (error) {
      console.error('创建时出错:', error);
      alert('创建失败，请查看控制台了解详情');
    }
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

  return (
    <MainLayout>
      <div className="container mx-auto py-6">
        {/* 产品选择对话框 */}
        <ProductSelectorDialog
          open={isProductSelectorOpen}
          onOpenChange={setIsProductSelectorOpen}
          onProductsSelect={handleAddProducts}
          existingProducts={quotationItems.map(item => ({
            id: item.productId,
            name: item.productName,
            sku: item.sku,
            costPrice: item.unitCost,
            unit: item.unit,
          }))}
        />
        
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <Button variant="outline" onClick={() => router.push('/quotations')}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              返回
            </Button>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">外贸报价单</h1>
              <p className="text-muted-foreground">复刻Excel模板功能</p>
            </div>
          </div>
          <div className="flex space-x-2">
            <Button variant="outline" onClick={() => router.push('/quotations')}>
              取消
            </Button>
            <Button onClick={handleSubmit}>
              生成报价
            </Button>
          </div>
        </div>

        <div className="grid gap-6">
          {/* 报价基本信息 */}
          <Card>
            <CardHeader>
              <CardTitle>报价基本信息</CardTitle>
              <CardDescription>填写报价单的基本信息</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="quotationNumber">报价单号</Label>
                <Input
                  id="quotationNumber"
                  value={quotationInfo.quotationNumber}
                  onChange={(e) => handleInfoChange('quotationNumber', e.target.value)}
                  placeholder="自动生成"
                  readOnly
                />
              </div>
              
              <div>
                <Label htmlFor="quotationDate">报价日期</Label>
                <Input
                  id="quotationDate"
                  type="date"
                  value={quotationInfo.quotationDate}
                  onChange={(e) => handleInfoChange('quotationDate', e.target.value)}
                />
              </div>
              
              <div>
                <Label htmlFor="customerInfo">客户信息</Label>
                <Select 
                  value={quotationInfo.customerInfo} 
                  onValueChange={(value) => handleInfoChange('customerInfo', value)}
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
              
              <div>
                <Label htmlFor="currency">币种</Label>
                <Select 
                  value={quotationInfo.currency} 
                  onValueChange={(value) => handleInfoChange('currency', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="USD">USD</SelectItem>
                    <SelectItem value="EUR">EUR</SelectItem>
                    <SelectItem value="GBP">GBP</SelectItem>
                    <SelectItem value="CNY">CNY</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="tradeTerms">贸易术语</Label>
                <Select 
                  value={quotationInfo.tradeTerms} 
                  onValueChange={(value) => handleInfoChange('tradeTerms', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="EXW">EXW (工厂交货)</SelectItem>
                    <SelectItem value="FOB">FOB (装运港船上交货)</SelectItem>
                    <SelectItem value="CIF">CIF (成本加保险费、运费)</SelectItem>
                    <SelectItem value="DDP">DDP (完税后交货)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="paymentTerms">付款方式</Label>
                <Select 
                  value={quotationInfo.paymentTerms} 
                  onValueChange={(value) => handleInfoChange('paymentTerms', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="选择付款方式" />
                  </SelectTrigger>
                  <SelectContent>
                    {paymentTerms.map((term) => (
                      <SelectItem key={term.id} value={term.id}>
                        {term.abbreviation ? `${term.abbreviation} - ${term.name}` : term.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* 添加贸易信息字段 */}
              <div>
                <Label htmlFor="originPort">装运港</Label>
                <Select 
                  value={quotationInfo.originPort} 
                  onValueChange={(value) => handleInfoChange('originPort', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="选择装运港" />
                  </SelectTrigger>
                  <SelectContent>
                    {originPorts.map((port) => (
                      <SelectItem key={port.id} value={port.id}>
                        {port.name}{port.code && ` (${port.code})`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="destinationPort">目的港</Label>
                <Select 
                  value={quotationInfo.destinationPort} 
                  onValueChange={(value) => handleInfoChange('destinationPort', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="选择目的港" />
                  </SelectTrigger>
                  <SelectContent>
                    {destinationPorts.map((port) => (
                      <SelectItem key={port.id} value={port.id}>
                        {port.name}{port.country && ` (${port.country})`}{port.code && ` (${port.code})`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="shippingMethod">运输方式</Label>
                <Select 
                  value={quotationInfo.shippingMethod} 
                  onValueChange={(value) => handleInfoChange('shippingMethod', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="选择运输方式" />
                  </SelectTrigger>
                  <SelectContent>
                    {shippingMethods.map((method) => (
                      <SelectItem key={method.id} value={method.id}>
                        {method.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="deliveryTerm">交货条件</Label>
                <Select 
                  value={quotationInfo.deliveryTerm} 
                  onValueChange={(value) => handleInfoChange('deliveryTerm', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="选择交货条件" />
                  </SelectTrigger>
                  <SelectContent>
                    {deliveryTerms.map((term) => (
                      <SelectItem key={term.id} value={term.id}>
                        {term.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="expiryDate">报价有效期</Label>
                <Input
                  id="expiryDate"
                  type="date"
                  value={quotationInfo.expiryDate}
                  onChange={(e) => handleInfoChange('expiryDate', e.target.value)}
                />
              </div>
              
              <div className="md:col-span-2">
                <Label htmlFor="notes">备注</Label>
                <Textarea
                  id="notes"
                  value={quotationInfo.notes}
                  onChange={(e) => handleInfoChange('notes', e.target.value)}
                  placeholder="备注信息"
                />
              </div>
            </CardContent>
          </Card>

          {/* 产品明细（核心计算区） */}
          <Card>
            <CardHeader>
              <CardTitle>产品明细</CardTitle>
              <CardDescription>报价产品的详细信息和费用计算</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mb-4 flex flex-wrap items-center gap-4">
                <Button onClick={() => setIsProductSelectorOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  添加产品
                </Button>
                
                {quotationItems.length > 0 && (
                  <>
                    <div className="flex items-center space-x-2">
                      <Label htmlFor="uniformProfitRate">统一利润率:</Label>
                      <Input
                        id="uniformProfitRate"
                        type="number"
                        placeholder="输入利润率"
                        step={1}
                        className="w-24"
                        onBlur={(e) => handleUniformProfitRateChange(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            handleUniformProfitRateChange((e.target as HTMLInputElement).value);
                          }
                        }}
                      />
                      <span>%</span>
                    </div>
                    
                    {/* 显示当前贸易术语的默认利润率 */}
                    <div className="text-sm text-muted-foreground">
                      {(() => {
                        const currentRate = profitRates.find(rate => rate.tradeTerms === quotationInfo.tradeTerms);
                        return currentRate ? `当前贸易术语(${quotationInfo.tradeTerms})默认利润率: ${currentRate.rate}%` : '';
                      })()}
                    </div>
                  </>
                )}
              </div>

              {quotationItems.length > 0 && (
                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[100px]">序号</TableHead>
                        <TableHead>中文名</TableHead>
                        <TableHead className="w-[120px]">产品型号</TableHead>
                        <TableHead className="w-[120px]">HS编码</TableHead>
                        <TableHead className="w-[80px]">数量</TableHead>
                        <TableHead className="w-[80px]">单位</TableHead>
                        <TableHead className="w-[100px]">单位成本</TableHead>
                        <TableHead className="w-[100px]">利润率(%)</TableHead>
                        <TableHead className="w-[120px]">销售单价</TableHead>
                        <TableHead className="w-[120px]">总价</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {quotationItems.map((item, index) => (
                        <TableRow key={item.id}>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => removeQuotationItem(index)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                              <span>{index + 1}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="w-full py-2">
                              {item.productName}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="w-full py-2">
                              {item.sku}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="w-full py-2">
                              {item.hsCode || ''}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              value={item.quantity}
                              onChange={(e) => handleQuantityChange(index, e.target.value)}
                              className="w-20"
                            />
                          </TableCell>
                          <TableCell>
                            <div className="w-full py-2">
                              {item.unit}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="w-full py-2">
                              {item.unitCost.toFixed(2)}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              <Input
                                type="number"
                                value={item.profitRate}
                                onChange={(e) => handleProfitRateChange(index, e.target.value)}
                                step={1}
                                className="w-20"
                              />
                              <span>%</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="w-full py-2">
                              {item.unitPrice.toFixed(2)}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="w-full py-2">
                              {item.totalPrice.toFixed(2)}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
              
              {quotationItems.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <Calculator className="mx-auto h-12 w-12 mb-2" />
                  <p>暂无产品，请点击上方"添加产品"按钮添加产品</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* 费用计算卡片 */}
          <Card>
            <CardHeader>
              <CardTitle>费用计算</CardTitle>
              <CardDescription>根据货物重量和体积自动计算或手动输入各项费用</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label>总重量 (kg)</Label>
                  <Input
                    value={totalWeight.toFixed(2)}
                    readOnly
                  />
                </div>
                <div>
                  <Label>总体积 (m³)</Label>
                  <Input
                    value={totalVolume.toFixed(3)}
                    readOnly
                  />
                </div>
                <div className="flex items-end">
                  <Button onClick={calculateCostsAutomatically} className="w-full">
                    <Calculator className="mr-2 h-4 w-4" />
                    自动计算费用
                  </Button>
                </div>
              </div>
              
              {/* 国内运费：所有贸易术语都显示 */}
              <div>
                <Label htmlFor="domesticFreight">国内运费 (CNY)</Label>
                <Input
                  id="domesticFreight"
                  type="number"
                  value={costs.domesticFreight}
                  onChange={(e) => handleExpenseChange('domesticFreight', e.target.value)}
                  min="0"
                  step="0.01"
                />
              </div>
              
              {/* 国际运费：仅在CIF和DDP条件下显示 */}
              {(quotationInfo.tradeTerms === "CIF" || quotationInfo.tradeTerms === "DDP") && (
                <div>
                  <Label htmlFor="internationalFreight">国际运费 (CNY)</Label>
                  <Input
                    id="internationalFreight"
                    type="number"
                    value={costs.internationalFreight}
                    onChange={(e) => handleExpenseChange('internationalFreight', e.target.value)}
                    min="0"
                    step="0.01"
                  />
                </div>
              )}
              
              {/* 保险费：仅在CIF和DDP条件下显示 */}
              {(quotationInfo.tradeTerms === "CIF" || quotationInfo.tradeTerms === "DDP") && (
                <div>
                  <Label htmlFor="insurance">保险费 (CNY)</Label>
                  <Input
                    id="insurance"
                    type="number"
                    value={costs.insurance}
                    onChange={(e) => handleExpenseChange('insurance', e.target.value)}
                    min="0"
                    step="0.01"
                  />
                </div>
              )}
              
              {/* 关税：仅在DDP条件下显示 */}
              {quotationInfo.tradeTerms === "DDP" && (
                <div>
                  <Label htmlFor="customsDuty">关税 (CNY)</Label>
                  <Input
                    id="customsDuty"
                    type="number"
                    value={costs.customsDuty}
                    onChange={(e) => handleExpenseChange('customsDuty', e.target.value)}
                    min="0"
                    step="0.01"
                  />
                </div>
              )}
              
              {/* 操作费：所有贸易术语都显示 */}
              <div>
                <Label htmlFor="handlingFee">操作费 (CNY)</Label>
                <Input
                  id="handlingFee"
                  type="number"
                  value={costs.handlingFee}
                  onChange={(e) => handleExpenseChange('handlingFee', e.target.value)}
                  min="0"
                  step="0.01"
                />
              </div>
              
              {/* 其他费用：所有贸易术语都显示 */}
              <div>
                <Label htmlFor="otherCosts">其他费用 (CNY)</Label>
                <Input
                  id="otherCosts"
                  type="number"
                  value={costs.otherCosts}
                  onChange={(e) => handleExpenseChange('otherCosts', e.target.value)}
                  min="0"
                  step="0.01"
                />
              </div>
              
              <div className="md:col-span-2 pt-4 border-t">
                <div className="flex justify-between items-center">
                  <span className="font-semibold">费用总计:</span>
                  <span className="text-xl font-bold text-primary">{totalCosts.toFixed(2)} CNY</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 隐藏贸易术语对照表和汇率表 */}
          {/* <Card>
            <CardHeader>
              <CardTitle>贸易术语对照表</CardTitle>
              <CardDescription>不同贸易术语的定义</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>贸易术语</TableHead>
                    <TableHead>定义</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell>EXW (工厂交货)</TableCell>
                    <TableCell>卖方负责将货物交给买方指定的承运人</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>FOB (装运港船上交货)</TableCell>
                    <TableCell>卖方负责将货物装上买方指定的船只</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>CIF (成本加保险费、运费)</TableCell>
                    <TableCell>卖方负责将货物运送到指定港口并支付运费和保险费</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>DDP (完税后交货)</TableCell>
                    <TableCell>卖方负责将货物运送到买方指定地点并支付所有费用</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>汇率表</CardTitle>
              <CardDescription>当前汇率信息</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>币种</TableHead>
                    <TableHead>汇率</TableHead>
                    <TableHead>有效期</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {exchangeRates.map(rate => (
                    <TableRow key={rate.currency}>
                      <TableCell>{rate.currency}</TableCell>
                      <TableCell>{rate.rate}</TableCell>
                      <TableCell>{rate.validDate}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card> */}

        </div>
      </div>
    </MainLayout>
  );
}