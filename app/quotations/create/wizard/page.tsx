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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  ArrowLeft,
  ArrowRight,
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
import { MainLayout } from "@/components/layout/main-layout";
import { CustomerSelector } from "@/components/quotation/customer-selector";
import type { Country, Port } from "@/services/trade/CountryPortService";

export default function CreateQuotationWizardPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [isEditMode, setIsEditMode] = useState(false);
  const [quotationId, setQuotationId] = useState<string | null>(null);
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
  
  // 报价数据状态
  const [quotationData, setQuotationData] = useState({
    customer: null as any,
    quotationDate: new Date().toISOString().split('T')[0],
    expiryDate: "",
    tradeTerms: "FOB" as TradeTerms,
    originCountry: "CN",
    destinationCountry: "",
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
  });
  
  const [quotationItems, setQuotationItems] = useState<any[]>([]);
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
        // 检查是否为编辑模式
        const editId = searchParams.get('editId');
        
        // 获取国家和港口数据
        const countryList = countryPortService.getCountries();
        setCountries(countryList);
        
        // 获取港口数据
        const [originPortsResponse, destinationPortsResponse] = await Promise.all([
          fetch('/api/origin-ports'),
          fetch('/api/destination-ports')
        ]);
        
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
        
        // 获取付款条件
        const paymentTermsResponse = await fetch('/api/payment-terms');
        const paymentTermsData = await paymentTermsResponse.json();
        setPaymentTerms(paymentTermsData.paymentTerms || []);
        
        // 获取运输方式
        const shippingMethodsResponse = await fetch('/api/shipping-methods');
        const shippingMethodsData = await shippingMethodsResponse.json();
        setShippingMethods(shippingMethodsData.shippingMethods || []);
        
        // 获取交货条件
        const deliveryTermsResponse = await fetch('/api/delivery-terms');
        const deliveryTermsData = await deliveryTermsResponse.json();
        setDeliveryTerms(deliveryTermsData.deliveryTerms || []);
        
        // 获取银行信息
        const bankInfoResponse = await fetch('/api/bank-info');
        const bankInfoData = await bankInfoResponse.json();
        setBankInfoList(bankInfoData.bankInfoList || []);
        
        // 获取PayPal配置
        const paypalConfigsResponse = await fetch('/api/paypal-config');
        const paypalConfigsData = await paypalConfigsResponse.json();
        setPaypalConfigs(paypalConfigsData.config ? [paypalConfigsData.config] : []);
        
        // 获取客户数据
        const customerResponse = await fetch('/api/quotations/data?type=customers');
        const customerData = await customerResponse.json();
        setCustomers(customerData.customers);
        
        // 获取产品数据
        const productResponse = await fetch('/api/quotations/data?type=products');
        const productData = await productResponse.json();
        setProducts(productData.products);
        
        // 如果是编辑模式，获取报价详情
          if (editId) {
            setIsEditMode(true);
            setQuotationId(editId);
            
            // 获取报价详情
            const quotationResponse = await fetch(`/api/quotations/${editId}`);
            const quotation = await quotationResponse.json();
            
            // 确保所有基础数据都加载完成后再设置报价数据
            // 设置报价数据
            setQuotationData({
              customer: quotation.customer,
              quotationDate: quotation.quotationDate,
              expiryDate: quotation.expiryDate,
              tradeTerms: quotation.tradeTerms,
              originCountry: quotation.originCountry || "CN",
              destinationCountry: quotation.destinationCountry,
              originPort: quotation.originPortId || "",
              destinationPort: quotation.destinationPortId || "",
              shippingMethodId: quotation.shippingMethodId || "",
              deliveryTermId: quotation.deliveryTermId || "",
              bankInfoId: quotation.bankInfoId || "",
              deliveryTime: quotation.deliveryTime || "",  // 修复：确保正确设置deliveryTime
              deliveryPlace: quotation.deliveryPlace || "",
              paypalEmail: quotation.paypalEmail || "",
              paymentTermId: quotation.paymentTermId || "",
              currency: quotation.currency,
              notes: quotation.notes,
            });
            
            // 设置报价项目（产品信息）
            if (quotation.items && Array.isArray(quotation.items)) {
              const items = quotation.items.map((item: any) => ({
                id: item.id,
                productId: item.productId,
                productName: item.productName,
                sku: item.sku,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
                totalAmount: item.totalAmount,
                currency: quotation.currency,
                unit: item.unit || '',
                weight: item.weight || 0,
                volume: item.volume || 0,
              }));
              setQuotationItems(items);
            }
          }
          
          setLoading(false);
        } catch (error) {
          console.error('获取数据时出错:', error);
          setLoading(false);
        }
      };

      fetchData();
    }, [searchParams]);

  // 在编辑模式下，确保港口选择被正确设置
  useEffect(() => {
    if (isEditMode && ports.length > 0 && quotationData.originPort) {
      // 检查选择的港口是否在港口列表中
      const portExists = ports.some(port => port.id === quotationData.originPort);
      if (!portExists) {
        // 如果选择的港口不在列表中，重置选择
        setQuotationData(prev => ({ ...prev, originPort: "" }));
      }
    }
  }, [isEditMode, ports, quotationData.originPort]);

  // 当贸易条件改变时，更新起运国和过滤港口
  useEffect(() => {
    if (!quotationData) return;
    
    // 在编辑模式下，如果已经有港口信息，则不重置
    if (isEditMode && (quotationData.originPort || quotationData.destinationPort)) {
      return;
    }
    
    let newOriginCountry = quotationData.originCountry || "CN";
    
    if (quotationData.tradeTerms === "FOB" || quotationData.tradeTerms === "EXW") {
      newOriginCountry = "CN";
    } else if (quotationData.tradeTerms === "DDP") {
      if (quotationData.customer && quotationData.customer.country) {
        newOriginCountry = quotationData.customer.country === "CN" ? "US" : "CN";
      }
    }
    
    // 只有在起运国真正改变时才更新，并且不重置已选择的港口
    if (newOriginCountry !== quotationData.originCountry) {
      setQuotationData(prev => ({ 
        ...prev, 
        originCountry: newOriginCountry
        // 不要重置originPort，让它保持原来的值
      }));
    }
  }, [quotationData?.tradeTerms, quotationData?.customer?.country, quotationData?.originCountry, isEditMode, quotationData]);

  // 计算总金额
  const calculateTotals = () => {
    const totalAmount = quotationItems.reduce((sum, item) => sum + item.totalAmount, 0);
    const totalWeight = quotationItems.reduce((sum, item) => sum + (item.weight * item.quantity), 0);
    const totalVolume = quotationItems.reduce((sum, item) => sum + (item.volume * item.quantity), 0);

    return { totalAmount, totalWeight, totalVolume };
  };

  const { totalAmount, totalWeight, totalVolume } = calculateTotals();

  // 计算成本分解
  const calculateCostBreakdown = () => {
    if (!quotationData.customer || !quotationData.tradeTerms || quotationItems.length === 0) {
      return [];
    }

    const productCost = totalAmount;
    if (productCost <= 0) {
      return [];
    }
    
    // 使用用户输入的费用数据
    const domesticFreight = costData.domesticFreight;
    const internationalFreight = costData.internationalFreight;
    const exportDuty = costData.exportDuty;
    const importDuty = costData.importDuty;
    const insurance = costData.insurance;
    const handlingFee = costData.handlingFee;
    const otherCosts = costData.otherCosts;

    const totalCost = productCost + domesticFreight + internationalFreight + 
                      exportDuty + importDuty + insurance + handlingFee + otherCosts;
    
    if (totalCost <= 0) {
      return [];
    }
    
    return [
      { 
        id: "cost_001", 
        costType: "PRODUCT_COST", 
        description: "产品成本", 
        amount: productCost, 
        currency: quotationData.currency || "USD",
        percentage: (productCost / totalCost) * 100 
      },
      { 
        id: "cost_002", 
        costType: "DOMESTIC_FREIGHT", 
        description: "国内运费", 
        amount: domesticFreight, 
        currency: quotationData.currency || "USD",
        percentage: (domesticFreight / totalCost) * 100 
      },
      { 
        id: "cost_003", 
        costType: "INTERNATIONAL_FREIGHT", 
        description: "国际运费", 
        amount: internationalFreight, 
        currency: quotationData.currency || "USD",
        percentage: (internationalFreight / totalCost) * 100 
      },
      { 
        id: "cost_004", 
        costType: "EXPORT_DUTY", 
        description: "出口关税", 
        amount: exportDuty, 
        currency: quotationData.currency || "USD",
        percentage: (exportDuty / totalCost) * 100 
      },
      { 
        id: "cost_005", 
        costType: "IMPORT_DUTY", 
        description: "进口关税", 
        amount: importDuty, 
        currency: quotationData.currency || "USD",
        percentage: (importDuty / totalCost) * 100 
      },
      { 
        id: "cost_006", 
        costType: "INSURANCE", 
        description: "保险费", 
        amount: insurance, 
        currency: quotationData.currency || "USD",
        percentage: (insurance / totalCost) * 100 
      },
      { 
        id: "cost_007", 
        costType: "HANDLING_FEE", 
        description: "手续费", 
        amount: handlingFee, 
        currency: quotationData.currency || "USD",
        percentage: (handlingFee / totalCost) * 100 
      },
      { 
        id: "cost_008", 
        costType: "OTHER", 
        description: "其他费用", 
        amount: otherCosts, 
        currency: quotationData.currency || "USD",
        percentage: (otherCosts / totalCost) * 100 
      },
    ];
  };

  // 计算包含利润的价格
  const calculatePricingInfo = (costBreakdown: any[]) => {
    if (!quotationData.customer || quotationItems.length === 0 || costBreakdown.length === 0) {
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
    setQuotationData(prev => ({ 
      ...prev, 
      customer, 
      destinationCountry: customer.country || ""
    }));
    // 保存客户信息到localStorage
    localStorage.setItem('selectedCustomer', JSON.stringify(customer));
  };

  // 处理产品选择
  const handleAddItem = () => {
    const selectedProductInfo = quotationItems.map(item => ({
      id: item.productId,
      quantity: item.quantity
    }));
    localStorage.setItem('selectedProductInfo', JSON.stringify(selectedProductInfo));
    router.push('/quotations/select-products?callbackUrl=/quotations/create/wizard');
  };

  // 处理从产品选择页面返回的数据
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      
      if (event.data?.type === 'PRODUCTS_SELECTED') {
        const selectedProducts = event.data.products;
        const newItems = selectedProducts.map((product: any) => ({
          id: `item_${Date.now()}_${product.id}`,
          productId: product.id,
          productName: product.name_cn || product.name_en || '未命名产品',
          sku: product.sku,
          quantity: product.quantity,
          unitPrice: product.unitPrice,
          totalAmount: product.unitPrice * product.quantity,
          currency: quotationData.currency,
          unit: product.unit,
          weight: product.weight || 0,
          volume: product.volume || 0,
        }));

        setQuotationItems(prev => [...prev, ...newItems]);
      }
    };

    window.addEventListener('message', handleMessage);
    
    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, [quotationData.currency]);

  // 处理localStorage中的产品数据
  useEffect(() => {
    const storedProducts = localStorage.getItem('selectedProducts');
    const storedCustomer = localStorage.getItem('selectedCustomer');
    
    // 恢复客户数据
    if (storedCustomer) {
      try {
        const selectedCustomer = JSON.parse(storedCustomer);
        setQuotationData(prev => ({ 
          ...prev, 
          customer: selectedCustomer,
          destinationCountry: selectedCustomer.country || ""
        }));
      } catch (error) {
        console.error('解析选中客户数据时出错:', error);
      } finally {
        localStorage.removeItem('selectedCustomer');
      }
    }
    
    // 恢复产品数据
    if (storedProducts) {
      try {
        const selectedProducts = JSON.parse(storedProducts);
        const newItems = selectedProducts.map((product: any) => ({
          id: `item_${Date.now()}_${product.id}`,
          productId: product.id,
          productName: product.name_cn || product.name_en || '未命名产品',
          sku: product.sku,
          quantity: product.quantity,
          unitPrice: product.unitPrice,
          totalAmount: product.unitPrice * product.quantity,
          currency: "USD",
          unit: product.unit,
          weight: product.weight || 0,
          volume: product.volume || 0,
        }));

        // 只有当没有重复的产品时才添加
        setQuotationItems(prev => {
          const existingProductIds = new Set(prev.map((item: any) => item.productId));
          const uniqueNewItems = newItems.filter((item: any) => !existingProductIds.has(item.productId));
          return [...prev, ...uniqueNewItems];
        });
      } catch (error) {
        console.error('解析选中产品数据时出错:', error);
      } finally {
        localStorage.removeItem('selectedProducts');
      }
    }
  }, []); // 空依赖数组，只在组件挂载时运行一次

  // 处理数量修改
  const handleQuantityChange = (itemId: string, quantity: number) => {
    setQuotationItems(prevItems => 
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
    setQuotationItems(quotationItems.filter(item => item.id !== itemId));
  };

  // 处理下一步
  const handleNext = () => {
    if (step === 1) {
      // 验证基本信息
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
    } else if (step === 2) {
      // 验证费用信息
      // 这里可以添加费用验证逻辑
    }
    
    setStep(step + 1);
  };

  // 处理上一步
  const handlePrevious = () => {
    setStep(step - 1);
  };

  // 处理提交
  const handleSubmit = async () => {
    // 计算成本分解和定价信息
    const costBreakdown = calculateCostBreakdown();
    const pricingInfo = calculatePricingInfo(costBreakdown);
    
    setCalculatedCostBreakdown(costBreakdown);
    setCalculatedPricingInfo(pricingInfo);
    
    // 准备API数据
    const quotationPayload: any = {
      customerId: quotationData.customer.id,
      quotationDate: quotationData.quotationDate,
      expiryDate: quotationData.expiryDate,
      tradeTerms: quotationData.tradeTerms,
      currency: quotationData.currency,
      notes: quotationData.notes,
      paymentTermId: quotationData.paymentTermId || undefined,
      originPortId: quotationData.originPort || undefined,  // 修复字段名
      destinationPortId: quotationData.destinationPort || undefined,  // 修复字段名
      shippingMethodId: quotationData.shippingMethodId || undefined,
      deliveryTermId: quotationData.deliveryTermId || undefined,
      bankInfoId: quotationData.bankInfoId || undefined,
      deliveryTime: quotationData.deliveryTime || undefined,
      deliveryPlace: quotationData.deliveryPlace || undefined,
      paypalEmail: quotationData.paypalEmail || undefined,
      items: quotationItems.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalAmount: item.totalAmount,
        notes: item.notes || ''
      })),
      costBreakdowns: costBreakdown.map(item => ({
        costType: item.costType,
        description: item.description,
        amount: item.amount,
        currency: item.currency,
        percentage: item.percentage
      }))
    };

    // 过滤掉空值字段，但保留必需字段
    const requiredFields = ['customerId', 'quotationDate', 'expiryDate', 'tradeTerms', 'currency', 'items', 'costBreakdowns'];
    Object.keys(quotationPayload).forEach(key => {
      if (!requiredFields.includes(key) && (quotationPayload[key] === "" || quotationPayload[key] === null || quotationPayload[key] === undefined)) {
        delete quotationPayload[key];
      }
    });

    try {
      let response;
      
      if (isEditMode && quotationId) {
        // 编辑模式
        response = await fetch(`/api/quotations/${quotationId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(quotationPayload),
        });
      } else {
        // 创建模式
        response = await fetch('/api/quotations', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(quotationPayload),
        });
      }

      if (response.ok) {
        alert(isEditMode ? '报价更新成功！' : '报价创建成功！');
        router.push('/quotations');
      } else {
        const errorData = await response.json();
        alert(isEditMode ? `报价更新失败: ${errorData.error}` : `报价创建失败: ${errorData.error}`);
      }
    } catch (error) {
      console.error(isEditMode ? '更新报价时出错:' : '创建报价时出错:', error);
      alert(isEditMode ? '报价更新失败，请查看控制台了解详情' : '报价创建失败，请查看控制台了解详情');
    }
  };

  // 处理返回
  const handleBack = () => {
    router.push('/quotations');
  };

  // 自动计算费用
  const handleAutoCalculate = async () => {
    try {
      const { totalAmount, totalWeight, totalVolume } = calculateTotals();
      
      // 计算国内运费
      const domesticFreight = quotationCalculationService.calculateDomesticShipping({
        weight: totalWeight,
        volume: totalVolume,
        distance: calcParams.distance,
        origin: calcParams.origin,
        destination: calcParams.destination
      });
      
      // 计算出口关税
      const exportDuty = quotationCalculationService.calculateExportDuty(
        totalAmount, 
        "LED Products", 
        quotationData.destinationCountry || "US"
      );
      
      // 计算保险费
      const insurance = quotationCalculationService.calculateInsurance(
        totalAmount + domesticFreight, 
        quotationData.tradeTerms
      );
      
      // 计算手续费
      const handlingFee = quotationCalculationService.calculateHandlingFee(
        totalAmount, 
        quotationData.customer?.creditLevel || "B"
      );
      
      // 更新费用数据
      setCostData({
        domesticFreight,
        internationalFreight: 0, // 需要根据实际情况计算
        exportDuty,
        importDuty: 0, // 需要根据目的地国家计算
        insurance,
        handlingFee,
        otherCosts: totalAmount * 0.05, // 5%的其他费用
      });
      
      alert('费用已自动计算完成');
    } catch (error) {
      console.error('自动计算费用时出错:', error);
      alert('自动计算费用失败，请手动输入');
    }
  };

  if (loading) {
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
              <h1 className="text-3xl font-bold tracking-tight">{isEditMode ? '编辑外贸报价' : '创建外贸报价'} (步骤 {step}/3)</h1>
              <p className="text-muted-foreground">{isEditMode ? '分步骤编辑报价单' : '分步骤创建报价单'}</p>
            </div>
          </div>
          <div className="flex space-x-2">
            <Button variant="outline" onClick={handleBack}>
              取消
            </Button>
          </div>
        </div>

        {/* 步骤指示器 */}
        <div className="mb-8">
          <div className="flex items-center justify-center space-x-4">
            {[1, 2, 3].map((stepNum) => (
              <div key={stepNum} className="flex items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  step === stepNum 
                    ? 'bg-primary text-primary-foreground' 
                    : step > stepNum 
                      ? 'bg-secondary text-secondary-foreground' 
                      : 'bg-muted text-muted-foreground'
                }`}>
                  {step > stepNum ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                    </svg>
                  ) : (
                    <span className="font-medium">{stepNum}</span>
                  )}
                </div>
                <div className="ml-3 text-sm font-medium">
                  {stepNum === 1 && '基本信息'}
                  {stepNum === 2 && '费用录入'}
                  {stepNum === 3 && '生成报价'}
                </div>
                {stepNum < 3 && (
                  <div className="ml-6 w-16 h-0.5 bg-muted"></div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* 步骤内容 */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            {/* 步骤1: 基本信息 */}
            {step === 1 && (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <MapPin className="mr-2 h-5 w-5 text-primary" />
                      客户信息
                    </CardTitle>
                    <CardDescription>选择报价的客户</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <CustomerSelector
                        customers={customers}
                        selectedCustomer={quotationData.customer}
                        onCustomerSelect={handleCustomerSelect}
                      />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Package className="mr-2 h-5 w-5 text-primary" />
                      报价项目
                    </CardTitle>
                    <CardDescription>添加报价包含的产品和数量</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="mb-4">
                      <Button onClick={handleAddItem} className="gap-2">
                        <Plus className="h-4 w-4" />
                        选择产品
                      </Button>
                    </div>

                    {quotationItems.length > 0 && (
                      <div className="border rounded-lg overflow-hidden">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead className="w-[40%]">产品名称</TableHead>
                              <TableHead>SKU</TableHead>
                              <TableHead>数量</TableHead>
                              <TableHead>单价</TableHead>
                              <TableHead>小计</TableHead>
                              <TableHead className="text-right">操作</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {quotationItems.map((item) => (
                              <TableRow key={item.id} className="hover:bg-muted/50">
                                <TableCell className="font-medium">{item.productName}</TableCell>
                                <TableCell>{item.sku}</TableCell>
                                <TableCell>
                                  <div className="flex items-center">
                                    <Input
                                      type="number"
                                      min="1"
                                      value={item.quantity}
                                      onChange={(e) => handleQuantityChange(item.id, parseInt(e.target.value) || 1)}
                                      className="w-20"
                                    />
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <div className="flex items-center">
                                    <span className="text-muted-foreground mr-1">{item.currency}</span>
                                    <span>{item.unitPrice.toFixed(2)}</span>
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <div className="flex items-center">
                                    <span className="text-muted-foreground mr-1">{item.currency}</span>
                                    <span className="font-medium">{item.totalAmount.toFixed(2)}</span>
                                  </div>
                                </TableCell>
                                <TableCell className="text-right">
                                  <Button 
                                    variant="ghost" 
                                    size="sm" 
                                    onClick={() => handleRemoveItem(item.id)}
                                    className="hover:bg-destructive/10 hover:text-destructive"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                        <div className="border-t p-4 bg-muted/30">
                          <div className="flex justify-between items-center">
                            <span className="font-medium">总计</span>
                            <div className="flex items-center">
                              <span className="text-muted-foreground mr-1">{quotationData.currency}</span>
                              <span className="text-lg font-bold">{totalAmount.toFixed(2)}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <MapPin className="mr-2 h-5 w-5 text-primary" />
                      运输信息
                    </CardTitle>
                    <CardDescription>选择贸易条件和港口信息</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="quotationDate" className="flex items-center">
                        <Calendar className="w-4 h-4 mr-2 text-muted-foreground" />
                        报价日期
                      </Label>
                      <Input
                        id="quotationDate"
                        type="date"
                        value={quotationData.quotationDate}
                        onChange={(e) => setQuotationData({ ...quotationData, quotationDate: e.target.value })}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="expiryDate" className="flex items-center">
                        <Calendar className="w-4 h-4 mr-2 text-muted-foreground" />
                        到期日
                      </Label>
                      <Input
                        id="expiryDate"
                        type="date"
                        value={quotationData.expiryDate}
                        onChange={(e) => setQuotationData({ ...quotationData, expiryDate: e.target.value })}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="tradeTerms" className="flex items-center">
                        <svg className="w-4 h-4 mr-2 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
                        </svg>
                        贸易条件
                      </Label>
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
                    
                    <input type="hidden" value="CN" />
                    
                    {/* 简化港口选择逻辑：始终显示装运港和目的港 */}
                    <div className="space-y-2">
                      <Label htmlFor="originPort" className="flex items-center">
                        <svg className="w-4 h-4 mr-2 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                        </svg>
                        装运港
                      </Label>
                      <Select
                        value={quotationData.originPort}
                        onValueChange={(value) => setQuotationData({ ...quotationData, originPort: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="选择装运港" />
                        </SelectTrigger>
                        <SelectContent>
                          {ports
                            .filter(port => port.country === "CN")
                            .map((port) => (
                              <SelectItem key={port.id} value={port.id}>
                                {port.name} {port.code && `(${port.code})`}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                      {quotationData.originPort && (
                        <p className="text-sm text-muted-foreground mt-1">
                          {(() => {
                            const port = ports.find(p => p.id === quotationData.originPort);
                            return port ? `港口代码: ${port.code || 'N/A'}` : '';
                          })()}
                        </p>
                      )}
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="destinationPort" className="flex items-center">
                        <svg className="w-4 h-4 mr-2 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                        </svg>
                        目的港
                      </Label>
                      <Select
                        value={quotationData.destinationPort}
                        onValueChange={(value) => setQuotationData({ ...quotationData, destinationPort: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="选择目的港" />
                        </SelectTrigger>
                        <SelectContent>
                          {ports
                            .filter(port => port.country !== "CN")
                            .map((port) => (
                              <SelectItem key={port.id} value={port.id}>
                                {port.name} {port.code && `(${port.code})`}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                      {quotationData.destinationPort && (
                        <p className="text-sm text-muted-foreground mt-1">
                          {(() => {
                            const port = ports.find(p => p.id === quotationData.destinationPort);
                            return port ? `港口代码: ${port.code || 'N/A'}` : '';
                          })()}
                        </p>
                      )}
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="shippingMethodId" className="flex items-center">
                        <svg className="w-4 h-4 mr-2 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path>
                        </svg>
                        运输方式
                      </Label>
                      <Select
                        value={quotationData.shippingMethodId}
                        onValueChange={(value) => setQuotationData({ ...quotationData, shippingMethodId: value })}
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
                    
                    <div className="space-y-2">
                      <Label htmlFor="deliveryTermId" className="flex items-center">
                        <svg className="w-4 h-4 mr-2 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                        </svg>
                        交货条件
                      </Label>
                      <Select
                        value={quotationData.deliveryTermId}
                        onValueChange={(value) => setQuotationData({ ...quotationData, deliveryTermId: value })}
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
                    
                    <div className="space-y-2">
                      <Label htmlFor="deliveryTime" className="flex items-center">
                        <Calendar className="w-4 h-4 mr-2 text-muted-foreground" />
                        交货时间
                      </Label>
                      <Input
                        id="deliveryTime"
                        type="date"
                        value={quotationData.deliveryTime}
                        onChange={(e) => setQuotationData({ ...quotationData, deliveryTime: e.target.value })}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="deliveryPlace" className="flex items-center">
                        <MapPin className="w-4 h-4 mr-2 text-muted-foreground" />
                        交货地点
                      </Label>
                      <Textarea
                        id="deliveryPlace"
                        value={quotationData.deliveryPlace}
                        onChange={(e) => setQuotationData({ ...quotationData, deliveryPlace: e.target.value })}
                        placeholder="完整的交货地址"
                        rows={3}
                      />
                    </div>
                    
                    <div className="border-t pt-4 mt-4">
                      <h3 className="text-lg font-medium mb-4 flex items-center">
                        <svg className="w-5 h-5 mr-2 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                        </svg>
                        付款信息
                      </h3>
                      
                      <div className="mb-4 space-y-2">
                        <Label htmlFor="paypalEmail" className="flex items-center">
                          <svg className="w-4 h-4 mr-2 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path>
                          </svg>
                          PayPal邮箱
                        </Label>
                        <Select
                          value={quotationData.paypalEmail}
                          onValueChange={(value) => setQuotationData({ ...quotationData, paypalEmail: value })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="选择PayPal邮箱" />
                          </SelectTrigger>
                          <SelectContent>
                            {paypalConfigs.map((config) => (
                              <SelectItem key={config.id} value={config.email}>
                                {config.email}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="bankInfoId" className="flex items-center">
                          <svg className="w-4 h-4 mr-2 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3"></path>
                          </svg>
                          银行转账信息
                        </Label>
                        <Select
                          value={quotationData.bankInfoId}
                          onValueChange={(value) => setQuotationData({ ...quotationData, bankInfoId: value })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="选择银行信息" />
                          </SelectTrigger>
                          <SelectContent>
                            {bankInfoList.map((bank) => (
                              <SelectItem key={bank.id} value={bank.id}>
                                {bank.name} - {bank.beneficiaryName}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {quotationData.bankInfoId && (
                          <div className="mt-2 p-3 bg-secondary rounded-md border border-secondary/50">
                            {(() => {
                              const selectedBank = bankInfoList.find(bank => bank.id === quotationData.bankInfoId);
                              return selectedBank ? (
                                <div className="text-sm space-y-1">
                                  <p><span className="font-medium">银行:</span> {selectedBank.name}</p>
                                  <p><span className="font-medium">地址:</span> {selectedBank.address}</p>
                                  <p><span className="font-medium">SWIFT:</span> {selectedBank.swiftCode}</p>
                                  <p><span className="font-medium">受益人:</span> {selectedBank.beneficiaryName}</p>
                                  <p><span className="font-medium">账户:</span> {selectedBank.accountNumber}</p>
                                  {selectedBank.phoneNumber && <p><span className="font-medium">电话:</span> {selectedBank.phoneNumber}</p>}
                                  {selectedBank.beneficiaryAddress && <p><span className="font-medium">受益人地址:</span> {selectedBank.beneficiaryAddress}</p>}
                                </div>
                              ) : null;
                            })()}
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <Label className="flex items-center">
                          <svg className="w-4 h-4 mr-2 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                          </svg>
                          付款条件
                        </Label>
                        <Button 
                          variant="link" 
                          className="text-sm p-0 h-auto text-blue-600 hover:text-blue-800"
                          onClick={() => router.push('/settings/payment-terms')}
                        >
                          管理付款条件
                        </Button>
                      </div>
                      <Select
                        value={quotationData.paymentTermId}
                        onValueChange={(value) => setQuotationData({ ...quotationData, paymentTermId: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="选择付款条件" />
                        </SelectTrigger>
                        <SelectContent>
                          {paymentTerms.map((term) => (
                            <SelectItem key={term.id} value={term.id}>
                              {term.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="notes" className="flex items-center">
                        <svg className="w-4 h-4 mr-2 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                        </svg>
                        备注
                      </Label>
                      <Textarea
                        id="notes"
                        value={quotationData.notes}
                        onChange={(e) => setQuotationData({ ...quotationData, notes: e.target.value })}
                        placeholder="添加备注信息"
                        rows={3}
                      />
                    </div>
                  </CardContent>
                </Card>
              </>
            )}

            {/* 步骤2: 费用录入 */}
            {step === 2 && (
              <>
                <Card className="sticky top-6">
                  <CardHeader>
                    <CardTitle>费用概览</CardTitle>
                    <CardDescription>当前费用汇总</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {/* 显示重量、体积、距离等信息 */}
                    <div className="mb-4 p-3 bg-muted rounded-md">
                      <h4 className="font-medium mb-2">货物信息</h4>
                      <div className="grid grid-cols-3 gap-2 text-sm">
                        <div>
                          <span className="text-muted-foreground">总重量:</span>
                          <span className="ml-1 font-medium">{totalWeight.toFixed(2)} kg</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">总体积:</span>
                          <span className="ml-1 font-medium">{totalVolume.toFixed(2)} m³</span>
                        </div>
                        <div>
                          <span className="text-muted-foreground">距离:</span>
                          <span className="ml-1 font-medium">{calcParams.distance.toLocaleString()} km</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">产品成本</span>
                        <span>{quotationData.currency} {totalAmount.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">国内运费</span>
                        <span>{quotationData.currency} {costData.domesticFreight.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">国际运费</span>
                        <span>{quotationData.currency} {costData.internationalFreight.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">出口关税</span>
                        <span>{quotationData.currency} {costData.exportDuty.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">进口关税</span>
                        <span>{quotationData.currency} {costData.importDuty.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">保险费</span>
                        <span>{quotationData.currency} {costData.insurance.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">手续费</span>
                        <span>{quotationData.currency} {costData.handlingFee.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">其他费用</span>
                        <span>{quotationData.currency} {costData.otherCosts.toFixed(2)}</span>
                      </div>
                      <div className="border-t pt-2 mt-2">
                        <div className="flex justify-between font-semibold">
                          <span>总成本</span>
                          <span>
                            {quotationData.currency} {(
                              totalAmount + 
                              costData.domesticFreight + 
                              costData.internationalFreight + 
                              costData.exportDuty + 
                              costData.importDuty + 
                              costData.insurance + 
                              costData.handlingFee + 
                              costData.otherCosts
                            ).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="sticky top-6">
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Calculator className="w-5 h-5 mr-2 text-primary" />
                      费用计算
                    </CardTitle>
                    <CardDescription>手动输入或自动计算各项费用</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="domesticFreight" className="flex items-center">
                          <svg className="w-4 h-4 mr-2 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path>
                          </svg>
                          国内运费
                        </Label>
                        <div className="relative">
                          <DollarSign className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="domesticFreight"
                            type="number"
                            min="0"
                            step="0.01"
                            value={costData.domesticFreight}
                            onChange={(e) => setCostData({ ...costData, domesticFreight: parseFloat(e.target.value) || 0 })}
                            className="pl-8"
                          />
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="internationalFreight" className="flex items-center">
                          <svg className="w-4 h-4 mr-2 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                          </svg>
                          国际运费
                        </Label>
                        <div className="relative">
                          <DollarSign className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="internationalFreight"
                            type="number"
                            min="0"
                            step="0.01"
                            value={costData.internationalFreight}
                            onChange={(e) => setCostData({ ...costData, internationalFreight: parseFloat(e.target.value) || 0 })}
                            className="pl-8"
                          />
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="exportDuty" className="flex items-center">
                          <svg className="w-4 h-4 mr-2 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path>
                          </svg>
                          出口关税
                        </Label>
                        <div className="relative">
                          <DollarSign className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="exportDuty"
                            type="number"
                            min="0"
                            step="0.01"
                            value={costData.exportDuty}
                            onChange={(e) => setCostData({ ...costData, exportDuty: parseFloat(e.target.value) || 0 })}
                            className="pl-8"
                          />
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="importDuty" className="flex items-center">
                          <svg className="w-4 h-4 mr-2 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path>
                          </svg>
                          进口关税
                        </Label>
                        <div className="relative">
                          <DollarSign className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="importDuty"
                            type="number"
                            min="0"
                            step="0.01"
                            value={costData.importDuty}
                            onChange={(e) => setCostData({ ...costData, importDuty: parseFloat(e.target.value) || 0 })}
                            className="pl-8"
                          />
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="insurance" className="flex items-center">
                          <svg className="w-4 h-4 mr-2 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path>
                          </svg>
                          保险费
                        </Label>
                        <div className="relative">
                          <DollarSign className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="insurance"
                            type="number"
                            min="0"
                            step="0.01"
                            value={costData.insurance}
                            onChange={(e) => setCostData({ ...costData, insurance: parseFloat(e.target.value) || 0 })}
                            className="pl-8"
                          />
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="handlingFee" className="flex items-center">
                          <svg className="w-4 h-4 mr-2 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                          </svg>
                          手续费
                        </Label>
                        <div className="relative">
                          <DollarSign className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="handlingFee"
                            type="number"
                            min="0"
                            step="0.01"
                            value={costData.handlingFee}
                            onChange={(e) => setCostData({ ...costData, handlingFee: parseFloat(e.target.value) || 0 })}
                            className="pl-8"
                          />
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="otherCosts" className="flex items-center">
                          <svg className="w-4 h-4 mr-2 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                          </svg>
                          其他费用
                        </Label>
                        <div className="relative">
                          <DollarSign className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="otherCosts"
                            type="number"
                            min="0"
                            step="0.01"
                            value={costData.otherCosts}
                            onChange={(e) => setCostData({ ...costData, otherCosts: parseFloat(e.target.value) || 0 })}
                            className="pl-8"
                          />
                        </div>
                      </div>
                      
                      {/* 添加利润率输入框 */}
                      <div className="space-y-2">
                        <Label htmlFor="profitMargin" className="flex items-center">
                          <svg className="w-4 h-4 mr-2 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                          </svg>
                          利润率 (%)
                        </Label>
                        <div className="relative">
                          <Input
                            id="profitMargin"
                            type="number"
                            min="0"
                            max="100"
                            step="0.1"
                            value={profitMargin * 100}
                            onChange={(e) => setProfitMargin(parseFloat(e.target.value) / 100 || 0)}
                            className="pl-8"
                          />
                          <span className="absolute right-3 top-2.5 text-muted-foreground">%</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="pt-4 border-t">
                      <Button 
                        variant="outline" 
                        className="w-full gap-2"
                        onClick={handleAutoCalculate}
                      >
                        <Settings className="h-4 w-4" />
                        自动计算费用
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}

            {/* 步骤3: 生成报价 */}
            {step === 3 && (
              <Card className="sticky top-6">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <svg className="w-5 h-5 mr-2 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                    </svg>
                    报价概览
                  </CardTitle>
                  <CardDescription>最终报价详情</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div>
                      <h3 className="font-medium mb-2">客户信息</h3>
                      <div className="bg-muted p-3 rounded-md">
                        <p className="font-medium">{quotationData.customer?.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {quotationData.customer?.company_cn || quotationData.customer?.company_en}
                        </p>
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="font-medium mb-2">产品项目</h3>
                      <div className="space-y-2 max-h-60 overflow-y-auto">
                        {quotationItems.map((item) => {
                          // 计算包含利润的单价和总价
                          const unitPriceWithProfit = item.unitPrice * (1 + profitMargin);
                          const totalAmountWithProfit = unitPriceWithProfit * item.quantity;
                          
                          return (
                            <div key={item.id} className="flex justify-between items-center p-2 bg-muted rounded-md">
                              <div>
                                <p className="font-medium text-sm">{item.productName}</p>
                                <p className="text-xs text-muted-foreground">SKU: {item.sku}</p>
                              </div>
                              <div className="text-right">
                                <p className="text-sm">{item.quantity} × {unitPriceWithProfit.toFixed(2)} {item.currency}</p>
                                <p className="text-sm font-medium">{totalAmountWithProfit.toFixed(2)} {item.currency}</p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      <div className="flex justify-between items-center mt-2 pt-2 border-t">
                        <span className="font-medium">小计</span>
                        <span className="font-medium">
                          {calculatedPricingInfo 
                            ? calculatedPricingInfo.finalTotalAmount.toFixed(2) 
                            : totalAmount.toFixed(2)} {quotationData.currency}
                        </span>
                      </div>
                    </div>
                    
                    {calculatedCostBreakdown.length > 0 && (
                      <div>
                        <h3 className="font-medium mb-2">成本分解</h3>
                        <div className="space-y-1">
                          {calculatedCostBreakdown.map((cost) => (
                            <div key={cost.id} className="flex justify-between text-sm">
                              <span>{cost.description}</span>
                              <span>{cost.amount.toFixed(2)} {cost.currency}</span>
                            </div>
                          ))}
                          <div className="flex justify-between font-medium pt-1 border-t">
                            <span>总成本</span>
                            <span>{calculatedCostBreakdown.reduce((sum, item) => sum + item.amount, 0).toFixed(2)} {quotationData.currency}</span>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {calculatedPricingInfo && (
                      <div className="bg-primary/5 p-4 rounded-md border border-primary/20">
                        <h3 className="font-medium mb-2 flex items-center">
                          <svg className="w-4 h-4 mr-2 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                          </svg>
                          最终报价
                        </h3>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span>产品成本</span>
                            <span>{calculatedPricingInfo.originalTotalAmount.toFixed(2)} {quotationData.currency}</span>
                          </div>
                          <div className="flex justify-between text-green-600">
                            <span>利润 ({(calculatedPricingInfo.profitMargin * 100).toFixed(1)}%)</span>
                            <span>+{calculatedPricingInfo.profitAmount.toFixed(2)} {quotationData.currency}</span>
                          </div>
                          <div className="flex justify-between font-bold text-lg pt-2 border-t">
                            <span>最终报价</span>
                            <span>{calculatedPricingInfo.finalTotalAmount.toFixed(2)} {quotationData.currency}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
        
        {/* 导航按钮 */}
        <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 bg-background border rounded-lg shadow-lg p-3">
          <div className="flex items-center space-x-4">
            <Button 
              variant="outline" 
              onClick={handlePrevious} 
              disabled={step === 1}
              className="gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              上一步
            </Button>
            <Button 
              onClick={step === 3 ? handleSubmit : handleNext}
              disabled={step === 3 && !calculatedPricingInfo}
              className={step === 3 ? "gap-2" : "gap-2"}
            >
              {step === 3 ? (isEditMode ? '更新报价' : '生成报价') : '下一步'}
              {step !== 3 && <ArrowRight className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}