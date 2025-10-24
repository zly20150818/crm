// app/quotations/new-calculate/multi-product/page.tsx
// 多产品报价计算器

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
  Calculator, 
  Save, 
  Download, 
  ArrowLeft,
  Plus,
  Trash2,
  AlertCircle
} from 'lucide-react';
import { TradeTerms } from '@/types/trade';
import { newQuotationService } from '@/services/trade/NewQuotationService';
import { ProductSelectorDialog } from '@/components/quotation/product-selector-dialog';

interface ProductFormData {
  id: string;
  productName: string;
  productCost: string;
  quantity: string;
  packagingCost: string;
  vatRate: string;
  exportTaxRefundRate: string;
}

interface DomesticFeesFormData {
  inlandFreight: string;
  customsFee: string;
  portCharges: string;
  otherDomesticFees: string;
}

interface Product {
  id: string;
  name: string;
  name_en?: string;
  sku: string;
  costPrice: number;
  unit: string;
  weight?: number;
  volume?: number;
  quantity?: number;
  packagingInfo?: string; // 添加包装信息字段
}

export default function MultiProductQuotationCalculator() {
  const router = useRouter();
  
  const [products, setProducts] = useState<ProductFormData[]>([
    {
      id: '1',
      productName: '产品1',
      productCost: '25.00',
      quantity: '5000',
      packagingCost: '1.50',
      vatRate: '0.13',
      exportTaxRefundRate: '0.13'
    }
  ]);
  
  const [domesticFees, setDomesticFees] = useState<DomesticFeesFormData>({
    inlandFreight: '1000',
    customsFee: '500',
    portCharges: '300',
    otherDomesticFees: '300'
  });
  
  const [generalParams, setGeneralParams] = useState({
    profitRate: '0.10',
    tradeTerms: TradeTerms.FOB,
    currency: 'USD'
  });
  
  const [exchangeRate, setExchangeRate] = useState<number | null>(null);
  const [exchangeRateLoading, setExchangeRateLoading] = useState(false);

  // 产品选择器状态
  const [isProductSelectorOpen, setIsProductSelectorOpen] = useState(false);

  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 初始化数据
  useEffect(() => {
    // 检查是否有从选择页面传递过来的数据
    const savedData = sessionStorage.getItem('quotationCalculationData');
    if (savedData) {
      try {
        const data = JSON.parse(savedData);
        
        // 设置客户信息（如果需要显示）
        // 设置产品信息
        if (data.products && data.products.length > 0) {
          const productForms: ProductFormData[] = data.products.map((product: any, index: number) => ({
            id: product.id || Date.now().toString() + index,
            productName: product.name || `产品${index + 1}`,
            productCost: product.costPrice ? product.costPrice.toString() : '0.00',
            quantity: product.quantity ? product.quantity.toString() : '1000',
            packagingCost: '1.50', // 默认包装费用
            vatRate: '0.13', // 默认增值税率
            exportTaxRefundRate: '0.13' // 默认出口退税率
          }));
          
          setProducts(productForms);
        }
        
        // 设置通用参数
        if (data.generalParams) {
          setGeneralParams(data.generalParams);
        }
        
        // 清除已使用的session数据
        sessionStorage.removeItem('quotationCalculationData');
      } catch (err) {
        console.error('解析保存的数据时出错:', err);
      }
    }
  }, []);

  // 获取汇率
  useEffect(() => {
    const fetchExchangeRate = async () => {
      // 如果货币是CNY，不需要显示汇率
      if (generalParams.currency === 'CNY') {
        setExchangeRate(null);
        return;
      }
      
      setExchangeRateLoading(true);
      
      try {
        const response = await fetch(`/api/exchange-rates/latest?from=${generalParams.currency}&to=CNY`);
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
  }, [generalParams.currency]);

  const handleAddProduct = () => {
    setIsProductSelectorOpen(true);
  };

  const handleRemoveProduct = (id: string) => {
    if (products.length > 1) {
      setProducts(products.filter(product => product.id !== id));
    }
  };

  const handleProductChange = (id: string, field: keyof ProductFormData, value: string) => {
    setProducts(products.map(product => 
      product.id === id ? { ...product, [field]: value } : product
    ));
  };

  const handleDomesticFeesChange = (field: keyof DomesticFeesFormData, value: string) => {
    setDomesticFees({ ...domesticFees, [field]: value });
  };

  const handleGeneralParamsChange = (field: string, value: string) => {
    setGeneralParams({ ...generalParams, [field]: value });
  };

  // 处理从产品选择器选择的产品
  const handleProductsSelect = (selectedProducts: Product[]) => {
    const newProductForms: ProductFormData[] = selectedProducts.map((product, index) => ({
      id: product.id,
      productName: product.name || `产品${products.length + index + 1}`,
      productCost: product.costPrice?.toString() || '0.00',
      quantity: product.quantity?.toString() || '1000',
      packagingCost: product.packagingInfo || '1.50', // 从产品数据获取包装费用，如果没有则使用默认值1.50
      vatRate: '0.13', // 默认增值税率
      exportTaxRefundRate: '0.13' // 默认出口退税率
    }));
    
    setProducts([...products, ...newProductForms]);
  };

  const calculateQuotation = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/new-quotations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          products: products.map(p => ({
            productName: p.productName,
            productCost: parseFloat(p.productCost),
            quantity: parseInt(p.quantity),
            packagingCost: parseFloat(p.packagingCost),
            vatRate: parseFloat(p.vatRate),
            exportTaxRefundRate: parseFloat(p.exportTaxRefundRate)
          })),
          inlandFreight: parseFloat(domesticFees.inlandFreight),
          customsFee: parseFloat(domesticFees.customsFee),
          portCharges: parseFloat(domesticFees.portCharges),
          otherDomesticFees: parseFloat(domesticFees.otherDomesticFees),
          profitRate: parseFloat(generalParams.profitRate),
          tradeTerms: generalParams.tradeTerms,
          currency: generalParams.currency
        }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to calculate quotation');
      }
      
      setResult(data.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto py-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <Button variant="outline" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            返回
          </Button>
          <h1 className="text-3xl font-bold">多产品FOB报价计算器</h1>
        </div>
        <div className="flex space-x-2">
          <Button onClick={calculateQuotation} disabled={loading}>
            <Calculator className="h-4 w-4 mr-2" />
            {loading ? '计算中...' : '计算报价'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* 输入参数 */}
        <div className="lg:col-span-2 space-y-6">
          {/* 产品列表 */}
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>产品列表</CardTitle>
                  <CardDescription>添加和配置报价产品</CardDescription>
                </div>
                <Button onClick={handleAddProduct} size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  添加产品
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[200px]">产品名称</TableHead>
                    <TableHead>产品单价 (含税)</TableHead>
                    <TableHead>数量</TableHead>
                    <TableHead>包装费用 (每件)</TableHead>
                    <TableHead>增值税率</TableHead>
                    <TableHead>出口退税率</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products.map((product, index) => (
                    <TableRow key={product.id}>
                      <TableCell>
                        <Input
                          value={product.productName}
                          onChange={(e) => handleProductChange(product.id, 'productName', e.target.value)}
                          className="w-full"
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          step="0.01"
                          value={product.productCost}
                          onChange={(e) => handleProductChange(product.id, 'productCost', e.target.value)}
                          className="w-full"
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          value={product.quantity}
                          onChange={(e) => handleProductChange(product.id, 'quantity', e.target.value)}
                          className="w-full"
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          step="0.01"
                          value={product.packagingCost}
                          onChange={(e) => handleProductChange(product.id, 'packagingCost', e.target.value)}
                          className="w-full"
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          step="0.01"
                          value={product.vatRate}
                          onChange={(e) => handleProductChange(product.id, 'vatRate', e.target.value)}
                          className="w-full"
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          step="0.01"
                          value={product.exportTaxRefundRate}
                          onChange={(e) => handleProductChange(product.id, 'exportTaxRefundRate', e.target.value)}
                          className="w-full"
                        />
                      </TableCell>
                      <TableCell className="text-right">
                        {products.length > 1 && (
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => handleRemoveProduct(product.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
          
          {/* 国内段费用 */}
          <Card>
            <CardHeader>
              <CardTitle>国内段费用</CardTitle>
              <CardDescription>所有产品共同承担的国内费用</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="inlandFreight">内陆运费</Label>
                <Input
                  id="inlandFreight"
                  type="number"
                  step="0.01"
                  value={domesticFees.inlandFreight}
                  onChange={(e) => handleDomesticFeesChange('inlandFreight', e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="customsFee">报关费用</Label>
                <Input
                  id="customsFee"
                  type="number"
                  step="0.01"
                  value={domesticFees.customsFee}
                  onChange={(e) => handleDomesticFeesChange('customsFee', e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="portCharges">港杂费</Label>
                <Input
                  id="portCharges"
                  type="number"
                  step="0.01"
                  value={domesticFees.portCharges}
                  onChange={(e) => handleDomesticFeesChange('portCharges', e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="otherDomesticFees">其他国内费用</Label>
                <Input
                  id="otherDomesticFees"
                  type="number"
                  step="0.01"
                  value={domesticFees.otherDomesticFees}
                  onChange={(e) => handleDomesticFeesChange('otherDomesticFees', e.target.value)}
                />
              </div>
            </CardContent>
          </Card>
        </div>
        
        {/* 右侧：通用参数和结果 */}
        <div className="space-y-6">
          {/* 通用参数 */}
          <Card>
            <CardHeader>
              <CardTitle>通用参数</CardTitle>
              <CardDescription>报价通用设置</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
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
                <Label htmlFor="currency">货币</Label>
                <Select 
                  value={generalParams.currency} 
                  onValueChange={(value) => handleGeneralParamsChange('currency', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="USD">美元 (USD)</SelectItem>
                    <SelectItem value="EUR">欧元 (EUR)</SelectItem>
                    <SelectItem value="GBP">英镑 (GBP)</SelectItem>
                    <SelectItem value="JPY">日元 (JPY)</SelectItem>
                    <SelectItem value="CNY">人民币 (CNY)</SelectItem>
                    <SelectItem value="CAD">加拿大元 (CAD)</SelectItem>
                    <SelectItem value="AUD">澳大利亚元 (AUD)</SelectItem>
                    <SelectItem value="CHF">瑞士法郎 (CHF)</SelectItem>
                    <SelectItem value="HKD">港币 (HKD)</SelectItem>
                    <SelectItem value="SGD">新加坡元 (SGD)</SelectItem>
                  </SelectContent>
                </Select>
                {generalParams.currency !== 'CNY' && (
                  <div className="text-sm text-blue-600 mt-1">
                    {exchangeRateLoading ? '获取汇率中...' : 
                     exchangeRate ? `汇率: 1 ${generalParams.currency} = ${exchangeRate.toFixed(4)} CNY` : 
                     '无法获取汇率'}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
          
          {/* 计算结果 */}
          <Card>
            <CardHeader>
              <CardTitle>计算结果</CardTitle>
            </CardHeader>
            <CardContent>
              {error && (
                <div className="flex items-center text-red-600 mb-4">
                  <AlertCircle className="h-5 w-5 mr-2" />
                  <span>错误: {error}</span>
                </div>
              )}
              
              {result ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-blue-50 p-3 rounded-lg">
                      <p className="text-sm text-gray-600">总金额</p>
                      <p className="text-xl font-bold">{result.currency} {result.totalAmount.toFixed(2)}</p>
                    </div>
                    
                    <div className="bg-green-50 p-3 rounded-lg">
                      <p className="text-sm text-gray-600">利润率</p>
                      <p className="text-xl font-bold">{(result.profitMargin * 100).toFixed(1)}%</p>
                    </div>
                    
                    <div className="bg-purple-50 p-3 rounded-lg">
                      <p className="text-sm text-gray-600">利润金额</p>
                      <p className="text-xl font-bold">{result.currency} {result.profitAmount.toFixed(2)}</p>
                    </div>
                    
                    <div className="bg-yellow-50 p-3 rounded-lg">
                      <p className="text-sm text-gray-600">总成本</p>
                      <p className="text-xl font-bold">{result.currency} {result.totalCostWithoutProfit.toFixed(2)}</p>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="font-medium mb-2">各产品报价详情</h3>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>产品</TableHead>
                          <TableHead className="text-right">数量</TableHead>
                          <TableHead className="text-right">单价</TableHead>
                          <TableHead className="text-right">总价</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {result.products.map((product: any, index: number) => (
                          <TableRow key={index}>
                            <TableCell>{product.productName}</TableCell>
                            <TableCell className="text-right">{product.quantity}</TableCell>
                            <TableCell className="text-right">{result.currency} {product.unitPrice.toFixed(2)}</TableCell>
                            <TableCell className="text-right">{result.currency} {product.totalPrice.toFixed(2)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                  
                  <div>
                    <h3 className="font-medium mb-2">成本分解</h3>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>成本项</TableHead>
                          <TableHead className="text-right">金额</TableHead>
                          <TableHead className="text-right">占比</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {result.costBreakdown.map((item: any, index: number) => (
                          <TableRow key={index}>
                            <TableCell>{item.description}</TableCell>
                            <TableCell className="text-right">
                              {item.currency} {item.amount.toFixed(2)}
                            </TableCell>
                            <TableCell className="text-right">
                              {item.percentage?.toFixed(1) || 'N/A'}%
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <p>请填写参数并点击"计算报价"按钮</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
      
      {/* 产品选择器对话框 */}
      <ProductSelectorDialog
        open={isProductSelectorOpen}
        onOpenChange={setIsProductSelectorOpen}
        onProductsSelect={handleProductsSelect}
        existingProducts={products.map(p => ({ 
          id: p.id, 
          name: p.productName, 
          sku: '', 
          costPrice: parseFloat(p.productCost), 
          unit: '' 
        }))}
      />
    </div>
  );
}