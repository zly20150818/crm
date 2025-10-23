// app/quotations/new-calculate/page.tsx
// 新的报价计算页面

'use client';

import { useState } from 'react';
import { TradeTerms } from '@/types/trade';

export default function NewQuotationCalculator() {
  const [formData, setFormData] = useState({
    productCost: '25.00',
    quantity: '5000',
    packagingCost: '1.50',
    inlandFreight: '1000',
    customsFee: '500',
    portCharges: '300',
    otherDomesticFees: '300',
    vatRate: '0.13',
    exportTaxRefundRate: '0.13',
    profitRate: '0.10',
    tradeTerms: TradeTerms.FOB,
    currency: 'USD'
  });

  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/new-quotations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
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
      <h1 className="text-3xl font-bold mb-6">新报价计算器 (基于FOB逻辑)</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* 输入表单 */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">报价参数</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">产品单价 (含税)</label>
                <input
                  type="number"
                  step="0.01"
                  name="productCost"
                  value={formData.productCost}
                  onChange={handleInputChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">数量</label>
                <input
                  type="number"
                  name="quantity"
                  value={formData.quantity}
                  onChange={handleInputChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">包装费用 (每件)</label>
                <input
                  type="number"
                  step="0.01"
                  name="packagingCost"
                  value={formData.packagingCost}
                  onChange={handleInputChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">内陆运费</label>
                <input
                  type="number"
                  step="0.01"
                  name="inlandFreight"
                  value={formData.inlandFreight}
                  onChange={handleInputChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">报关费用</label>
                <input
                  type="number"
                  step="0.01"
                  name="customsFee"
                  value={formData.customsFee}
                  onChange={handleInputChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">港杂费</label>
                <input
                  type="number"
                  step="0.01"
                  name="portCharges"
                  value={formData.portCharges}
                  onChange={handleInputChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">其他国内费用</label>
                <input
                  type="number"
                  step="0.01"
                  name="otherDomesticFees"
                  value={formData.otherDomesticFees}
                  onChange={handleInputChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">增值税率</label>
                <input
                  type="number"
                  step="0.01"
                  name="vatRate"
                  value={formData.vatRate}
                  onChange={handleInputChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">出口退税率</label>
                <input
                  type="number"
                  step="0.01"
                  name="exportTaxRefundRate"
                  value={formData.exportTaxRefundRate}
                  onChange={handleInputChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">利润率</label>
                <input
                  type="number"
                  step="0.01"
                  name="profitRate"
                  value={formData.profitRate}
                  onChange={handleInputChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">货币</label>
                <input
                  type="text"
                  name="currency"
                  value={formData.currency}
                  onChange={handleInputChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">贸易术语</label>
                <select
                  name="tradeTerms"
                  value={formData.tradeTerms}
                  onChange={handleInputChange}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                >
                  {Object.values(TradeTerms).map(term => (
                    <option key={term} value={term}>{term}</option>
                  ))}
                </select>
              </div>
            </div>
            
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
            >
              {loading ? '计算中...' : '计算报价'}
            </button>
          </form>
        </div>
        
        {/* 结果展示 */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold mb-4">计算结果</h2>
          
          {error && (
            <div className="bg-red-50 text-red-800 p-4 rounded-md mb-4">
              <p>错误: {error}</p>
            </div>
          )}
          
          {result ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-blue-50 p-4 rounded-md">
                  <p className="text-sm text-gray-600">总金额</p>
                  <p className="text-2xl font-bold">{result.currency} {result.totalAmount.toFixed(2)}</p>
                </div>
                
                <div className="bg-green-50 p-4 rounded-md">
                  <p className="text-sm text-gray-600">单价</p>
                  <p className="text-2xl font-bold">{result.currency} {result.unitPrice.toFixed(2)}</p>
                </div>
                
                <div className="bg-purple-50 p-4 rounded-md">
                  <p className="text-sm text-gray-600">利润率</p>
                  <p className="text-2xl font-bold">{(result.profitMargin * 100).toFixed(1)}%</p>
                </div>
                
                <div className="bg-yellow-50 p-4 rounded-md">
                  <p className="text-sm text-gray-600">利润金额</p>
                  <p className="text-2xl font-bold">{result.currency} {result.profitAmount.toFixed(2)}</p>
                </div>
              </div>
              
              <div>
                <h3 className="text-lg font-medium mb-2">成本分解</h3>
                <div className="space-y-2">
                  {result.costBreakdown.map((item: any) => (
                    <div key={item.id} className="flex justify-between items-center border-b pb-2">
                      <span>{item.description}</span>
                      <span className="font-medium">{item.currency} {item.amount.toFixed(2)} ({item.percentage?.toFixed(1)}%)</span>
                    </div>
                  ))}
                </div>
              </div>
              
              {result.suggestions && result.suggestions.length > 0 && (
                <div>
                  <h3 className="text-lg font-medium mb-2">优化建议</h3>
                  <ul className="list-disc pl-5 space-y-1">
                    {result.suggestions.map((suggestion: string, index: number) => (
                      <li key={index} className="text-gray-700">{suggestion}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <p>请输入参数并点击"计算报价"按钮</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}