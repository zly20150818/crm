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
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  FileText,
  Package,
  Calculator,
  Plus,
  Trash2,
  Calendar,
  MapPin,
  DollarSign,
  Settings,
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { TradeTerms } from "@/types/trade";
import { quotationCalculationService } from "@/services/trade/QuotationCalculationService";
import { countryPortService } from "@/services/trade/CountryPortService";
import { MainLayout } from "@/components/layout/main-layout";
import { CustomerSelector } from "@/components/quotation/customer-selector";
import { ProductSelectorDialog } from "@/components/quotation/product-selector-dialog";
import { BulkPriceAdjustment } from "@/components/quotation/bulk-price-adjustment";
import { useExchangeRate } from '@/hooks/use-exchange-rate';

// 添加自定义样式
const styles = `
  .quotation-header {
    background: linear-gradient(135deg, #f0f4f8, #e2e8f0);
    border-radius: 0.5rem;
    padding: 1.5rem;
    margin-bottom: 1.5rem;
  }
  
  .quotation-title {
    font-size: 2rem;
    font-weight: 700;
    color: #1e293b;
    margin-bottom: 0.5rem;
  }
  
  .quotation-subtitle {
    color: #64748b;
    font-size: 1rem;
  }
  
  .info-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 1.5rem;
    margin-bottom: 1.5rem;
  }
  
  .info-card {
    background: white;
    border-radius: 0.5rem;
    padding: 1.25rem;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    border: 1px solid #e2e8f0;
  }
  
  .info-card-title {
    font-size: 1.125rem;
    font-weight: 600;
    color: #1e293b;
    margin-bottom: 1rem;
    display: flex;
    align-items: center;
  }
  
  .info-card-title svg {
    margin-right: 0.5rem;
  }
  
  .info-item {
    display: flex;
    justify-content: space-between;
    margin-bottom: 0.75rem;
    padding-bottom: 0.75rem;
    border-bottom: 1px solid #f1f5f9;
  }
  
  .info-item:last-child {
    margin-bottom: 0;
    padding-bottom: 0;
    border-bottom: none;
  }
  
  .info-label {
    color: #64748b;
    font-size: 0.875rem;
  }
  
  .info-value {
    font-weight: 500;
    color: #1e293b;
  }
  
  .total-amount {
    font-size: 1.5rem;
    font-weight: 700;
    color: #0ea5e9;
  }
  
  .items-table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 1rem;
  }
  
  .items-table th {
    background-color: #f8fafc;
    padding: 0.75rem 1rem;
    text-align: left;
    font-weight: 600;
    color: #1e293b;
    border-bottom: 2px solid #e2e8f0;
  }
  
  .items-table td {
    padding: 0.75rem 1rem;
    border-bottom: 1px solid #f1f5f9;
  }
  
  .items-table tr:last-child td {
    border-bottom: none;
  }
  
  .items-table tr:hover {
    background-color: #f8fafc;
  }
  
  .text-right {
    text-align: right;
  }
  
  .text-center {
    text-align: center;
  }
  
  .section-divider {
    border-top: 1px solid #e2e8f0;
    margin: 2rem 0;
  }
  
  .action-buttons {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    margin-top: 1.5rem;
  }
  
  .price-input {
    width: 100px;
  }
  
  .edit-actions {
    display: flex;
    gap: 0.5rem;
    justify-content: flex-end;
  }
  
  @media (max-width: 768px) {
    .quotation-header {
      padding: 1rem;
    }
    
    .quotation-title {
      font-size: 1.5rem;
    }
    
    .info-grid {
      grid-template-columns: 1fr;
    }
    
    .action-buttons {
      flex-direction: column;
    }
    
    .action-buttons > * {
      width: 100%;
    }
  }
`;

export default function CreateQuotationPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const [isEditMode, setIsEditMode] = useState(false);
  const [quotationId, setQuotationId] = useState<string | null>(null);
  const [customers, setCustomers] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [countries, setCountries] = useState<any[]>([]);
  const [ports, setPorts] = useState<any[]>([]);
  const [paymentTerms, setPaymentTerms] = useState<any[]>([]);
  const [shippingMethods, setShippingMethods] = useState<any[]>([]);
  const [deliveryTerms, setDeliveryTerms] = useState<any[]>([]);
  const [bankInfoList, setBankInfoList] = useState<any[]>([]);
  const [paypalConfigs, setPaypalConfigs] = useState<any[]>([]);
  const [exporterInfoList, setExporterInfoList] = useState<any[]>([]);
  const [isProductSelectorOpen, setIsProductSelectorOpen] = useState(false);
  
  // 报价数据状态
  const [quotationData, setQuotationData] = useState({
    customer: null as any,
    quotationDate: new Date().toISOString().split('T')[0],
    expiryDate: "",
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
    termsAndConditions: "",
    signature: "",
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
  const [profitMargin, setProfitMargin] = useState(0.30); // 默认30%利润率
  
  // 添加批量调价上次输入值状态
  const [lastBulkAdjustment, setLastBulkAdjustment] = useState(0);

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
        
        // 获取出口方信息
        const exporterInfoResponse = await fetch('/api/exporter-info');
        const exporterInfoData = await exporterInfoResponse.json();
        setExporterInfoList(exporterInfoData.exporters || []);
        
        // 如果是编辑模式，获取报价详情
        if (editId) {
          setIsEditMode(true);
          setQuotationId(editId);
          
          // 获取报价详情
          const quotationResponse = await fetch(`/api/quotations/${editId}`);
          const quotation = await quotationResponse.json();
          
          // 设置报价数据
          setQuotationData({
            customer: quotation.customer,
            quotationDate: quotation.quotationDate,
            expiryDate: quotation.expiryDate,
            tradeTerms: quotation.tradeTerms,
            originCountry: quotation.originCountry || "CN",
            destinationCountry: quotation.destinationCountry,
            incotermsPlace: quotation.incotermsPlace || "",
            originPort: quotation.originPortId || "",
            destinationPort: quotation.destinationPortId || "",
            shippingMethodId: quotation.shippingMethodId || "",
            deliveryTermId: quotation.deliveryTermId || "",
            bankInfoId: quotation.bankInfoId || "",
            deliveryTime: quotation.deliveryTime || "",
            deliveryPlace: quotation.deliveryPlace || "",
            paypalEmail: quotation.paypalEmail || "",
            paymentTermId: quotation.paymentTermId || "",
            currency: quotation.currency,
            notes: quotation.notes || "",
            exporterInfoId: quotation.exporterInfoId || "",
            quotationNumber: quotation.quotationNumber || "",
            termsAndConditions: quotation.termsAndConditions || "",
            signature: quotation.signature || "",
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
          
          // 设置费用数据（从成本分解中提取）
          if (quotation.costBreakdowns && Array.isArray(quotation.costBreakdowns)) {
            const costDataFromBreakdown: any = {
              domesticFreight: 0,
              internationalFreight: 0,
              exportDuty: 0,
              importDuty: 0,
              insurance: 0,
              handlingFee: 0,
              otherCosts: 0,
            };
            
            // 从成本分解中提取各项费用
            quotation.costBreakdowns.forEach((cost: any) => {
              switch (cost.costType) {
                case 'DOMESTIC_FREIGHT':
                  costDataFromBreakdown.domesticFreight = cost.amount;
                  break;
                case 'INTERNATIONAL_FREIGHT':
                  costDataFromBreakdown.internationalFreight = cost.amount;
                  break;
                case 'EXPORT_DUTY':
                  costDataFromBreakdown.exportDuty = cost.amount;
                  break;
                case 'IMPORT_DUTY':
                  costDataFromBreakdown.importDuty = cost.amount;
                  break;
                case 'INSURANCE':
                  costDataFromBreakdown.insurance = cost.amount;
                  break;
                case 'HANDLING_FEE':
                  costDataFromBreakdown.handlingFee = cost.amount;
                  break;
                case 'OTHER':
                  costDataFromBreakdown.otherCosts = cost.amount;
                  break;
              }
            });
            
            setCostData(costDataFromBreakdown);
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

  // 监听货币变化，更新报价项目中的货币信息
  useEffect(() => {
    setQuotationItems(prevItems => 
      prevItems.map(item => ({
        ...item,
        currency: quotationData.currency
      }))
    );
  }, [quotationData.currency]);

  // 计算总金额
  const calculateTotals = () => {
    const totalAmount = quotationItems.reduce((sum, item) => sum + item.totalAmount, 0);
    const totalWeight = quotationItems.reduce((sum, item) => sum + (item.weight * item.quantity), 0);
    const totalVolume = quotationItems.reduce((sum, item) => sum + (item.volume * item.quantity), 0);

    return { totalAmount, totalWeight, totalVolume };
  };

  const { totalAmount, totalWeight, totalVolume } = calculateTotals();

  // 添加获取汇率的函数
  const getExchangeRate = async (fromCurrency: string, toCurrency: string) => {
    if (fromCurrency === toCurrency) {
      return { rate: 1, loading: false, error: null };
    }

    // 只支持涉及CNY的货币转换
    if (fromCurrency !== 'CNY' && toCurrency !== 'CNY') {
      return { rate: null, loading: false, error: '只支持涉及人民币(CNY)的货币转换' };
    }

    try {
      const response = await fetch('/api/exchange-rates/convert', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: 1,
          fromCurrency,
          toCurrency,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        return { rate: data.rate, loading: false, error: null };
      } else {
        return { rate: null, loading: false, error: data.error || '获取汇率失败' };
      }
    } catch (error: any) {
      return { rate: null, loading: false, error: error.message || '网络错误' };
    }
  };

  // 处理客户选择
  const handleCustomerSelect = (customer: any) => {
    setQuotationData(prev => ({ 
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
  const handleProductsSelect = async (selectedProducts: any[]) => {
    // 获取CNY到目标货币的汇率
    const { rate } = await getExchangeRate('CNY', quotationData.currency);
    const exchangeRate = rate || 1;

    const newItems = selectedProducts.map((product: any) => {
      // 成本价始终以CNY计算
      const costPriceCNY = parseFloat(product.unitPrice.toFixed(2));
      // 转换为报价货币的成本价
      const costPrice = parseFloat((costPriceCNY * exchangeRate).toFixed(2));
      
      // 销售价 = 成本价 * (1 + 利润率)
      const unitPrice = parseFloat((costPrice * (1 + profitMargin)).toFixed(2));
      
      return {
        id: `item_${Date.now()}_${product.id}`,
        productId: product.id,
        productName: product.name || product.name_en || '未命名产品',
        sku: product.sku,
        quantity: product.quantity || 1,
        costPrice, // 转换后的成本价
        unitPrice, // 包含利润的销售价
        totalAmount: parseFloat((unitPrice * (product.quantity || 1)).toFixed(2)), // 销售总价
        currency: quotationData.currency || "USD",
        unit: product.unit,
        weight: product.weight || 0,
        volume: product.volume || 0,
      };
    });

    // 只有当没有重复的产品时才添加
    setQuotationItems(prev => {
      const existingProductIds = new Set(prev.map((item: any) => item.productId));
      const uniqueNewItems = newItems.filter((item: any) => !existingProductIds.has(item.productId));
      return [...prev, ...uniqueNewItems];
    });
  };

  // 处理数量修改
  const handleQuantityChange = (itemId: string, quantity: number) => {
    setQuotationItems(prevItems => 
      prevItems.map(item => {
        if (item.id === itemId) {
          const newQuantity = Math.max(1, quantity);
          return {
            ...item,
            quantity: newQuantity,
            totalAmount: parseFloat((item.unitPrice * newQuantity).toFixed(2))
          };
        }
        return item;
      })
    );
  };

  // 处理单价修改（销售价）
  const handleUnitPriceChange = (itemId: string, unitPrice: number) => {
    setQuotationItems(prevItems => 
      prevItems.map(item => {
        if (item.id === itemId) {
          const newUnitPrice = Math.max(0, parseFloat(unitPrice.toFixed(2)));
          return {
            ...item,
            unitPrice: newUnitPrice,
            totalAmount: parseFloat((newUnitPrice * item.quantity).toFixed(2))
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

  // 处理批量调价
  const handleBulkPriceAdjustment = async (adjustmentPercentage: number) => {
    // 保存上次输入的调整值
    setLastBulkAdjustment(adjustmentPercentage);
    
    // 获取CNY到目标货币的汇率
    const { rate } = await getExchangeRate('CNY', quotationData.currency);
    const exchangeRate = rate || 1;
    
    setQuotationItems(prevItems => 
      prevItems.map(item => {
        // 重新计算成本价（基于CNY成本价）
        const costPriceCNY = parseFloat((item.costPrice / exchangeRate).toFixed(2));
        const costPrice = parseFloat((costPriceCNY * exchangeRate).toFixed(2));
        
        // 计算新的销售价
        const newUnitPrice = parseFloat((costPrice * (1 + (adjustmentPercentage / 100))).toFixed(2));
        
        return {
          ...item,
          costPrice,
          unitPrice: newUnitPrice,
          totalAmount: parseFloat((newUnitPrice * item.quantity).toFixed(2))
        };
      })
    );
  };

  // 处理提交
  const handleSubmit = async () => {
    // 计算成本分解
    const productCost = totalAmount;
    const domesticFreight = costData.domesticFreight;
    const internationalFreight = costData.internationalFreight;
    const exportDuty = costData.exportDuty;
    const importDuty = costData.importDuty;
    const insurance = costData.insurance;
    const handlingFee = costData.handlingFee;
    const otherCosts = costData.otherCosts;

    const totalCost = productCost + domesticFreight + internationalFreight + 
                      exportDuty + importDuty + insurance + handlingFee + otherCosts;
    
    const costBreakdown = [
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

    // 计算包含利润的价格
    const finalTotal = costBreakdown.reduce((sum, item) => sum + item.amount, 0);
    const userProfitMargin = profitMargin;
    const profitAmount = finalTotal * userProfitMargin;
    const finalPrice = finalTotal + profitAmount;
    
    const pricingInfo = {
      finalTotalAmount: parseFloat(finalPrice.toFixed(2)),
      originalTotalAmount: parseFloat(finalTotal.toFixed(2)),
      profitAmount: parseFloat(profitAmount.toFixed(2)),
      profitMargin: userProfitMargin
    };

    // 准备API数据
    const quotationPayload: any = {
      customerId: quotationData.customer?.id,
      quotationDate: quotationData.quotationDate,
      expiryDate: quotationData.expiryDate,
      tradeTerms: quotationData.tradeTerms,
      currency: quotationData.currency,
      notes: quotationData.notes,
      paymentTermId: quotationData.paymentTermId || undefined,
      originCountry: quotationData.originCountry || undefined,
      destinationCountry: quotationData.destinationCountry || undefined,
      incotermsPlace: quotationData.incotermsPlace || undefined,
      originPortId: quotationData.originPort || undefined,
      destinationPortId: quotationData.destinationPort || undefined,
      shippingMethodId: quotationData.shippingMethodId || undefined,
      deliveryTermId: quotationData.deliveryTermId || undefined,
      bankInfoId: quotationData.bankInfoId || undefined,
      deliveryTime: quotationData.deliveryTime || undefined,
      deliveryPlace: quotationData.deliveryPlace || undefined,
      paypalEmail: quotationData.paypalEmail || undefined,
      exporterInfoId: quotationData.exporterInfoId || undefined,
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

    // 过滤掉空值字段
    Object.keys(quotationPayload).forEach(key => {
      if (quotationPayload[key] === "" || quotationPayload[key] === null || quotationPayload[key] === undefined) {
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
        distance: 12000, // 默认距离
        origin: "上海",
        destination: "纽约"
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
      
      // 更新费用数据，确保所有值都保留两位小数
      setCostData({
        domesticFreight: parseFloat(domesticFreight.toFixed(2)),
        internationalFreight: 0, // 需要根据实际情况计算
        exportDuty: parseFloat(exportDuty.toFixed(2)),
        importDuty: 0, // 需要根据目的地国家计算
        insurance: parseFloat(insurance.toFixed(2)),
        handlingFee: parseFloat(handlingFee.toFixed(2)),
        otherCosts: parseFloat((totalAmount * 0.05).toFixed(2)), // 5%的其他费用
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
      <style jsx>{styles}</style>
      <div className="container mx-auto py-6">
        {/* 优化的标题区域 */}
        <div className="quotation-header">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="quotation-title">{isEditMode ? '编辑外贸报价' : '创建外贸报价'}</h1>
              <p className="quotation-subtitle">使用优化布局创建报价单</p>
            </div>
          </div>
          
          <div className="action-buttons">
            <Button variant="outline" onClick={handleBack}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              返回
            </Button>
            <Button 
              onClick={handleSubmit}
              disabled={!quotationData.customer || quotationItems.length === 0}
            >
              {isEditMode ? '更新报价' : '生成报价'}
            </Button>
          </div>
        </div>

        {/* 优化的信息展示区域 */}
        <div className="info-grid">
          {/* 客户信息卡片 */}
          <div className="info-card">
            <div className="info-card-title">
              <FileText className="h-5 w-5" />
              客户信息
            </div>
            <div className="space-y-3">
              <div className="info-item">
                <span className="info-label">客户</span>
                <span className="info-value">
                  <CustomerSelector
                    customers={customers}
                    selectedCustomer={quotationData.customer}
                    onCustomerSelect={handleCustomerSelect}
                  />
                </span>
              </div>
              <div className="info-item">
                <span className="info-label">公司</span>
                <span className="info-value">
                  {quotationData.customer?.company_cn || quotationData.customer?.company_en || 'N/A'}
                </span>
              </div>
              <div className="info-item">
                <span className="info-label">国家</span>
                <span className="info-value">{quotationData.customer?.country || 'N/A'}</span>
              </div>
            </div>
          </div>

          {/* 报价信息卡片 */}
          <div className="info-card">
            <div className="info-card-title">
              <Calculator className="h-5 w-5" />
              报价信息
            </div>
            <div className="space-y-3">
              <div className="info-item">
                <span className="info-label">报价日期</span>
                <span className="info-value">
                  <Input
                    type="date"
                    value={quotationData.quotationDate}
                    onChange={(e) => setQuotationData({ ...quotationData, quotationDate: e.target.value })}
                  />
                </span>
              </div>
              <div className="info-item">
                <span className="info-label">到期日</span>
                <span className="info-value">
                  <Input
                    type="date"
                    value={quotationData.expiryDate}
                    onChange={(e) => setQuotationData({ ...quotationData, expiryDate: e.target.value })}
                  />
                </span>
              </div>
              <div className="info-item">
                <span className="info-label">贸易条件</span>
                <span className="info-value">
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
                </span>
              </div>
              <div className="info-item">
                <span className="info-label">货币</span>
                <span className="info-value">
                  <Select
                    value={quotationData.currency}
                    onValueChange={(value) => setQuotationData({ ...quotationData, currency: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="USD">USD (美元)</SelectItem>
                      <SelectItem value="EUR">EUR (欧元)</SelectItem>
                      <SelectItem value="CNY">CNY (人民币)</SelectItem>
                    </SelectContent>
                  </Select>
                </span>
              </div>
            </div>
          </div>

          {/* 贸易信息卡片 */}
          <div className="info-card">
            <div className="info-card-title">
              <Package className="h-5 w-5" />
              贸易信息
            </div>
            <div className="space-y-3">
              <div className="info-item">
                <span className="info-label">装运港</span>
                <span className="info-value">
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
                </span>
              </div>
              <div className="info-item">
                <span className="info-label">目的港</span>
                <span className="info-value">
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
                </span>
              </div>
              <div className="info-item">
                <span className="info-label">运输方式</span>
                <span className="info-value">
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
                </span>
              </div>
              {/* 添加出口方选择 */}
              <div className="info-item">
                <span className="info-label">出口方</span>
                <span className="info-value">
                  <Select
                    value={quotationData.exporterInfoId}
                    onValueChange={(value) => setQuotationData({ ...quotationData, exporterInfoId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="选择出口方" />
                    </SelectTrigger>
                    <SelectContent>
                      {exporterInfoList.map((exporter) => (
                        <SelectItem key={exporter.id} value={exporter.id}>
                          {exporter.companyName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 报价项目表格 */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div>
                <CardTitle className="flex items-center">
                  <Package className="mr-2 h-5 w-5" />
                  报价项目
                </CardTitle>
                <CardDescription>添加报价包含的产品和数量</CardDescription>
              </div>
              <div className="mt-2 md:mt-0 flex gap-2">
                <Button onClick={handleAddItem}>
                  <Plus className="mr-2 h-4 w-4" />
                  选择产品
                </Button>
                <BulkPriceAdjustment 
                  onAdjust={handleBulkPriceAdjustment} 
                  defaultValue={lastBulkAdjustment || profitMargin * 100}
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {quotationItems.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>产品名称</TableHead>
                    <TableHead>SKU</TableHead>
                    <TableHead>数量</TableHead>
                    <TableHead className="text-right">成本价</TableHead>
                    <TableHead className="text-right">销售价</TableHead>
                    <TableHead className="text-right">小计</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {quotationItems.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>{item.productName}</TableCell>
                      <TableCell>{item.sku}</TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => handleQuantityChange(item.id, parseInt(e.target.value) || 1)}
                          className="w-20"
                        />
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end">
                          <span className="mr-1">{item.currency}</span>
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            value={item.costPrice ? item.costPrice.toFixed(2) : '0.00'}
                            readOnly
                            className="w-24 text-right bg-muted"
                          />
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end">
                          <span className="mr-1">{item.currency}</span>
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            value={item.unitPrice ? item.unitPrice.toFixed(2) : '0.00'}
                            onChange={(e) => handleUnitPriceChange(item.id, parseFloat(e.target.value) || 0)}
                            className="w-24 text-right"
                          />
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        {item.currency} {item.totalAmount ? item.totalAmount.toFixed(2) : '0.00'}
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
                  <TableRow className="font-semibold bg-muted/50">
                    <TableCell colSpan={5} className="text-right">总计</TableCell>
                    <TableCell className="text-right">
                      {quotationData.currency} {totalAmount ? totalAmount.toFixed(2) : '0.00'}
                    </TableCell>
                    <TableCell></TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Package className="mx-auto h-12 w-12" />
                <p className="mt-2">暂无报价项目</p>
                <p className="text-sm">点击"选择产品"按钮添加产品</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* 费用计算 */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Calculator className="mr-2 h-5 w-5" />
              费用计算
            </CardTitle>
            <CardDescription>手动输入或自动计算各项费用</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* 费用输入区域 */}
              <div className="md:col-span-2">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                        value={costData.domesticFreight ? costData.domesticFreight.toFixed(2) : '0.00'}
                        onChange={(e) => setCostData({ ...costData, domesticFreight: parseFloat(e.target.value) || 0 })}
                        className="pl-8"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="internationalFreight" className="flex items-center">
                      <svg className="w-4 h-4 mr-2 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 104 0 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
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
                        value={costData.internationalFreight ? costData.internationalFreight.toFixed(2) : '0.00'}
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
                        value={costData.exportDuty ? costData.exportDuty.toFixed(2) : '0.00'}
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
                        value={costData.importDuty ? costData.importDuty.toFixed(2) : '0.00'}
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
                        value={costData.insurance ? costData.insurance.toFixed(2) : '0.00'}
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
                        value={costData.handlingFee ? costData.handlingFee.toFixed(2) : '0.00'}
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
                        value={costData.otherCosts ? costData.otherCosts.toFixed(2) : '0.00'}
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
                
                <div className="pt-4">
                  <Button 
                    variant="outline" 
                    className="w-full gap-2"
                    onClick={() => handleAutoCalculate()}
                  >
                    <Settings className="h-4 w-4" />
                    自动计算费用
                  </Button>
                </div>
              </div>
              
              {/* 费用概览 */}
              <div className="border rounded-lg p-4">
                <h3 className="font-medium mb-4">费用概览</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">产品成本</span>
                    <span>{quotationData.currency} {totalAmount ? totalAmount.toFixed(2) : '0.00'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">国内运费</span>
                    <span>{quotationData.currency} {costData.domesticFreight ? costData.domesticFreight.toFixed(2) : '0.00'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">国际运费</span>
                    <span>{quotationData.currency} {costData.internationalFreight ? costData.internationalFreight.toFixed(2) : '0.00'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">出口关税</span>
                    <span>{quotationData.currency} {costData.exportDuty ? costData.exportDuty.toFixed(2) : '0.00'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">进口关税</span>
                    <span>{quotationData.currency} {costData.importDuty ? costData.importDuty.toFixed(2) : '0.00'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">保险费</span>
                    <span>{quotationData.currency} {costData.insurance ? costData.insurance.toFixed(2) : '0.00'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">手续费</span>
                    <span>{quotationData.currency} {costData.handlingFee ? costData.handlingFee.toFixed(2) : '0.00'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">其他费用</span>
                    <span>{quotationData.currency} {costData.otherCosts ? costData.otherCosts.toFixed(2) : '0.00'}</span>
                  </div>
                  <div className="border-t pt-2 mt-2">
                    <div className="flex justify-between font-semibold">
                      <span>总成本</span>
                      <span>
                        {quotationData.currency} {(
                          (totalAmount || 0) + 
                          (costData.domesticFreight || 0) + 
                          (costData.internationalFreight || 0) + 
                          (costData.exportDuty || 0) + 
                          (costData.importDuty || 0) + 
                          (costData.insurance || 0) + 
                          (costData.handlingFee || 0) + 
                          (costData.otherCosts || 0)
                        ).toFixed(2)}
                      </span>
                    </div>
                  </div>
                  <div className="border-t pt-2 mt-2">
                    <div className="flex justify-between font-bold text-lg">
                      <span>最终报价</span>
                      <span>
                        {quotationData.currency} {(
                          ((totalAmount || 0) + 
                          (costData.domesticFreight || 0) + 
                          (costData.internationalFreight || 0) + 
                          (costData.exportDuty || 0) + 
                          (costData.importDuty || 0) + 
                          (costData.insurance || 0) + 
                          (costData.handlingFee || 0) + 
                          (costData.otherCosts || 0)) * (1 + (profitMargin || 0))
                        ).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 交货与付款信息 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <svg className="w-5 h-5 mr-2 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
              </svg>
              交货与付款信息
            </CardTitle>
            <CardDescription>设置交货条件、时间及付款方式</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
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
            </div>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="paymentTermId" className="flex items-center">
                  <svg className="w-4 h-4 mr-2 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                  </svg>
                  付款条件
                </Label>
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
          </CardContent>
        </Card>
      </div>
      
      {/* 产品选择对话框 */}
      <ProductSelectorDialog
        open={isProductSelectorOpen}
        onOpenChange={setIsProductSelectorOpen}
        onProductsSelect={handleProductsSelect}
        existingProducts={quotationItems}
      />
    </MainLayout>
  );
}