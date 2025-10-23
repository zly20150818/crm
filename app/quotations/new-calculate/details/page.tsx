// app/quotations/new-calculate/details/page.tsx
// 新报价计算器的详细页面

'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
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
  AlertCircle
} from 'lucide-react';
import { TradeTerms, CostType } from '@/types/trade';
import { newQuotationService } from '@/services/trade/NewQuotationService';

export default function NewQuotationDetails() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [formData, setFormData] = useState({
    productCost: 25.00,
    quantity: 5000,
    packagingCost: 1.50,
    inlandFreight: 1000,
    customsFee: 500,
    portCharges: 300,
    otherDomesticFees: 300,
    vatRate: 0.13,
    exportTaxRefundRate: 0.13,
    profitRate: 0.10,
    tradeTerms: TradeTerms.FOB,
    currency: 'USD'
  });

  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedQuotations, setSavedQuotations] = useState<any[]>([]);

  // 从URL参数初始化表单数据
  useEffect(() => {
    const productCost = searchParams.get('productCost');
    const quantity = searchParams.get('quantity');
    
    if (productCost) {
      setFormData(prev => ({
        ...prev,
        productCost: parseFloat(productCost)
      }));
    }
    
    if (quantity) {
      setFormData(prev => ({
        ...prev,
        quantity: parseInt(quantity)
      }));
    }
  }, [searchParams]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'quantity' ? parseInt(value) : parseFloat(value)
    }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const calculateQuotation = () => {
    setLoading(true);
    setError(null);
    
    try {
      const quotationResult = newQuotationService.calculateFOBQuotation(formData);
      setResult(quotationResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : '计算报价时出错');
    } finally {
      setLoading(false);
    }
  };

  const saveQuotation = () => {
    if (!result) return;
    
    const newQuotation = {
      id: Date.now().toString(),
      ...formData,
      result,
      createdAt: new Date().toISOString()
    };
    
    setSavedQuotations(prev => [...prev, newQuotation]);
    alert('报价已保存');
  };

  const exportQuotation = () => {
    if (!result) return;
    
    // 简化的导出功能
    const dataStr = JSON.stringify({ formData, result }, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `quotation-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
  };

  // 初始计算
  useEffect(() => {
    calculateQuotation();
  }, []);

  return (
    <div className="container mx-auto py-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <Button variant="outline" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            返回
          </Button>
          <h1 className="text-3xl font-bold">FOB报价计算器</h1>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline" onClick={exportQuotation} disabled={!result}>
            <Download className="h-4 w-4 mr-2" />
            导出
          </Button>
          <Button onClick={saveQuotation} disabled={!result}>
            <Save className="h-4 w-4 mr-2" />
            保存
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* 输入参数 */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>报价参数</CardTitle>
              <CardDescription>输入报价计算所需的各项参数</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="productCost">产品单价 (含税)</Label>
                <Input
                  id="productCost"
                  name="productCost"
                  type="number"
                  step="0.01"
                  value={formData.productCost}
                  onChange={handleInputChange}
                />
              </div>
              
              <div>
                <Label htmlFor="quantity">数量</Label>
                <Input
                  id="quantity"
                  name="quantity"
                  type="number"
                  value={formData.quantity}
                  onChange={handleInputChange}
                />
              </div>
              
              <div>
                <Label htmlFor="packagingCost">包装费用 (每件)</Label>
                <Input
                  id="packagingCost"
                  name="packagingCost"
                  type="number"
                  step="0.01"
                  value={formData.packagingCost}
                  onChange={handleInputChange}
                />
              </div>
              
              <div>
                <Label htmlFor="inlandFreight">内陆运费</Label>
                <Input
                  id="inlandFreight"
                  name="inlandFreight"
                  type="number"
                  step="0.01"
                  value={formData.inlandFreight}
                  onChange={handleInputChange}
                />
              </div>
              
              <div>
                <Label htmlFor="customsFee">报关费用</Label>
                <Input
                  id="customsFee"
                  name="customsFee"
                  type="number"
                  step="0.01"
                  value={formData.customsFee}
                  onChange={handleInputChange}
                />
              </div>
              
              <div>
                <Label htmlFor="portCharges">港杂费</Label>
                <Input
                  id="portCharges"
                  name="portCharges"
                  type="number"
                  step="0.01"
                  value={formData.portCharges}
                  onChange={handleInputChange}
                />
              </div>
              
              <div>
                <Label htmlFor="otherDomesticFees">其他国内费用</Label>
                <Input
                  id="otherDomesticFees"
                  name="otherDomesticFees"
                  type="number"
                  step="0.01"
                  value={formData.otherDomesticFees}
                  onChange={handleInputChange}
                />
              </div>
              
              <div>
                <Label htmlFor="vatRate">增值税率</Label>
                <Input
                  id="vatRate"
                  name="vatRate"
                  type="number"
                  step="0.01"
                  value={formData.vatRate}
                  onChange={handleInputChange}
                />
              </div>
              
              <div>
                <Label htmlFor="exportTaxRefundRate">出口退税率</Label>
                <Input
                  id="exportTaxRefundRate"
                  name="exportTaxRefundRate"
                  type="number"
                  step="0.01"
                  value={formData.exportTaxRefundRate}
                  onChange={handleInputChange}
                />
              </div>
              
              <div>
                <Label htmlFor="profitRate">利润率</Label>
                <Input
                  id="profitRate"
                  name="profitRate"
                  type="number"
                  step="0.01"
                  value={formData.profitRate}
                  onChange={handleInputChange}
                />
              </div>
              
              <div>
                <Label>贸易术语</Label>
                <Select 
                  value={formData.tradeTerms} 
                  onValueChange={(value) => handleSelectChange('tradeTerms', value)}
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
                <Input
                  id="currency"
                  name="currency"
                  type="text"
                  value={formData.currency}
                  onChange={handleInputChange}
                />
              </div>
              
              <Button 
                className="w-full" 
                onClick={calculateQuotation}
                disabled={loading}
              >
                <Calculator className="h-4 w-4 mr-2" />
                {loading ? '计算中...' : '重新计算'}
              </Button>
            </CardContent>
          </Card>
        </div>
        
        {/* 计算结果 */}
        <div className="lg:col-span-2 space-y-8">
          {error && (
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center text-red-600">
                  <AlertCircle className="h-5 w-5 mr-2" />
                  <span>错误: {error}</span>
                </div>
              </CardContent>
            </Card>
          )}
          
          {result && (
            <>
              <Card>
                <CardHeader>
                  <CardTitle>报价概览</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600">总金额</p>
                      <p className="text-2xl font-bold">{result.currency} {result.totalAmount.toFixed(2)}</p>
                    </div>
                    
                    <div className="bg-green-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600">单价</p>
                      <p className="text-2xl font-bold">{result.currency} {result.unitPrice.toFixed(2)}</p>
                    </div>
                    
                    <div className="bg-purple-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600">利润率</p>
                      <p className="text-2xl font-bold">{(result.profitMargin * 100).toFixed(1)}%</p>
                    </div>
                    
                    <div className="bg-yellow-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600">利润金额</p>
                      <p className="text-2xl font-bold">{result.currency} {result.profitAmount.toFixed(2)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>成本分解</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>成本项</TableHead>
                        <TableHead>类型</TableHead>
                        <TableHead className="text-right">金额</TableHead>
                        <TableHead className="text-right">占比</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {result.costBreakdown.map((item: any) => (
                        <TableRow key={item.id}>
                          <TableCell>{item.description}</TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {item.costType}
                            </Badge>
                          </TableCell>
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
                </CardContent>
              </Card>
              
              {result.suggestions && result.suggestions.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>优化建议</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="list-disc pl-5 space-y-2">
                      {result.suggestions.map((suggestion: string, index: number) => (
                        <li key={index} className="text-gray-700">{suggestion}</li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}
            </>
          )}
          
          {savedQuotations.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>已保存的报价</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>时间</TableHead>
                      <TableHead>产品单价</TableHead>
                      <TableHead>数量</TableHead>
                      <TableHead>总金额</TableHead>
                      <TableHead>操作</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {savedQuotations.map((quotation) => (
                      <TableRow key={quotation.id}>
                        <TableCell>
                          {new Date(quotation.createdAt).toLocaleString()}
                        </TableCell>
                        <TableCell>
                          {quotation.currency} {quotation.productCost.toFixed(2)}
                        </TableCell>
                        <TableCell>
                          {quotation.quantity}
                        </TableCell>
                        <TableCell>
                          {quotation.currency} {quotation.result.totalAmount.toFixed(2)}
                        </TableCell>
                        <TableCell>
                          <Button variant="outline" size="sm">
                            查看详情
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}