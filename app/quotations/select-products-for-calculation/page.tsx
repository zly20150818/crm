// app/quotations/select-products-for-calculation/page.tsx
// 选择产品和客户信息以进行报价计算

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { 
  Search, 
  Plus, 
  ArrowLeft,
  ArrowRight,
  Users,
  Package,
  Calculator,
  Info
} from 'lucide-react';
import { TradeTerms } from '@/types/trade';

interface Product {
  id: string;
  name: string;
  sku: string;
  costPrice: number;
  unit: string;
}

interface Customer {
  id: string;
  name: string;
  company: string;
  currency: string; // 客户的默认货币
}

interface CurrencyInfo {
  code: string;
  name: string;
  rate?: number; // 人民币兑该货币的汇率
}

export default function SelectProductsForCalculation() {
  const router = useRouter();
  
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [selectedProducts, setSelectedProducts] = useState<Record<string, Product & { quantity: number }>>({});
  
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [filteredCustomers, setFilteredCustomers] = useState<Customer[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  
  const [searchProductTerm, setSearchProductTerm] = useState('');
  const [searchCustomerTerm, setSearchCustomerTerm] = useState('');
  
  const [generalParams, setGeneralParams] = useState({
    profitRate: '0.10',
    tradeTerms: TradeTerms.FOB,
    currency: 'USD'
  });
  
  const [exchangeRate, setExchangeRate] = useState<number | null>(null);
  const [exchangeRateLoading, setExchangeRateLoading] = useState(false);
  const [currencyOptions, setCurrencyOptions] = useState<CurrencyInfo[]>([
    { code: 'USD', name: '美元 (USD)' },
    { code: 'EUR', name: '欧元 (EUR)' },
    { code: 'GBP', name: '英镑 (GBP)' },
    { code: 'JPY', name: '日元 (JPY)' },
    { code: 'CNY', name: '人民币 (CNY)' },
    { code: 'CAD', name: '加拿大元 (CAD)' },
    { code: 'AUD', name: '澳大利亚元 (AUD)' },
    { code: 'CHF', name: '瑞士法郎 (CHF)' },
    { code: 'HKD', name: '港币 (HKD)' },
    { code: 'SGD', name: '新加坡元 (SGD)' }
  ]);

  // Fetch products from API
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch('/api/products');
        const data = await response.json();
        setProducts(data.products || []);
        setFilteredProducts(data.products || []);
      } catch (error) {
        console.error('获取产品列表时出错:', error);
      }
    };

    fetchProducts();
  }, []);

  // Fetch customers from API
  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const response = await fetch('/api/customers');
        const data = await response.json();
        setCustomers(data.customers || []);
        setFilteredCustomers(data.customers || []);
      } catch (error) {
        console.error('获取客户列表时出错:', error);
      }
    };

    fetchCustomers();
  }, []);

  // 获取所有货币的汇率
  useEffect(() => {
    const fetchCurrencyRates = async () => {
      try {
        // 获取所有涉及CNY的汇率
        const response = await fetch('/api/exchange-rates');
        const data = await response.json();
        
        if (data.rates) {
          // 更新货币选项，添加汇率信息
          setCurrencyOptions(prev => prev.map(currency => {
            // 查找该货币对CNY的汇率
            const rateInfo = data.rates.find((rate: any) => 
              (rate.fromCurrency === currency.code && rate.toCurrency === 'CNY') ||
              (rate.fromCurrency === 'CNY' && rate.toCurrency === currency.code)
            );
            
            if (rateInfo) {
              // 如果是CNY到该货币，需要取倒数
              const rate = rateInfo.fromCurrency === 'CNY' ? 
                (1 / rateInfo.rate).toFixed(4) : 
                rateInfo.rate.toFixed(4);
              
              return {
                ...currency,
                rate: parseFloat(rate)
              };
            }
            
            return currency;
          }));
        }
      } catch (error) {
        console.error('获取货币汇率时出错:', error);
      }
    };

    fetchCurrencyRates();
  }, []);

  // 当客户或货币改变时，获取汇率
  useEffect(() => {
    const fetchExchangeRate = async () => {
      if (!selectedCustomer && generalParams.currency === 'USD') {
        return;
      }
      
      const targetCurrency = selectedCustomer?.currency || generalParams.currency;
      
      // 如果目标货币是CNY，不需要显示汇率
      if (targetCurrency === 'CNY') {
        setExchangeRate(null);
        return;
      }
      
      setExchangeRateLoading(true);
      
      try {
        const response = await fetch(`/api/exchange-rates/latest?from=${targetCurrency}&to=CNY`);
        const data = await response.json();
        
        if (data.rate) {
          setExchangeRate(data.rate);
        } else {
          setExchangeRate(null);
        }
      } catch (error) {
        console.error('获取汇率时出错:', error);
        setExchangeRate(null);
      } finally {
        setExchangeRateLoading(false);
      }
    };

    fetchExchangeRate();
  }, [selectedCustomer, generalParams.currency]);

  // Filter products based on search term
  useEffect(() => {
    if (searchProductTerm) {
      const filtered = products.filter(product => 
        product.name.toLowerCase().includes(searchProductTerm.toLowerCase()) ||
        product.sku.toLowerCase().includes(searchProductTerm.toLowerCase())
      );
      setFilteredProducts(filtered);
    } else {
      setFilteredProducts(products);
    }
  }, [searchProductTerm, products]);

  // Filter customers based on search term
  useEffect(() => {
    if (searchCustomerTerm) {
      const filtered = customers.filter(customer => 
        customer.name.toLowerCase().includes(searchCustomerTerm.toLowerCase()) ||
        customer.company.toLowerCase().includes(searchCustomerTerm.toLowerCase())
      );
      setFilteredCustomers(filtered);
    } else {
      setFilteredCustomers(customers);
    }
  }, [searchCustomerTerm, customers]);

  // 当选择客户时，更新货币
  useEffect(() => {
    if (selectedCustomer) {
      setGeneralParams(prev => ({
        ...prev,
        currency: selectedCustomer.currency || 'USD'
      }));
    }
  }, [selectedCustomer]);

  const handleSelectProduct = (product: Product) => {
    if (!selectedProducts[product.id]) {
      setSelectedProducts({
        ...selectedProducts,
        [product.id]: { ...product, quantity: 1000 } // 默认数量为1000
      });
    }
  };

  const handleDeselectProduct = (productId: string) => {
    const newSelected = { ...selectedProducts };
    delete newSelected[productId];
    setSelectedProducts(newSelected);
  };

  const handleQuantityChange = (productId: string, quantity: number) => {
    if (selectedProducts[productId]) {
      setSelectedProducts({
        ...selectedProducts,
        [productId]: { ...selectedProducts[productId], quantity }
      });
    }
  };

  const handleGeneralParamsChange = (field: string, value: string) => {
    setGeneralParams({ ...generalParams, [field]: value });
  };

  const handleProceedToCalculation = () => {
    if (!selectedCustomer) {
      alert('请选择客户');
      return;
    }

    if (Object.keys(selectedProducts).length === 0) {
      alert('请至少选择一个产品');
      return;
    }

    // 准备跳转到多产品报价计算页面的数据
    const calculationData = {
      customer: selectedCustomer,
      products: Object.values(selectedProducts),
      generalParams
    };

    // 将数据存储到 sessionStorage 以便在下一个页面使用
    sessionStorage.setItem('quotationCalculationData', JSON.stringify(calculationData));
    
    // 跳转到多产品报价计算页面
    router.push('/quotations/new-calculate/multi-product');
  };

  return (
    <div className="container mx-auto py-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <Button variant="outline" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            返回
          </Button>
          <h1 className="text-3xl font-bold">选择产品和客户</h1>
        </div>
        <div className="flex space-x-2">
          <Button 
            onClick={handleProceedToCalculation} 
            disabled={!selectedCustomer || Object.keys(selectedProducts).length === 0}
          >
            <Calculator className="h-4 w-4 mr-2" />
            进入报价计算
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </div>
      </div>

      {/* 通用参数设置移到顶部 */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>报价参数设置</CardTitle>
          <CardDescription>设置报价的通用参数</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <Label htmlFor="profitRate">利润率</Label>
            <Input
              id="profitRate"
              type="number"
              step="0.01"
              value={generalParams.profitRate}
              onChange={(e) => handleGeneralParamsChange('profitRate', e.target.value)}
            />
          </div>
          
          <div>
            <Label>贸易术语</Label>
            <Select 
              value={generalParams.tradeTerms} 
              onValueChange={(value) => handleGeneralParamsChange('tradeTerms', value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.values(TradeTerms).map(term => (
                  <SelectItem key={term} value={term}>{term}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <div className="flex items-center justify-between">
              <Label htmlFor="currency">货币</Label>
              {exchangeRate && !exchangeRateLoading && (
                <div className="text-sm text-blue-600 flex items-center">
                  <Info className="h-3 w-3 mr-1" />
                  汇率: 1 {selectedCustomer?.currency || generalParams.currency} = {exchangeRate.toFixed(4)} CNY
                </div>
              )}
              {exchangeRateLoading && (
                <div className="text-sm text-blue-600">获取汇率中...</div>
              )}
            </div>
            <Select 
              value={generalParams.currency} 
              onValueChange={(value) => handleGeneralParamsChange('currency', value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {currencyOptions.map(currency => (
                  <SelectItem key={currency.code} value={currency.code}>
                    <div className="flex justify-between items-center w-full">
                      <span>{currency.name}</span>
                      {currency.rate && currency.code !== 'CNY' && (
                        <span className="text-xs text-blue-600 ml-2">
                          1 CNY = {currency.rate} {currency.code}
                        </span>
                      )}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* 左侧：选择客户 */}
        <Card>
          <CardHeader>
            <div className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-blue-500" />
              <CardTitle>选择客户</CardTitle>
            </div>
            <CardDescription>选择报价的客户</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="搜索客户名称或公司..."
                className="pl-8"
                value={searchCustomerTerm}
                onChange={(e) => setSearchCustomerTerm(e.target.value)}
              />
            </div>
            
            {selectedCustomer ? (
              <div className="border rounded-lg p-4 bg-blue-50">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">{selectedCustomer.name}</h3>
                    <p className="text-sm text-gray-600">{selectedCustomer.company}</p>
                    <p className="text-sm text-gray-600">默认货币: {selectedCustomer.currency}</p>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => setSelectedCustomer(null)}
                  >
                    更换客户
                  </Button>
                </div>
              </div>
            ) : (
              <div className="border rounded-lg max-h-96 overflow-y-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>客户名称</TableHead>
                      <TableHead>公司</TableHead>
                      <TableHead>默认货币</TableHead>
                      <TableHead className="text-right">操作</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredCustomers.map((customer) => (
                      <TableRow key={customer.id}>
                        <TableCell className="font-medium">{customer.name}</TableCell>
                        <TableCell>{customer.company}</TableCell>
                        <TableCell>{customer.currency}</TableCell>
                        <TableCell className="text-right">
                          <Button 
                            size="sm" 
                            onClick={() => setSelectedCustomer(customer)}
                          >
                            选择
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
        
        {/* 右侧：选择产品 */}
        <Card>
          <CardHeader>
            <div className="flex items-center space-x-2">
              <Package className="h-5 w-5 text-green-500" />
              <CardTitle>选择产品</CardTitle>
            </div>
            <CardDescription>选择要报价的产品 ({Object.keys(selectedProducts).length} 已选择)</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="搜索产品名称或SKU..."
                className="pl-8"
                value={searchProductTerm}
                onChange={(e) => setSearchProductTerm(e.target.value)}
              />
            </div>
            
            {Object.keys(selectedProducts).length > 0 && (
              <div className="border rounded-lg p-4 bg-green-50">
                <h3 className="font-medium mb-2">已选择的产品:</h3>
                <div className="space-y-2">
                  {Object.values(selectedProducts).map((product) => (
                    <div key={product.id} className="flex items-center justify-between p-2 bg-white rounded">
                      <div>
                        <p className="font-medium">{product.name}</p>
                        <p className="text-sm text-gray-600">SKU: {product.sku}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Label htmlFor={`quantity-${product.id}`}>数量:</Label>
                        <Input
                          id={`quantity-${product.id}`}
                          type="number"
                          className="w-24"
                          value={product.quantity}
                          onChange={(e) => handleQuantityChange(product.id, parseInt(e.target.value) || 0)}
                        />
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => handleDeselectProduct(product.id)}
                        >
                          移除
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            <div className="border rounded-lg max-h-96 overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>产品名称</TableHead>
                    <TableHead>SKU</TableHead>
                    <TableHead>成本价</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProducts.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell className="font-medium">{product.name}</TableCell>
                      <TableCell>{product.sku}</TableCell>
                      <TableCell>¥{product.costPrice.toFixed(2)}</TableCell>
                      <TableCell className="text-right">
                        {selectedProducts[product.id] ? (
                          <Badge variant="secondary">已选择</Badge>
                        ) : (
                          <Button 
                            size="sm" 
                            onClick={() => handleSelectProduct(product)}
                          >
                            选择
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}