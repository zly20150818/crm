"use client";

import { useState, useEffect, useCallback, useRef } from "react";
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
  Badge 
} from "@/components/ui/badge";
import { MainLayout } from "@/components/layout/main-layout";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Calculator,
} from "lucide-react";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAuth } from "@/components/auth-provider";
import { TradeTerms } from "@/types/trade";
import { ProductSelectorDialog } from "@/components/quotation/product-selector-dialog";
import { CustomerSelector } from "@/components/quotation/customer-selector";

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
  customPrice?: number;    // 自定义价格
  totalPrice: number;      // 总价
  isPriceLocked?: boolean; // 价格是否锁定（用户手动修改后锁定）
}

export default function QuotationCreatePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get('editId'); // 获取编辑ID
  const { user } = useAuth();
  const [customers, setCustomers] = useState<any[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null); // 选中的客户
  const [products, setProducts] = useState<Product[]>([]);
  const [paymentTerms, setPaymentTerms] = useState<PaymentTerm[]>([]); // 添加付款条件状态
  // 添加新的状态
  const [originPorts, setOriginPorts] = useState<OriginPort[]>([]);
  const [destinationPorts, setDestinationPorts] = useState<DestinationPort[]>([]);
  const [shippingMethods, setShippingMethods] = useState<ShippingMethod[]>([]);
  const [deliveryTerms, setDeliveryTerms] = useState<DeliveryTerm[]>([]);
  const [loading, setLoading] = useState(true);
  const [isProductSelectorOpen, setIsProductSelectorOpen] = useState(false);
  const [dataLoaded, setDataLoaded] = useState(false); // 添加数据加载状态
  
  // ✅ 新增：利润确认对话框状态
  const [showProfitDialog, setShowProfitDialog] = useState(false);
  const [profitDetails, setProfitDetails] = useState<any>(null);
  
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
  
  // 费用状态 - 扩展为完整的外贸费用项目
  const [costs, setCosts] = useState({
    // A. 国内段费用
    domesticFreight: 0,      // 国内运费
    warehousingFee: 0,       // 仓储费
    loadingFee: 0,           // 装卸费
    customsClearanceFee: 0,  // 报关费
    inspectionFee: 0,        // 商检费
    thcOrigin: 0,            // 起运港港杂费（THC）
    documentFee: 0,          // 文件费
    
    // B. 国际段费用
    internationalFreight: 0, // 国际运费
    insurance: 0,            // 保险费
    fuelSurcharge: 0,        // 燃油附加费
    
    // C. 目的地费用
    customsDuty: 0,          // 关税
    importVAT: 0,            // 进口增值税
    thcDestination: 0,       // 目的港港杂费
    importClearanceFee: 0,   // 进口清关费
    deliveryFee: 0,          // 送货费
    
    // D. 其他费用
    bankFee: 0,              // 银行费用
    commission: 0,           // 代理佣金
    handlingFee: 0,          // 操作费
    otherCosts: 0,           // 其他费用
  });
  
  // 汇率表状态
  const [exchangeRates, setExchangeRates] = useState([
    { currency: "USD/CNY", rate: 7.2500, validDate: "2025-10-11" },
    { currency: "EUR/CNY", rate: 7.8500, validDate: "2025-10-11" },
    { currency: "GBP/CNY", rate: 9.2000, validDate: "2025-10-11" },
  ]);
  
  // 防抖定时器ref
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  
  // 获取当前汇率
  const getCurrentExchangeRate = () => {
    const rateInfo = exchangeRates.find(rate => rate.currency.startsWith(quotationInfo.currency));
    return rateInfo ? rateInfo.rate : 1;
  };

  // 重新计算所有项目的价格（使用useCallback并声明所有依赖）
  const recalculateAllItems = useCallback((tradeTerms: TradeTerms, currentCosts: typeof costs, skipLocked: boolean = true) => {
    setQuotationItems(prevItems => 
      prevItems.map(item => {
        // 如果价格已锁定且skipLocked=true，跳过重新计算
        if (skipLocked && item.isPriceLocked) {
          return item; // 保持原样，不重新计算
        }
        
        // 根据贸易术语获取对应的默认利润率
        const profitRateConfig = profitRates.find(rate => rate.tradeTerms === tradeTerms);
        const profitRate = profitRateConfig ? profitRateConfig.rate : 15; // 默认15%
        
        // 成本基数：仅产品成本（不包含分摊费用）
        let costBase = item.unitCost;
        
        // 根据成本基数和利润率计算单价
        // 公式：单价 = 产品成本 × (1 + 利润率)
        const calculatedUnitPrice = costBase * (1 + profitRate / 100);
        // ✅ 四舍五入到2位小数
        const unitPrice = Math.round(calculatedUnitPrice * 100) / 100;
        
        // 重新计算总价（也四舍五入到2位小数）
        const calculatedTotalPrice = unitPrice * item.quantity;
        const totalPrice = Math.round(calculatedTotalPrice * 100) / 100;
        
        // 构建返回的对象，确保没有重复属性
        return {
          ...item,
          profitRate,     // 更新利润率
          unitPrice,      // 更新单价
          totalPrice,     // 更新总价
          isPriceLocked: false  // 重新计算后解除锁定
        };
      })
    );
  }, [profitRates]); // 仅依赖 profitRates

  // 防抖计算函数（传入最新的costs）
  const debouncedRecalculate = useCallback((tradeTerms: TradeTerms, currentCosts: typeof costs) => {
    // 清除之前的定时器
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    
    // 设置新的定时器（500ms延迟）
    debounceTimerRef.current = setTimeout(() => {
      recalculateAllItems(tradeTerms, currentCosts); // 传入最新的costs
    }, 500);
  }, [recalculateAllItems]); // 依赖recalculateAllItems
  
  // 组件卸载时清理定时器
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  // 获取基础数据（客户、产品等）
  useEffect(() => {
    const fetchData = async () => {
      try {
        // 获取客户数据
        const customerResponse = await fetch('/api/quotations/data?type=customers');
        const customerData = await customerResponse.json();
        console.log('[QuotationCreate] 客户数据响应:', customerData);
        const loadedCustomers = customerData.customers || [];
        setCustomers(loadedCustomers);
        console.log('[QuotationCreate] 设置客户列表:', loadedCustomers.length, '个客户');
        
        // 获取产品数据
        const productResponse = await fetch('/api/quotations/data?type=products');
        const productData = await productResponse.json();
        const loadedProducts = productData.products || [];
        setProducts(loadedProducts);
        
        // 获取付款条件数据
        const paymentTermsResponse = await fetch('/api/payment-terms');
        const paymentTermsData = await paymentTermsResponse.json();
        const loadedPaymentTerms = paymentTermsData.paymentTerms || [];
        setPaymentTerms(loadedPaymentTerms);
        
        // 获取装运港数据
        const originPortsResponse = await fetch('/api/origin-ports');
        const originPortsData = await originPortsResponse.json();
        const loadedOriginPorts = originPortsData.ports || [];
        setOriginPorts(loadedOriginPorts);
        
        // 获取目的港数据
        const destinationPortsResponse = await fetch('/api/destination-ports');
        const destinationPortsData = await destinationPortsResponse.json();
        const loadedDestinationPorts = destinationPortsData.ports || [];
        setDestinationPorts(loadedDestinationPorts);
        
        // 获取运输方式数据
        const shippingMethodsResponse = await fetch('/api/shipping-methods');
        const shippingMethodsData = await shippingMethodsResponse.json();
        const loadedShippingMethods = shippingMethodsData.shippingMethods || [];
        setShippingMethods(loadedShippingMethods);
        
        // 获取交货条件数据
        const deliveryTermsResponse = await fetch('/api/delivery-terms');
        const deliveryTermsData = await deliveryTermsResponse.json();
        const loadedDeliveryTerms = deliveryTermsData.deliveryTerms || [];
        setDeliveryTerms(loadedDeliveryTerms);
        
        // 获取利润率配置数据
        const profitRatesResponse = await fetch('/api/profit-rates');
        const profitRatesData = await profitRatesResponse.json();
        const loadedProfitRates = profitRatesData.profitRates || [];
        setProfitRates(loadedProfitRates);
        
        console.log('[QuotationCreate] 所有基础数据加载完成');
        
        // 如果是编辑模式，加载报价数据（此时基础数据已加载）
        if (editId) {
          console.log('[QuotationCreate] 编辑模式，加载报价:', editId);
          const quotationResponse = await fetch(`/api/quotations/${editId}`);
          if (quotationResponse.ok) {
            const quotationData = await quotationResponse.json();
            console.log('[QuotationCreate] 报价数据:', quotationData);
            
            // API返回的是 customer 对象，而不是 customerId
            const customerId = quotationData.customer?.id || quotationData.customerId;
            console.log('[QuotationCreate] 客户ID:', customerId);
            
            // 验证客户是否存在并设置选中的客户
            const customerExists = loadedCustomers.some((c: any) => c.id === customerId);
            console.log('[QuotationCreate] 客户存在吗:', customerExists);
            if (customerExists) {
              const customer = loadedCustomers.find((c: any) => c.id === customerId);
              console.log('[QuotationCreate] 找到客户:', customer?.name);
              setSelectedCustomer(customer); // 设置选中的客户
            }
            
            // 填充基本信息
            setQuotationInfo({
              quotationNumber: quotationData.quotationNumber,
              quotationDate: quotationData.quotationDate,
              customerInfo: customerId,
              currency: quotationData.currency,
              tradeTerms: quotationData.tradeTerms,
              paymentTerms: quotationData.paymentTermId || '',
              originPort: quotationData.originPortId || '',
              destinationPort: quotationData.destinationPortId || '',
              shippingMethod: quotationData.shippingMethodId || '',
              deliveryTerm: quotationData.deliveryTermId || '',
              expiryDate: quotationData.expiryDate,
              notes: quotationData.notes || '',
            });
            
            console.log('[QuotationCreate] 设置客户ID:', customerId);
            
            // 填充报价项目
            if (quotationData.items && quotationData.items.length > 0) {
              const items = quotationData.items.map((item: any) => ({
                id: item.id,
                productId: item.productId,
                productName: item.productName,
                sku: item.sku,
                hsCode: item.hsCode || '',
                quantity: item.quantity,
                unit: item.unit || 'PCS',
                unitCost: item.unitPrice / 1.15, // 估算成本（假设15%利润率）
                profitRate: 15,
                unitPrice: item.unitPrice,
                customPrice: item.customPrice, // 加载自定义价格
                totalPrice: item.totalAmount,
              }));
              setQuotationItems(items);
            }
            
            // 填充成本分解数据
            if (quotationData.costBreakdowns && quotationData.costBreakdowns.length > 0) {
              console.log('[QuotationCreate] 加载成本分解:', quotationData.costBreakdowns);
              const costData = {
                // A. 国内段费用
                domesticFreight: 0,
                warehousingFee: 0,
                loadingFee: 0,
                customsClearanceFee: 0,
                inspectionFee: 0,
                thcOrigin: 0,
                documentFee: 0,
                
                // B. 国际段费用
                internationalFreight: 0,
                insurance: 0,
                fuelSurcharge: 0,
                
                // C. 目的地费用
                customsDuty: 0,
                importVAT: 0,
                thcDestination: 0,
                importClearanceFee: 0,
                deliveryFee: 0,
                
                // D. 其他费用
                bankFee: 0,
                commission: 0,
                handlingFee: 0,
                otherCosts: 0,
              };
              
              // 根据 description 字段映射数据（因为 costType 枚举值不够细化）
              quotationData.costBreakdowns.forEach((breakdown: any) => {
                const amount = breakdown.amount || 0;
                const description = breakdown.description;
                
                // 根据描述字段匹配费用项
                switch (description) {
                  case '国内运费':
                    costData.domesticFreight = amount;
                    break;
                  case '仓储费':
                    costData.warehousingFee = amount;
                    break;
                  case '装卸费':
                    costData.loadingFee = amount;
                    break;
                  case '报关费':
                    costData.customsClearanceFee = amount;
                    break;
                  case '商检费':
                    costData.inspectionFee = amount;
                    break;
                  case '起运港港杂费（THC）':
                    costData.thcOrigin = amount;
                    break;
                  case '文件费':
                    costData.documentFee = amount;
                    break;
                  case '国际运费':
                    costData.internationalFreight = amount;
                    break;
                  case '保险费':
                    costData.insurance = amount;
                    break;
                  case '燃油附加费':
                    costData.fuelSurcharge = amount;
                    break;
                  case '关税':
                    costData.customsDuty = amount;
                    break;
                  case '进口增值税':
                    costData.importVAT = amount;
                    break;
                  case '目的港港杂费':
                    costData.thcDestination = amount;
                    break;
                  case '进口清关费':
                    costData.importClearanceFee = amount;
                    break;
                  case '送货费':
                    costData.deliveryFee = amount;
                    break;
                  case '银行费用':
                    costData.bankFee = amount;
                    break;
                  case '代理佣金':
                    costData.commission = amount;
                    break;
                  case '操作费':
                    costData.handlingFee = amount;
                    break;
                  case '其他费用':
                    costData.otherCosts = amount;
                    break;
                  default:
                    console.warn(`[QuotationCreate] 未知费用项: ${description}, 金额: ${amount}`);
                }
              });
              
              setCosts(costData);
              console.log('[QuotationCreate] 设置费用数据:', costData);
            }
          } else {
            console.error('[QuotationCreate] 加载报价失败');
            alert('加载报价数据失败');
          }
        } else {
          // 生成报价单号
          const newQuotationNumber = `QT${new Date().getFullYear()}${(new Date().getMonth() + 1).toString().padStart(2, '0')}${new Date().getDate().toString().padStart(2, '0')}${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
          setQuotationInfo(prev => ({
            ...prev,
            quotationNumber: newQuotationNumber
          }));
        }
        
        setDataLoaded(true); // 标记数据加载完成
        
      } catch (error) {
        console.error('获取数据时出错:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [editId]);

  // 处理基本信息变更
  const handleInfoChange = (field: string, value: string) => {
    setQuotationInfo(prev => ({ ...prev, [field]: value }));
    
    // 如果是贸易术语变更，需要重新计算所有项目的价格
    if (field === 'tradeTerms') {
      recalculateAllItems(value as TradeTerms, costs); // 传入当前costs
    }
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
          // 如果有自定义价格，使用自定义价格计算总价；否则使用销售单价
          const priceToUse = (item.customPrice !== undefined && item.customPrice !== null) 
            ? (typeof item.customPrice === 'number' ? item.customPrice : parseFloat(item.customPrice))
            : unitPrice;
          const totalPrice = Math.round(priceToUse * newQuantity * 100) / 100;
          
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
          
          // 如果有自定义价格，保留自定义价格并使用它计算总价
          // 如果没有自定义价格，使用新的销售单价计算总价
          const priceToUse = (item.customPrice !== undefined && item.customPrice !== null) 
            ? (typeof item.customPrice === 'number' ? item.customPrice : parseFloat(String(item.customPrice)))
            : unitPrice;
          const totalPrice = Math.round(priceToUse * item.quantity * 100) / 100;
          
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

  // 处理单价直接编辑（新增）
  const handleUnitPriceChange = (index: number, value: string) => {
    const parsedValue = parseFloat(value) || 0;
    // ✅ 四舍五入到2位小数
    const newUnitPrice = Math.max(0, Math.round(parsedValue * 100) / 100);
    setQuotationItems(prevItems => 
      prevItems.map((item, i) => {
        if (i === index) {
          const calculatedTotalPrice = newUnitPrice * item.quantity;
          // ✅ 总价也四舍五入到2位小数
          const totalPrice = Math.round(calculatedTotalPrice * 100) / 100;
          
          return {
            ...item,
            unitPrice: newUnitPrice,
            totalPrice,
            // 不再实时锁定价格
          };
        }
        return item;
      })
    );
  };

  // 处理自定义价格直接编辑（新增）
  const handleCustomPriceChange = (index: number, value: string) => {
    // 允许空值
    if (value === '') {
      setQuotationItems(prevItems => 
        prevItems.map((item, i) => {
          if (i === index) {
            // 清空自定义价格时，使用销售单价重新计算总价
            const totalPrice = Math.round(item.unitPrice * item.quantity * 100) / 100;
            return {
              ...item,
              customPrice: undefined,
              totalPrice,
            };
          }
          return item;
        })
      );
      return;
    }
    
    // 验证输入是否为有效数字（允许输入中间状态，如 "1."）
    const regex = /^\d*\.?\d*$/;
    if (!regex.test(value)) {
      return; // 无效输入，不处理
    }
    
    // 存储解析后的数字值，并尝试实时计算总价
    setQuotationItems(prevItems => 
      prevItems.map((item, i) => {
        if (i === index) {
          // 尝试解析当前输入值，用于实时计算总价
          const parsedValue = parseFloat(value);
          let totalPrice = item.totalPrice; // 默认保持原有总价
          
          // 如果能解析为有效数字，实时更新总价
          if (!isNaN(parsedValue) && value !== '' && !value.endsWith('.')) {
            totalPrice = Math.round(parsedValue * item.quantity * 100) / 100;
          }
          
          return {
            ...item,
            customPrice: !isNaN(parsedValue) ? parsedValue : undefined, // 存储解析后的数字值而不是字符串
            totalPrice,
          };
        }
        return item;
      })
    );
  };

  // 处理自定义价格失去焦点时的格式化
  const handleCustomPriceBlur = (index: number) => {
    setQuotationItems(prevItems => 
      prevItems.map((item, i) => {
        if (i === index && item.customPrice !== undefined && item.customPrice !== null) {
          const value = typeof item.customPrice === 'string' ? item.customPrice : item.customPrice.toString();
          const parsedValue = parseFloat(value);
          
          if (isNaN(parsedValue) || value === '') {
            // 无效值，清空自定义价格并使用销售单价重新计算总价
            const totalPrice = Math.round(item.unitPrice * item.quantity * 100) / 100;
            return {
              ...item,
              customPrice: undefined,
              totalPrice,
            };
          }
          
          // 格式化为2位小数的数字
          const formattedValue = Math.max(0, Math.round(parsedValue * 100) / 100);
          // 使用自定义价格重新计算总价
          const totalPrice = Math.round(formattedValue * item.quantity * 100) / 100;
          
          return {
            ...item,
            customPrice: formattedValue,
            totalPrice,
          };
        }
        return item;
      })
    );
  };

  // 切换价格锁定状态（新增）
  const togglePriceLock = (index: number) => {
    setQuotationItems(prevItems => 
      prevItems.map((item, i) => {
        if (i === index) {
          return {
            ...item,
            isPriceLocked: !item.isPriceLocked,
          };
        }
        return item;
      })
    );
  };

  // 解除所有价格锁定并重新计算（新增）
  const unlockAndRecalculateAll = () => {
    // 先解除所有锁定
    setQuotationItems(prevItems => 
      prevItems.map(item => ({
        ...item,
        isPriceLocked: false,
      }))
    );
    
    // 然后强制重新计算（skipLocked=false）
    setTimeout(() => {
      recalculateAllItems(quotationInfo.tradeTerms, costs, false);
    }, 100);
  };

  // 统一调整所有产品的利润率
  const handleUniformProfitRateChange = (value: string) => {
    const newProfitRate = parseFloat(value) || 0;
    setQuotationItems(prevItems => 
      prevItems.map(item => {
        const calculatedUnitPrice = item.unitCost * (1 + newProfitRate / 100);
        // ✅ 四舍五入到2位小数
        const unitPrice = Math.round(calculatedUnitPrice * 100) / 100;
        
        // 如果有自定义价格，保留自定义价格并使用它计算总价
        // 如果没有自定义价格，使用新的销售单价计算总价
        const priceToUse = (item.customPrice !== undefined && item.customPrice !== null) 
          ? (typeof item.customPrice === 'number' ? item.customPrice : parseFloat(String(item.customPrice)))
          : unitPrice;
        const totalPrice = Math.round(priceToUse * item.quantity * 100) / 100;
        
        return {
          ...item,
          profitRate: newProfitRate,
          unitPrice,
          totalPrice
        };
      })
    );
  };

  // 处理费用变更（使用防抖优化）
  const handleExpenseChange = (field: string, value: string) => {
    const numericValue = parseFloat(value) || 0;
    setCosts(prev => ({ ...prev, [field]: numericValue }));
    
    // 根据贸易术语和修改的费用项，决定是否需要重新计算产品单价
    const needRecalculate = (() => {
      // 国内段费用：FOB, CIF, DDP 适用
      const domesticCostFields = ['domesticFreight', 'warehousingFee', 'loadingFee', 'customsClearanceFee', 'inspectionFee', 'thcOrigin', 'documentFee'];
      if (domesticCostFields.includes(field) && ['FOB', 'CIF', 'DDP'].includes(quotationInfo.tradeTerms)) {
        return true;
      }
      
      // 国际段费用：CIF, DDP 适用
      const internationalCostFields = ['internationalFreight', 'insurance', 'fuelSurcharge'];
      if (internationalCostFields.includes(field) && ['CIF', 'DDP'].includes(quotationInfo.tradeTerms)) {
        return true;
      }
      
      // 目的地费用：DDP 适用
      const destinationCostFields = ['customsDuty', 'importVAT', 'thcDestination', 'importClearanceFee', 'deliveryFee'];
      if (destinationCostFields.includes(field) && quotationInfo.tradeTerms === 'DDP') {
        return true;
      }
      
      return false;
    })();
    
    if (needRecalculate) {
      // 使用防抖计算，减少无效计算（传入更新后的costs）
      const updatedCosts = { ...costs, [field]: numericValue };
      debouncedRecalculate(quotationInfo.tradeTerms, updatedCosts);
    }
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

  // 计算总计
  const calculateTotals = () => {
    // 产品销售总价（不含费用）
    const subtotal = quotationItems.reduce((sum, item) => sum + item.totalPrice, 0);
    
    // 计算各类费用
    const domesticCosts = costs.domesticFreight + costs.warehousingFee + costs.loadingFee + 
                          costs.customsClearanceFee + costs.inspectionFee + costs.thcOrigin + costs.documentFee;
    
    const internationalCosts = costs.internationalFreight + costs.insurance + costs.fuelSurcharge;
    
    const destinationCosts = costs.customsDuty + costs.importVAT + costs.thcDestination + 
                             costs.importClearanceFee + costs.deliveryFee;
    
    const otherCosts = costs.bankFee + costs.commission + costs.handlingFee + costs.otherCosts;
    
    // 费用总计
    const totalCosts = domesticCosts + internationalCosts + destinationCosts + otherCosts;
    
    // 根据贸易术语计算报价总金额
    let total = subtotal; // 默认仅产品价格
    
    switch (quotationInfo.tradeTerms) {
      case 'EXW':
        // EXW: 仅产品价格 + 其他费用（银行费、佣金等）
        total = subtotal + otherCosts;
        break;
        
      case 'FOB':
        // FOB: 产品价格 + 国内段费用 + 其他费用
        total = subtotal + domesticCosts + otherCosts;
        break;
        
      case 'CIF':
        // CIF: 产品价格 + 国内段费用 + 国际运费 + 保险费 + 其他费用
        total = subtotal + domesticCosts + internationalCosts + otherCosts;
        break;
        
      case 'DDP':
        // DDP: 产品价格 + 所有费用（包括关税）
        total = subtotal + domesticCosts + internationalCosts + destinationCosts + otherCosts;
        break;
        
      default:
        // 其他贸易术语（CFR, CPT, CIP, DAP, DPU）按FOB处理
        total = subtotal + domesticCosts + otherCosts;
    }
    
    return { 
      subtotal,           // 产品销售总价
      domesticCosts,      // 国内段费用
      internationalCosts, // 国际段费用
      destinationCosts,   // 目的地费用
      otherCosts,         // 其他费用
      totalCosts,         // 费用总计
      total               // 报价总金额（产品+费用）
    };
  };

  const { subtotal, domesticCosts, internationalCosts, destinationCosts, otherCosts, totalCosts, total } = calculateTotals();
  const { totalWeight, totalVolume } = calculateTotalWeightAndVolume();

  // ✅ 新增：计算利润详情
  const calculateProfitDetails = () => {
    // 1. 计算产品成本总价
    const productCostTotal = quotationItems.reduce((sum, item) => {
      return sum + (item.unitCost * item.quantity);
    }, 0);
    
    // 2. 计算国内段费用（FOB费用）
    const domesticCosts = costs.domesticFreight + costs.warehousingFee + costs.loadingFee + 
                          costs.customsClearanceFee + costs.inspectionFee + costs.thcOrigin + costs.documentFee;
    
    // 3. 总成本 = 产品成本总价 + 国内段费用
    const totalCost = productCostTotal + domesticCosts;
    
    // 4. 计算总销售额（产品销售总价）
    // 使用自定义价格（如果存在）进行总收入计算
    const totalRevenue = quotationItems.reduce((sum, item) => {
      const effectiveUnitPrice = (item.customPrice !== undefined && item.customPrice !== null) ? item.customPrice : item.unitPrice;
      return sum + (effectiveUnitPrice * item.quantity);
    }, 0);
    
    // 5. 计算总利润
    const totalProfit = totalRevenue - totalCost;
    
    // 6. 计算整体利润率
    const overallProfitRate = totalCost > 0 ? (totalProfit / totalCost) * 100 : 0;
    
    // 7. 计算每个产品的利润明细
    // 按照每个产品的成本总价占比来分摊费用
    const totalProductCost = quotationItems.reduce((sum, item) => sum + (item.unitCost * item.quantity), 0);
    
    const itemProfits = quotationItems.map(item => {
      // 使用自定义价格（如果存在）进行利润计算
      const effectiveUnitPrice = (item.customPrice !== undefined && item.customPrice !== null) ? item.customPrice : item.unitPrice;
      
      // 按成本占比分摊费用
      // 产品总成本 = (产品成本价) × 数量 + (总费用 × 该产品成本占比)
      const itemProductCost = item.unitCost * item.quantity;
      const costAllocationRatio = totalProductCost > 0 ? itemProductCost / totalProductCost : 0;
      const itemAllocatedCost = domesticCosts * costAllocationRatio;
      const itemTotalCost = itemProductCost + itemAllocatedCost;
      const itemTotalRevenue = effectiveUnitPrice * item.quantity;
      const itemTotalProfit = itemTotalRevenue - itemTotalCost;
      const itemProfitRate = itemTotalCost > 0 ? (itemTotalProfit / itemTotalCost) * 100 : 0;
      
      // 计算基于默认利润率的预期价格（包含分摊费用和利润）
      const expectedProfitRate = profitRates.find(rate => rate.tradeTerms === quotationInfo.tradeTerms)?.rate || 15;
      const itemCostPerUnit = itemTotalCost / item.quantity;
      const expectedUnitPrice = itemCostPerUnit * (1 + expectedProfitRate / 100);
      
      return {
        productName: item.productName,
        quantity: item.quantity,
        unitCost: item.unitCost,
        allocatedCost: itemAllocatedCost / item.quantity, // 每个产品分摊的费用
        totalCost: itemTotalCost,
        unitPrice: item.unitPrice, // 保持显示原始销售单价
        effectiveUnitPrice: effectiveUnitPrice, // 添加有效单价用于利润计算
        expectedUnitPrice: expectedUnitPrice, // 基于默认利润率的预期单价
        unitProfit: itemTotalProfit / item.quantity,
        profitRate: itemProfitRate,
        totalProfit: itemTotalProfit,
        isLocked: item.isPriceLocked || false,
        isCustom: (item.customPrice !== undefined && item.customPrice !== null), // 标记是否为自定义价格
      };
    });
    
    // 8. 获取期望利润率
    const profitRateConfig = profitRates.find(rate => rate.tradeTerms === quotationInfo.tradeTerms);
    const expectedProfitRate = profitRateConfig ? profitRateConfig.rate : 15;
    
    return {
      productCostTotal,
      totalCosts: domesticCosts, // 只计算国内段费用
      totalCost,
      totalRevenue,
      totalProfit,
      overallProfitRate,
      expectedProfitRate,
      itemProfits,
      // 风险标识
      isLoss: totalProfit < 0,
      isBelowExpected: overallProfitRate < expectedProfitRate,
      hasLockedLossItems: itemProfits.some(item => item.isLocked && item.totalProfit < 0),
    };
  };

  // ✅ 强制保存（忽略利润验证）
  const handleForceSave = async () => {
    setShowProfitDialog(false);
    // 重新执行保存逻辑（跳过利润验证）
    await executeSave();
  };

  // ✅ 提取保存逻辑为独立函数
  const executeSave = async () => {
    try {
      // 将费用状态转换为成本分解数组
      const costBreakdowns = [];
      
      // A. 国内段费用
      if (costs.domesticFreight > 0) {
        costBreakdowns.push({
          costType: 'DOMESTIC_FREIGHT',
          description: '国内运费',
          amount: costs.domesticFreight,
          currency: quotationInfo.currency,
        });
      }
      if (costs.warehousingFee > 0) {
        costBreakdowns.push({
          costType: 'OTHER',
          description: '仓储费',
          amount: costs.warehousingFee,
          currency: quotationInfo.currency,
        });
      }
      if (costs.loadingFee > 0) {
        costBreakdowns.push({
          costType: 'HANDLING_FEE',
          description: '装卸费',
          amount: costs.loadingFee,
          currency: quotationInfo.currency,
        });
      }
      if (costs.customsClearanceFee > 0) {
        costBreakdowns.push({
          costType: 'EXPORT_DUTY',
          description: '报关费',
          amount: costs.customsClearanceFee,
          currency: quotationInfo.currency,
        });
      }
      if (costs.inspectionFee > 0) {
        costBreakdowns.push({
          costType: 'OTHER',
          description: '商检费',
          amount: costs.inspectionFee,
          currency: quotationInfo.currency,
        });
      }
      if (costs.thcOrigin > 0) {
        costBreakdowns.push({
          costType: 'HANDLING_FEE',
          description: '起运港港杂费（THC）',
          amount: costs.thcOrigin,
          currency: quotationInfo.currency,
        });
      }
      if (costs.documentFee > 0) {
        costBreakdowns.push({
          costType: 'OTHER',
          description: '文件费',
          amount: costs.documentFee,
          currency: quotationInfo.currency,
        });
      }
      
      // B. 国际段费用
      if (costs.internationalFreight > 0) {
        costBreakdowns.push({
          costType: 'INTERNATIONAL_FREIGHT',
          description: '国际运费',
          amount: costs.internationalFreight,
          currency: quotationInfo.currency,
        });
      }
      if (costs.insurance > 0) {
        costBreakdowns.push({
          costType: 'INSURANCE',
          description: '保险费',
          amount: costs.insurance,
          currency: quotationInfo.currency,
        });
      }
      if (costs.fuelSurcharge > 0) {
        costBreakdowns.push({
          costType: 'OTHER',
          description: '燃油附加费',
          amount: costs.fuelSurcharge,
          currency: quotationInfo.currency,
        });
      }
      
      // C. 目的地费用
      if (costs.customsDuty > 0) {
        costBreakdowns.push({
          costType: 'IMPORT_DUTY',
          description: '关税',
          amount: costs.customsDuty,
          currency: quotationInfo.currency,
        });
      }
      if (costs.importVAT > 0) {
        costBreakdowns.push({
          costType: 'IMPORT_DUTY',
          description: '进口增值税',
          amount: costs.importVAT,
          currency: quotationInfo.currency,
        });
      }
      if (costs.thcDestination > 0) {
        costBreakdowns.push({
          costType: 'HANDLING_FEE',
          description: '目的港港杂费',
          amount: costs.thcDestination,
          currency: quotationInfo.currency,
        });
      }
      if (costs.importClearanceFee > 0) {
        costBreakdowns.push({
          costType: 'IMPORT_DUTY',
          description: '进口清关费',
          amount: costs.importClearanceFee,
          currency: quotationInfo.currency,
        });
      }
      if (costs.deliveryFee > 0) {
        costBreakdowns.push({
          costType: 'OTHER',
          description: '送货费',
          amount: costs.deliveryFee,
          currency: quotationInfo.currency,
        });
      }
      
      // D. 其他费用
      if (costs.bankFee > 0) {
        costBreakdowns.push({
          costType: 'OTHER',
          description: '银行费用',
          amount: costs.bankFee,
          currency: quotationInfo.currency,
        });
      }
      if (costs.commission > 0) {
        costBreakdowns.push({
          costType: 'OTHER',
          description: '代理佣金',
          amount: costs.commission,
          currency: quotationInfo.currency,
        });
      }
      if (costs.handlingFee > 0) {
        costBreakdowns.push({
          costType: 'HANDLING_FEE',
          description: '操作费',
          amount: costs.handlingFee,
          currency: quotationInfo.currency,
        });
      }
      if (costs.otherCosts > 0) {
        costBreakdowns.push({
          costType: 'OTHER',
          description: '其他费用',
          amount: costs.otherCosts,
          currency: quotationInfo.currency,
        });
      }
      
      console.log('[QuotationCreate] 成本分解数据:', costBreakdowns);
      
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
          customPrice: item.customPrice,
          totalAmount: item.totalPrice,
        })),
        costBreakdowns, // 添加费用数据
      };

      // 判断是编辑还是创建
      const isEditMode = !!editId;
      const url = isEditMode ? `/api/quotations/${editId}` : '/api/quotations';
      const method = isEditMode ? 'PUT' : 'POST';
      
      console.log('[QuotationCreate] 提交报价:', { isEditMode, method, url, payload: quotationPayload });

      // 发送请求到API
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(quotationPayload),
      });

      if (response.ok) {
        const result = await response.json();
        const message = isEditMode ? '报价更新成功！' : '报价创建成功！';
        alert(message);
        router.push('/quotations');
      } else {
        const errorData = await response.json();
        const action = isEditMode ? '更新' : '创建';
        alert(`${action}失败: ${errorData.error}`);
      }
    } catch (error) {
      console.error('提交时出错:', error);
      const action = editId ? '更新' : '创建';
      alert(`${action}失败，请查看控制台了解详情`);
    }
  };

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
      
      // ✅ 利润验证：计算利润详情
      const profitInfo = calculateProfitDetails();
      
      // 如果亏损或利润低于预期，显示确认对话框
      if (profitInfo.isLoss || profitInfo.isBelowExpected || profitInfo.hasLockedLossItems) {
        setProfitDetails(profitInfo);
        setShowProfitDialog(true);
        return; // 阻止直接保存，等待用户确认
      }
      
      // 执行保存逻辑
      await executeSave();
    } catch (error) {
      console.error('提交时出错:', error);
      const action = editId ? '更新' : '创建';
      alert(`${action}失败，请查看控制台了解详情`);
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
              <h1 className="text-3xl font-bold tracking-tight">
                {editId ? '编辑报价' : '外贸报价单'}
              </h1>
              <p className="text-muted-foreground">
                {editId ? '修改报价单信息' : '复刻Excel模板功能'}
              </p>
            </div>
          </div>
          <div className="flex space-x-2">
            <Button variant="outline" onClick={() => router.push('/quotations')}>
              取消
            </Button>
            <Button onClick={handleSubmit}>
              {editId ? '保存修改' : '生成报价'}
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
              {/* 第一列：常用编辑字段 */}
              <div>
                <Label htmlFor="customerInfo">客户信息</Label>
                <CustomerSelector
                  customers={customers}
                  selectedCustomer={selectedCustomer}
                  onCustomerSelect={(customer) => {
                    console.log('[CustomerSelector] 选择客户:', customer);
                    setSelectedCustomer(customer);
                    handleInfoChange('customerInfo', customer.id);
                  }}
                />
              </div>
              
              {/* 第二列：报价单号（只读） */}
              <div>
                <Label htmlFor="quotationNumber">报价单号</Label>
                <Input
                  id="quotationNumber"
                  value={quotationInfo.quotationNumber}
                  onChange={(e) => handleInfoChange('quotationNumber', e.target.value)}
                  placeholder="自动生成"
                  readOnly
                  className="bg-gray-50 cursor-not-allowed"
                />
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
              
              {/* 第二列：报价日期（只读） */}
              <div>
                <Label htmlFor="quotationDate">报价日期</Label>
                <Input
                  id="quotationDate"
                  type="date"
                  value={quotationInfo.quotationDate}
                  onChange={(e) => handleInfoChange('quotationDate', e.target.value)}
                  readOnly
                  className="bg-gray-50 cursor-not-allowed"
                />
              </div>
              
              <div>
                <Label htmlFor="paymentTerms">付款方式</Label>
                <Select 
                  value={quotationInfo.paymentTerms} 
                  onValueChange={(value) => handleInfoChange('paymentTerms', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="选择付款方式">
                      {quotationInfo.paymentTerms && paymentTerms.length > 0 ? (
                        (() => {
                          const term = paymentTerms.find(t => t.id === quotationInfo.paymentTerms);
                          return term ? (term.abbreviation ? `${term.abbreviation} - ${term.name}` : term.name) : '选择付款方式';
                        })()
                      ) : '选择付款方式'}
                    </SelectValue>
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
              
              {/* 第二列：币种（显示汇率） */}
              <div>
                <Label htmlFor="currency">
                  币种
                  {(() => {
                    const currentRate = getCurrentExchangeRate();
                    if (quotationInfo.currency !== 'CNY' && currentRate !== 1) {
                      return (
                        <span className="ml-2 text-xs text-blue-600 font-normal">
                          (汇率: 1 {quotationInfo.currency} = {currentRate.toFixed(4)} CNY)
                        </span>
                      );
                    }
                    return null;
                  })()}
                </Label>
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

              {/* 添加贸易信息字段 */}
              <div>
                <Label htmlFor="originPort">装运港</Label>
                <Select 
                  value={quotationInfo.originPort} 
                  onValueChange={(value) => handleInfoChange('originPort', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="选择装运港">
                      {quotationInfo.originPort && originPorts.length > 0 ? (
                        (() => {
                          const port = originPorts.find(p => p.id === quotationInfo.originPort);
                          return port ? `${port.name}${port.code ? ` (${port.code})` : ''}` : '选择装运港';
                        })()
                      ) : '选择装运港'}
                    </SelectValue>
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
                <Label htmlFor="shippingMethod">运输方式</Label>
                <Select 
                  value={quotationInfo.shippingMethod} 
                  onValueChange={(value) => handleInfoChange('shippingMethod', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="选择运输方式">
                      {quotationInfo.shippingMethod && shippingMethods.length > 0 ? (
                        shippingMethods.find(m => m.id === quotationInfo.shippingMethod)?.name || '选择运输方式'
                      ) : '选择运输方式'}
                    </SelectValue>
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
                <Label htmlFor="destinationPort">目的港</Label>
                <Select 
                  value={quotationInfo.destinationPort} 
                  onValueChange={(value) => handleInfoChange('destinationPort', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="选择目的港">
                      {quotationInfo.destinationPort && destinationPorts.length > 0 ? (
                        (() => {
                          const port = destinationPorts.find(p => p.id === quotationInfo.destinationPort);
                          return port ? `${port.name}${port.country ? ` (${port.country})` : ''}${port.code ? ` (${port.code})` : ''}` : '选择目的港';
                        })()
                      ) : '选择目的港'}
                    </SelectValue>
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
                
                {/* 全部重新计算按钮 */}
                {quotationItems.some(item => item.isPriceLocked) && (
                  <Button 
                    variant="outline" 
                    onClick={unlockAndRecalculateAll}
                    className="border-orange-500 text-orange-600 hover:bg-orange-50"
                  >
                    <Calculator className="mr-2 h-4 w-4" />
                    解除锁定并重新计算所有价格
                  </Button>
                )}
                
                {quotationItems.length > 0 && (
                  <div className="text-sm text-muted-foreground">
                    {(() => {
                      const currentRate = profitRates.find(rate => rate.tradeTerms === quotationInfo.tradeTerms);
                      const lockedCount = quotationItems.filter(item => item.isPriceLocked).length;
                      return (
                        <span>
                          当前贸易术语({quotationInfo.tradeTerms})默认利润率: {currentRate?.rate || 15}%
                          {lockedCount > 0 && (
                            <span className="ml-2 text-orange-600 font-semibold">
                              （已锁定{lockedCount}个产品价格）
                            </span>
                          )}
                        </span>
                      );
                    })()}
                  </div>
                )}
                              
                {/* ✅ 新增：锁定产品亏损警告 */}
                {(() => {
                  const currentRate = profitRates.find(rate => rate.tradeTerms === quotationInfo.tradeTerms);
                  const profitRate = currentRate ? currentRate.rate : 15;
                  const totalQuantity = quotationItems.reduce((sum, i) => sum + i.quantity, 0);
                                
                  // 计算费用总额
                  let totalCostPerUnit = 0;
                  if (totalQuantity > 0) {
                    if (['FOB', 'CIF', 'DDP'].includes(quotationInfo.tradeTerms)) {
                      const domesticCosts = costs.domesticFreight + costs.warehousingFee + costs.loadingFee + 
                                            costs.customsClearanceFee + costs.inspectionFee + costs.thcOrigin + costs.documentFee;
                      totalCostPerUnit += domesticCosts / totalQuantity;
                    }
                    if (['CIF', 'DDP'].includes(quotationInfo.tradeTerms)) {
                      const internationalCosts = costs.internationalFreight + costs.insurance + costs.fuelSurcharge;
                      totalCostPerUnit += internationalCosts / totalQuantity;
                    }
                    if (quotationInfo.tradeTerms === 'DDP') {
                      const destinationCosts = costs.customsDuty + costs.importVAT + costs.thcDestination + 
                                               costs.importClearanceFee + costs.deliveryFee;
                      totalCostPerUnit += destinationCosts / totalQuantity;
                    }
                  }
                                
                  // 检查锁定产品是否亏损
                  const atRiskItems = quotationItems.filter(item => {
                    if (!item.isPriceLocked) return false;
                    const actualCostBase = item.unitCost + totalCostPerUnit;
                    const minPrice = actualCostBase * (1 + profitRate / 100);
                    return item.unitPrice < minPrice;
                  });
                                
                  if (atRiskItems.length > 0) {
                    return (
                      <div className="mt-4 p-4 bg-red-50 border-l-4 border-red-500 rounded">
                        <div className="flex items-start">
                          <svg className="w-5 h-5 text-red-600 mt-0.5 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                          </svg>
                          <div className="flex-1">
                            <h4 className="font-semibold text-red-800 mb-1">⚠️ 锁定产品利润警告</h4>
                            <p className="text-sm text-red-700">
                              检测到 <strong>{atRiskItems.length} 个锁定产品</strong>的定价低于当前成本（含费用分摊），可能存在亏损风险：
                            </p>
                            <ul className="text-sm text-red-700 mt-2 ml-4 list-disc space-y-1">
                              {atRiskItems.map((item, index) => {
                                const actualCostBase = item.unitCost + totalCostPerUnit;
                                const minPrice = actualCostBase * (1 + profitRate / 100);
                                const deficit = minPrice - item.unitPrice;
                                const actualProfitRate = ((item.unitPrice - actualCostBase) / actualCostBase * 100);
                                              
                                return (
                                  <li key={index}>
                                    <strong>{item.productName}</strong>: 
                                    锁定价 {item.unitPrice.toFixed(2)} CNY, 
                                    建议最低价 {minPrice.toFixed(2)} CNY
                                    <span className="text-red-800 font-semibold">
                                      （差额 {deficit.toFixed(2)} CNY, 实际利润率 {actualProfitRate.toFixed(1)}%）
                                    </span>
                                  </li>
                                );
                              })}
                            </ul>
                            <p className="text-sm text-red-700 mt-3">
                              <strong>🔧 解决方案：</strong>
                            </p>
                            <ol className="text-sm text-red-700 mt-1 ml-4 list-decimal space-y-1">
                              <li>点击产品行的🔒图标解除锁定，让系统重新计算合理价格</li>
                              <li>手动调高锁定产品的价格至建议值以上</li>
                              <li>降低相关费用项目以减少成本压力</li>
                            </ol>
                          </div>
                        </div>
                      </div>
                    );
                  }
                  return null;
                })()}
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
                        <TableHead className="w-[140px]">销售单价</TableHead>
                        <TableHead className="w-[140px]">自定义价格</TableHead>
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
                            <div className="w-full py-2">
                              {item.unitPrice.toFixed(2)}
                              {item.isPriceLocked && (
                                <span className="text-orange-600 text-xs font-semibold ml-2" title="价格已锁定">🔒</span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              <Input
                                type="text"
                                value={item.customPrice !== undefined && item.customPrice !== null ? String(item.customPrice) : ''}
                                onChange={(e) => handleCustomPriceChange(index, e.target.value)}
                                onBlur={() => handleCustomPriceBlur(index)}
                                placeholder="输入自定义价格"
                                className="w-28 border-blue-500"
                              />
                              {/* 调试信息 - 仅在开发环境中显示 */}
                              {process.env.NODE_ENV === 'development' && item.customPrice !== undefined && item.customPrice !== null && (
                                <div className="text-xs text-gray-500">
                                  [{typeof item.customPrice}]{String(item.customPrice)}
                                </div>
                              )}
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
              <CardTitle>费用管理</CardTitle>
              <CardDescription>
                根据选择的贸易术语（{quotationInfo.tradeTerms}）手动录入适用的费用项目
              </CardDescription>
              
              {/* 编辑模式提示：费用数据来源说明 */}
              {editId && (
                <div className="mt-4 p-4 bg-amber-50 border-l-4 border-amber-400 rounded">
                  <div className="flex items-start">
                    <svg className="w-5 h-5 text-amber-600 mt-0.5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                    <div className="flex-1">
                      <h4 className="font-semibold text-amber-800 mb-1">📋 数据来源说明</h4>
                      <p className="text-sm text-amber-700">
                        当前显示的费用数据是<strong>创建报价时保存在数据库中的历史数据</strong>。
                      </p>
                      <p className="text-sm text-amber-700 mt-2">
                        <strong>⚠️ 重要：</strong>系统已根据当前贸易术语 <span className="font-bold">{quotationInfo.tradeTerms}</span> 自动过滤了不适用的费用项：
                      </p>
                      <ul className="text-sm text-amber-700 mt-2 ml-4 list-disc space-y-1">
                        {quotationInfo.tradeTerms === 'EXW' && (
                          <>
                            <li><strong>EXW</strong> 不包含：国内运输、国际运输、关税等（仅显示其他费用）</li>
                          </>
                        )}
                        {quotationInfo.tradeTerms === 'FOB' && (
                          <>
                            <li><strong>FOB</strong> 不包含：<span className="text-red-600 font-semibold">国际运费、保险费、关税</span>（仅显示国内段+其他费用）</li>
                            <li>如果原始数据中有国际运费，已被系统自动忽略</li>
                          </>
                        )}
                        {quotationInfo.tradeTerms === 'CIF' && (
                          <>
                            <li><strong>CIF</strong> 不包含：<span className="text-red-600 font-semibold">关税、目的地清关费</span>（仅显示国内+国际+其他费用）</li>
                          </>
                        )}
                        {quotationInfo.tradeTerms === 'DDP' && (
                          <>
                            <li><strong>DDP</strong> 包含所有费用（国内+国际+目的地+关税+其他）</li>
                          </>
                        )}
                      </ul>
                      <p className="text-sm text-amber-700 mt-2">
                        <strong>您可以直接修改显示的费用</strong>，修改后的数据将在保存时更新到数据库。
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </CardHeader>
            <CardContent className="space-y-6">
              {/* 信息提示 */}
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-md">
                <h4 className="font-semibold text-blue-900 mb-2">当前贸易术语：{quotationInfo.tradeTerms}</h4>
                <p className="text-sm text-blue-800">
                  {quotationInfo.tradeTerms === 'EXW' && '工厂交货 - 买方承担所有费用，卖方只需在工厂交货'}
                  {quotationInfo.tradeTerms === 'FOB' && '装运港船上交货 - 卖方承担国内费用至起运港'}
                  {quotationInfo.tradeTerms === 'CIF' && '成本加保险费、运费 - 卖方承担国际运费和保险费'}
                  {quotationInfo.tradeTerms === 'DDP' && '完税后交货 - 卖方承担所有费用包括关税'}
                </p>
                
                {/* FOB/CIF/DDP 的费用分摆说明 */}
                {(['FOB', 'CIF', 'DDP'].includes(quotationInfo.tradeTerms)) && (
                  <div className="mt-3 p-3 bg-white/70 border-l-4 border-blue-400 rounded">
                    <p className="text-sm font-semibold text-blue-900 mb-1">📊 费用分摆逻辑：</p>
                    <p className="text-sm text-blue-800">
                      {quotationInfo.tradeTerms === 'FOB' && (
                        <>
                          在<strong>FOB条款</strong>下，<span className="font-semibold text-red-600">国内段费用将自动分摆到每个产品的销售单价中</span>。<br/>
                          计算公式：<code className="bg-blue-100 px-2 py-1 rounded text-xs">FOB单价 = (产品成本 + 分摆国内费用) × (1 + 利润率15%)</code>
                        </>
                      )}
                      {quotationInfo.tradeTerms === 'CIF' && (
                        <>
                          在<strong>CIF条款</strong>下，<span className="font-semibold text-red-600">国内段费用 + 国际运费 + 保险费将自动分摆到每个产品的销售单价中</span>。<br/>
                          计算公式：<code className="bg-blue-100 px-2 py-1 rounded text-xs">CIF单价 = (产品成本 + 分摆国内费用 + 分摆国际费用) × (1 + 利润率12%)</code>
                        </>
                      )}
                      {quotationInfo.tradeTerms === 'DDP' && (
                        <>
                          在<strong>DDP条款</strong>下，<span className="font-semibold text-red-600">所有费用（国内+国际+目的地）将自动分摆到每个产品的销售单价中</span>。<br/>
                          计算公式：<code className="bg-blue-100 px-2 py-1 rounded text-xs">DDP单价 = (产品成本 + 所有分摆费用) × (1 + 利润率10%)</code>
                        </>
                      )}
                    </p>
                    <p className="text-xs text-blue-700 mt-2">
                      💡 提示：当您修改下方的
                      {quotationInfo.tradeTerms === 'FOB' && '国内段费用'}
                      {quotationInfo.tradeTerms === 'CIF' && '国内段或国际段费用'}
                      {quotationInfo.tradeTerms === 'DDP' && '任意费用项'}
                      时，系统会<strong>在500ms后自动重新计算</strong>所有产品的销售单价（防抖优化，提升性能）。
                    </p>
                  </div>
                )}
              </div>

              {/* A. 国内段费用 */}
              {['FOB', 'CIF', 'DDP'].includes(quotationInfo.tradeTerms) && (
                <div className="space-y-4">
                  <h4 className="font-semibold text-lg border-b pb-2">A. 国内段费用</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="domesticFreight">国内运费 (CNY)</Label>
                      <Input id="domesticFreight" type="number" value={costs.domesticFreight} onChange={(e) => handleExpenseChange('domesticFreight', e.target.value)} min="0" step="1" />
                    </div>
                    <div>
                      <Label htmlFor="warehousingFee">仓储费 (CNY)</Label>
                      <Input id="warehousingFee" type="number" value={costs.warehousingFee} onChange={(e) => handleExpenseChange('warehousingFee', e.target.value)} min="0" step="1" />
                    </div>
                    <div>
                      <Label htmlFor="loadingFee">装卸费 (CNY)</Label>
                      <Input id="loadingFee" type="number" value={costs.loadingFee} onChange={(e) => handleExpenseChange('loadingFee', e.target.value)} min="0" step="1" />
                    </div>
                    <div>
                      <Label htmlFor="customsClearanceFee">报关费 (CNY)</Label>
                      <Input id="customsClearanceFee" type="number" value={costs.customsClearanceFee} onChange={(e) => handleExpenseChange('customsClearanceFee', e.target.value)} min="0" step="1" />
                    </div>
                    <div>
                      <Label htmlFor="inspectionFee">商检费 (CNY)</Label>
                      <Input id="inspectionFee" type="number" value={costs.inspectionFee} onChange={(e) => handleExpenseChange('inspectionFee', e.target.value)} min="0" step="1" />
                    </div>
                    <div>
                      <Label htmlFor="thcOrigin">起运港港杂费 (CNY)</Label>
                      <Input id="thcOrigin" type="number" value={costs.thcOrigin} onChange={(e) => handleExpenseChange('thcOrigin', e.target.value)} min="0" step="1" />
                    </div>
                    <div>
                      <Label htmlFor="documentFee">文件费 (CNY)</Label>
                      <Input id="documentFee" type="number" value={costs.documentFee} onChange={(e) => handleExpenseChange('documentFee', e.target.value)} min="0" step="1" />
                    </div>
                  </div>
                </div>
              )}

              {/* B. 国际段费用 */}
              {['CIF', 'DDP'].includes(quotationInfo.tradeTerms) && (
                <div className="space-y-4">
                  <h4 className="font-semibold text-lg border-b pb-2">B. 国际段费用</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="internationalFreight">国际运费 (CNY)</Label>
                      <Input id="internationalFreight" type="number" value={costs.internationalFreight} onChange={(e) => handleExpenseChange('internationalFreight', e.target.value)} min="0" step="1" />
                    </div>
                    <div>
                      <Label htmlFor="insurance">保险费 (CNY)</Label>
                      <Input id="insurance" type="number" value={costs.insurance} onChange={(e) => handleExpenseChange('insurance', e.target.value)} min="0" step="1" />
                    </div>
                    <div>
                      <Label htmlFor="fuelSurcharge">燃油附加费 (CNY)</Label>
                      <Input id="fuelSurcharge" type="number" value={costs.fuelSurcharge} onChange={(e) => handleExpenseChange('fuelSurcharge', e.target.value)} min="0" step="1" />
                    </div>
                  </div>
                </div>
              )}

              {/* C. 目的地费用 */}
              {quotationInfo.tradeTerms === 'DDP' && (
                <div className="space-y-4">
                  <h4 className="font-semibold text-lg border-b pb-2">C. 目的地费用</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="customsDuty">关税 (CNY)</Label>
                      <Input id="customsDuty" type="number" value={costs.customsDuty} onChange={(e) => handleExpenseChange('customsDuty', e.target.value)} min="0" step="1" />
                    </div>
                    <div>
                      <Label htmlFor="importVAT">进口增值税 (CNY)</Label>
                      <Input id="importVAT" type="number" value={costs.importVAT} onChange={(e) => handleExpenseChange('importVAT', e.target.value)} min="0" step="1" />
                    </div>
                    <div>
                      <Label htmlFor="thcDestination">目的港港杂费 (CNY)</Label>
                      <Input id="thcDestination" type="number" value={costs.thcDestination} onChange={(e) => handleExpenseChange('thcDestination', e.target.value)} min="0" step="1" />
                    </div>
                    <div>
                      <Label htmlFor="importClearanceFee">进口清关费 (CNY)</Label>
                      <Input id="importClearanceFee" type="number" value={costs.importClearanceFee} onChange={(e) => handleExpenseChange('importClearanceFee', e.target.value)} min="0" step="1" />
                    </div>
                    <div>
                      <Label htmlFor="deliveryFee">送货费 (CNY)</Label>
                      <Input id="deliveryFee" type="number" value={costs.deliveryFee} onChange={(e) => handleExpenseChange('deliveryFee', e.target.value)} min="0" step="1" />
                    </div>
                  </div>
                </div>
              )}

              {/* D. 其他费用 */}
              <div className="space-y-4">
                <h4 className="font-semibold text-lg border-b pb-2">D. 其他费用</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="bankFee">银行费用 (CNY)</Label>
                    <Input id="bankFee" type="number" value={costs.bankFee} onChange={(e) => handleExpenseChange('bankFee', e.target.value)} min="0" step="1" />
                  </div>
                  <div>
                    <Label htmlFor="commission">代理佣金 (CNY)</Label>
                    <Input id="commission" type="number" value={costs.commission} onChange={(e) => handleExpenseChange('commission', e.target.value)} min="0" step="1" />
                  </div>
                  {quotationInfo.tradeTerms !== 'EXW' && (
                    <div>
                      <Label htmlFor="handlingFee">操作费 (CNY)</Label>
                      <Input id="handlingFee" type="number" value={costs.handlingFee} onChange={(e) => handleExpenseChange('handlingFee', e.target.value)} min="0" step="1" />
                    </div>
                  )}
                  <div>
                    <Label htmlFor="otherCosts">其他费用 (CNY)</Label>
                    <Input id="otherCosts" type="number" value={costs.otherCosts} onChange={(e) => handleExpenseChange('otherCosts', e.target.value)} min="0" step="1" />
                  </div>
                </div>
              </div>

              {/* 费用总计 */}
              <div className="pt-4 border-t-2 border-gray-300 space-y-4">
                <div className="flex justify-between items-center p-4 bg-primary/5 rounded-lg">
                  <span className="text-lg font-semibold">费用总计：</span>
                  <span className="text-2xl font-bold text-primary">{totalCosts.toFixed(2)} CNY</span>
                </div>
                
                {/* 费用构成明细 */}
                {editId && totalCosts > 0 && (
                  <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                    <h4 className="font-semibold text-gray-800 mb-3">📊 费用构成明细</h4>
                    <div className="space-y-2 text-sm">
                      {/* A. 国内段费用 - 仅在 FOB, CIF, DDP 下显示 */}
                      {['FOB', 'CIF', 'DDP'].includes(quotationInfo.tradeTerms) && domesticCosts > 0 && (
                        <div className="space-y-1">
                          <div className="font-medium text-gray-700">A. 国内段费用 = {domesticCosts.toFixed(2)} CNY</div>
                          {costs.domesticFreight > 0 && <div className="ml-4 text-gray-600">· 国内运费: {costs.domesticFreight.toFixed(2)} CNY</div>}
                          {costs.warehousingFee > 0 && <div className="ml-4 text-gray-600">· 仓储费: {costs.warehousingFee.toFixed(2)} CNY</div>}
                          {costs.loadingFee > 0 && <div className="ml-4 text-gray-600">· 装卸费: {costs.loadingFee.toFixed(2)} CNY</div>}
                          {costs.customsClearanceFee > 0 && <div className="ml-4 text-gray-600">· 报关费: {costs.customsClearanceFee.toFixed(2)} CNY</div>}
                          {costs.inspectionFee > 0 && <div className="ml-4 text-gray-600">· 商检费: {costs.inspectionFee.toFixed(2)} CNY</div>}
                          {costs.thcOrigin > 0 && <div className="ml-4 text-gray-600">· 起运港港杂费: {costs.thcOrigin.toFixed(2)} CNY</div>}
                          {costs.documentFee > 0 && <div className="ml-4 text-gray-600">· 文件费: {costs.documentFee.toFixed(2)} CNY</div>}
                        </div>
                      )}
                      
                      {/* B. 国际段费用 - 仅在 CIF, DDP 下显示 */}
                      {['CIF', 'DDP'].includes(quotationInfo.tradeTerms) && internationalCosts > 0 && (
                        <div className="space-y-1">
                          <div className="font-medium text-gray-700">B. 国际段费用 = {internationalCosts.toFixed(2)} CNY</div>
                          {costs.internationalFreight > 0 && (
                            <div className="ml-4 text-gray-600">
                              · 国际运费: <span className="font-semibold text-blue-600">{costs.internationalFreight.toFixed(2)} CNY</span>
                            </div>
                          )}
                          {costs.insurance > 0 && <div className="ml-4 text-gray-600">· 保险费: {costs.insurance.toFixed(2)} CNY</div>}
                          {costs.fuelSurcharge > 0 && <div className="ml-4 text-gray-600">· 燃油附加费: {costs.fuelSurcharge.toFixed(2)} CNY</div>}
                        </div>
                      )}
                      
                      {/* C. 目的地费用 - 仅在 DDP 下显示 */}
                      {quotationInfo.tradeTerms === 'DDP' && destinationCosts > 0 && (
                        <div className="space-y-1">
                          <div className="font-medium text-gray-700">C. 目的地费用 = {destinationCosts.toFixed(2)} CNY</div>
                          {costs.customsDuty > 0 && <div className="ml-4 text-gray-600">· 关税: {costs.customsDuty.toFixed(2)} CNY</div>}
                          {costs.importVAT > 0 && <div className="ml-4 text-gray-600">· 进口增值税: {costs.importVAT.toFixed(2)} CNY</div>}
                          {costs.thcDestination > 0 && <div className="ml-4 text-gray-600">· 目的港港杂费: {costs.thcDestination.toFixed(2)} CNY</div>}
                          {costs.importClearanceFee > 0 && <div className="ml-4 text-gray-600">· 进口清关费: {costs.importClearanceFee.toFixed(2)} CNY</div>}
                          {costs.deliveryFee > 0 && <div className="ml-4 text-gray-600">· 送货费: {costs.deliveryFee.toFixed(2)} CNY</div>}
                        </div>
                      )}
                      
                      {/* D. 其他费用 - 所有贸易术语都显示 */}
                      {otherCosts > 0 && (
                        <div className="space-y-1">
                          <div className="font-medium text-gray-700">D. 其他费用 = {otherCosts.toFixed(2)} CNY</div>
                          {costs.bankFee > 0 && <div className="ml-4 text-gray-600">· 银行费用: {costs.bankFee.toFixed(2)} CNY</div>}
                          {costs.commission > 0 && <div className="ml-4 text-gray-600">· 代理佣金: {costs.commission.toFixed(2)} CNY</div>}
                          {costs.handlingFee > 0 && <div className="ml-4 text-gray-600">· 操作费: {costs.handlingFee.toFixed(2)} CNY</div>}
                          {costs.otherCosts > 0 && <div className="ml-4 text-gray-600">· 其他费用: {costs.otherCosts.toFixed(2)} CNY</div>}
                        </div>
                      )}
                      
                      {/* 历史数据警告：当前贸易术语下不应该显示的费用项 */}
                      {(() => {
                        const hasInvalidCosts = 
                          // FOB 不应有国际段或目的地费用
                          (quotationInfo.tradeTerms === 'FOB' && (internationalCosts > 0 || destinationCosts > 0)) ||
                          // CIF 不应有目的地费用
                          (quotationInfo.tradeTerms === 'CIF' && destinationCosts > 0) ||
                          // EXW 不应有国内段、国际段或目的地费用
                          (quotationInfo.tradeTerms === 'EXW' && (domesticCosts > 0 || internationalCosts > 0 || destinationCosts > 0));
                        
                        if (hasInvalidCosts) {
                          return (
                            <div className="mt-3 p-3 bg-amber-50 border-l-4 border-amber-500 rounded">
                              <div className="flex items-start">
                                <svg className="w-5 h-5 text-amber-600 mt-0.5 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                </svg>
                                <div className="flex-1">
                                  <h5 className="font-semibold text-amber-800 mb-1">⚠️ 历史数据警告</h5>
                                  <p className="text-sm text-amber-700">
                                    检测到数据库中存在在<strong>{quotationInfo.tradeTerms}贸易术语下不应该有的费用项</strong>：
                                  </p>
                                  <ul className="text-sm text-amber-700 mt-2 ml-4 list-disc space-y-1">
                                    {quotationInfo.tradeTerms === 'FOB' && internationalCosts > 0 && (
                                      <li>
                                        <span className="font-semibold text-red-600">国际段费用 {internationalCosts.toFixed(2)} CNY</span> - 
                                        FOB条款下不包含国际运费，这是创建报价时错误保存的历史数据
                                      </li>
                                    )}
                                    {quotationInfo.tradeTerms === 'FOB' && destinationCosts > 0 && (
                                      <li>
                                        <span className="font-semibold text-red-600">目的地费用 {destinationCosts.toFixed(2)} CNY</span> - 
                                        FOB条款下不包含目的地费用
                                      </li>
                                    )}
                                    {quotationInfo.tradeTerms === 'CIF' && destinationCosts > 0 && (
                                      <li>
                                        <span className="font-semibold text-red-600">目的地费用 {destinationCosts.toFixed(2)} CNY</span> - 
                                        CIF条款下不包含目的地清关和关税
                                      </li>
                                    )}
                                  </ul>
                                  <p className="text-sm text-amber-700 mt-2">
                                    <strong>🔧 解决方案：</strong>这些费用项已被系统自动从总金额计算中<strong>排除</strong>，
                                    不会影响报价总额。如果需要清理这些历史数据，请点击“保存修改”按钮更新数据库。
                                  </p>
                                </div>
                              </div>
                            </div>
                          );
                        }
                        return null;
                      })()}
                    </div>
                  </div>
                )}
                
                {/* 总金额计算明细 */}
                <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-indigo-200 rounded-lg">
                  <h4 className="font-bold text-indigo-900 mb-3 flex items-center">
                    <Calculator className="mr-2 h-5 w-5" />
                    报价总金额明细（根据贸易术语 {quotationInfo.tradeTerms}）
                  </h4>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-700">① 产品销售总价</span>
                      <span className="font-semibold text-gray-900">{subtotal.toFixed(2)} CNY</span>
                    </div>
                    
                    {(quotationInfo.tradeTerms === 'FOB' || quotationInfo.tradeTerms === 'CIF' || quotationInfo.tradeTerms === 'DDP') && (
                      <div className="flex justify-between items-center">
                        <span className="text-gray-700">② 国内段费用</span>
                        <span className="font-semibold text-green-600">+ {domesticCosts.toFixed(2)} CNY</span>
                      </div>
                    )}
                    
                    {(quotationInfo.tradeTerms === 'CIF' || quotationInfo.tradeTerms === 'DDP') && (
                      <div className="flex justify-between items-center">
                        <span className="text-gray-700">③ 国际段费用（运费+保险）</span>
                        <span className="font-semibold text-green-600">+ {internationalCosts.toFixed(2)} CNY</span>
                      </div>
                    )}
                    
                    {quotationInfo.tradeTerms === 'DDP' && (
                      <div className="flex justify-between items-center">
                        <span className="text-gray-700">④ 目的地费用（含关税）</span>
                        <span className="font-semibold text-green-600">+ {destinationCosts.toFixed(2)} CNY</span>
                      </div>
                    )}
                    
                    <div className="flex justify-between items-center">
                      <span className="text-gray-700">{quotationInfo.tradeTerms === 'DDP' ? '⑤' : quotationInfo.tradeTerms === 'CIF' ? '④' : quotationInfo.tradeTerms === 'FOB' ? '③' : '②'} 其他费用（银行费、佣金等）</span>
                      <span className="font-semibold text-green-600">+ {otherCosts.toFixed(2)} CNY</span>
                    </div>
                    
                    <div className="pt-3 mt-3 border-t-2 border-indigo-300">
                      <div className="flex justify-between items-center">
                        <span className="text-lg font-bold text-indigo-900">报价总金额</span>
                        <span className="text-2xl font-bold text-indigo-600">{total.toFixed(2)} CNY</span>
                      </div>
                    </div>
                  </div>
                  
                  {/* 说明文字 */}
                  <div className="mt-4 p-3 bg-white/70 border border-indigo-200 rounded text-xs text-gray-600">
                    <p className="font-semibold text-indigo-800 mb-1">💡 计算说明：</p>
                    {quotationInfo.tradeTerms === 'EXW' && (
                      <p>EXW条款下，卖方仅在工厂交货，总金额不包含运输费用和关税。买方自行安排并承担所有运输和清关费用。</p>
                    )}
                    {quotationInfo.tradeTerms === 'FOB' && (
                      <p>FOB条款下，卖方负责将货物送到起运港并装船，总金额包含国内段费用。买方负责国际运费、保险费和关税。</p>
                    )}
                    {quotationInfo.tradeTerms === 'CIF' && (
                      <p>CIF条款下，卖方负责货物运至目的港的运费和保险，总金额包含国内段和国际段费用。买方仅负责目的地的关税和清关费用。</p>
                    )}
                    {quotationInfo.tradeTerms === 'DDP' && (
                      <p>DDP条款下，卖方承担所有费用直至货物送达买方指定地点，总金额包含所有费用（国内+国际+目的地+关税）。这是卖方责任最大的贸易术语。</p>
                    )}
                  </div>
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
      
      {/* ✅ 利润详情确认对话框 */}
      <Dialog open={showProfitDialog} onOpenChange={setShowProfitDialog}>
        <DialogContent className="max-w-6xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>利润详情确认</DialogTitle>
            <DialogDescription>
              请仔细检查报价的利润情况，确认是否继续保存
            </DialogDescription>
          </DialogHeader>
          
          {profitDetails && (
            <div className="space-y-6">
              {/* 总体利润信息 */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-lg">
                <div className="text-center">
                  <p className="text-sm text-gray-500">总成本</p>
                  <p className="text-lg font-semibold">¥{profitDetails.totalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-500">总收入</p>
                  <p className="text-lg font-semibold">¥{profitDetails.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-500">总利润</p>
                  <p className={`text-lg font-semibold ${profitDetails.isLoss ? 'text-red-600' : 'text-green-600'}`}>
                    ¥{profitDetails.totalProfit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-500">利润率</p>
                  <p className={`text-lg font-semibold ${profitDetails.isBelowExpected ? 'text-red-600' : 'text-green-600'}`}>
                    {profitDetails.overallProfitRate.toFixed(2)}%
                  </p>
                  <p className="text-xs text-gray-500">
                    期望: {profitDetails.expectedProfitRate.toFixed(2)}%
                  </p>
                </div>
              </div>
              
              {/* 利润率计算说明 */}
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h4 className="font-semibold text-blue-800 mb-2">💡 利润率计算说明</h4>
                <ul className="list-disc list-inside space-y-1 text-blue-700 text-sm">
                  <li>利润率 = (销售收入 - 总成本) / 总成本 × 100%</li>
                  <li>总成本 = 产品成本总价 + FOB国内费用</li>
                  <li>每个产品分摊的费用 = FOB国内费用 × (该产品成本总价 / 所有产品成本总价)</li>
                  <li>销售单价 = (产品成本 + 每个产品分摊的费用) × (1 + 利润率)</li>
                  <li>使用自定义价格时，销售收入以自定义价格为准，利润会相应增加</li>
                  <li>预期单价基于默认利润率计算，包含分摊费用和利润</li>
                </ul>
              </div>
              
              {/* 风险警告 */}
              {(profitDetails.isLoss || profitDetails.isBelowExpected || profitDetails.hasLockedLossItems) && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                  <h4 className="font-semibold text-red-800 mb-2">风险提示</h4>
                  <ul className="list-disc list-inside space-y-1 text-red-700">
                    {profitDetails.isLoss && (
                      <li>整体报价处于亏损状态，请检查成本和定价</li>
                    )}
                    {profitDetails.isBelowExpected && (
                      <li>整体利润率低于期望值 {profitDetails.expectedProfitRate.toFixed(2)}%</li>
                    )}
                    {profitDetails.hasLockedLossItems && (
                      <li>存在已锁定价格的产品处于亏损状态</li>
                    )}
                    <li className="text-xs mt-2">💡 提示：使用自定义价格且高于预期单价时，利润率应高于默认值</li>
                  </ul>
                </div>
              )}
              
              {/* 产品利润明细 */}
              <div>
                <h4 className="font-semibold mb-2">产品利润明细</h4>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>产品名称</TableHead>
                      <TableHead className="text-right">数量</TableHead>
                      <TableHead className="text-right">成本单价</TableHead>
                      <TableHead className="text-right">分摊费用</TableHead>
                      <TableHead className="text-right">总成本</TableHead>
                      <TableHead className="text-right">销售单价</TableHead>
                      <TableHead className="text-right">预期单价</TableHead>
                      <TableHead className="text-right">单位利润</TableHead>
                      <TableHead className="text-right">利润率</TableHead>
                      <TableHead className="text-right">总利润</TableHead>
                      <TableHead>状态</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {profitDetails.itemProfits.map((item: any, index: number) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{item.productName}</TableCell>
                        <TableCell className="text-right">{item.quantity}</TableCell>
                        <TableCell className="text-right">¥{item.unitCost.toFixed(2)}</TableCell>
                        <TableCell className="text-right">¥{item.allocatedCost.toFixed(2)}</TableCell>
                        <TableCell className="text-right">¥{(item.totalCost / item.quantity).toFixed(2)}</TableCell>
                        <TableCell className="text-right">¥{item.unitPrice.toFixed(2)}{item.isCustom && <span className="text-blue-600 text-xs font-semibold ml-1">(自)</span>}</TableCell>
                        <TableCell className="text-right">¥{item.expectedUnitPrice.toFixed(2)}</TableCell>
                        <TableCell className={`text-right ${item.unitProfit < 0 ? 'text-red-600' : 'text-green-600'}`}>
                          ¥{item.unitProfit.toFixed(2)}
                        </TableCell>
                        <TableCell className={`text-right ${item.profitRate < 0 ? 'text-red-600' : 'text-green-600'}`}>
                          {item.profitRate.toFixed(2)}%
                        </TableCell>
                        <TableCell className={`text-right ${item.totalProfit < 0 ? 'text-red-600' : 'text-green-600'}`}>
                          ¥{item.totalProfit.toFixed(2)}
                        </TableCell>
                        <TableCell>
                          {item.isCustom ? (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                              自定义
                            </span>
                          ) : item.isLocked ? (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                              已锁定
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                              自动计算
                            </span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
          
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setShowProfitDialog(false)}>
              返回修改
            </Button>
            <Button onClick={handleForceSave}>
              仍然保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
}