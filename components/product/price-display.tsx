"use client";

import { useState, useEffect } from "react";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface PriceDisplayProps {
  costPrice: number; // CNY成本价
}

// 定义常用货币列表
const currencies = [
  { code: 'CNY', name: '人民币 (CNY)', symbol: '¥' },
  { code: 'USD', name: '美元 (USD)', symbol: '$' },
  { code: 'EUR', name: '欧元 (EUR)', symbol: '€' },
  { code: 'GBP', name: '英镑 (GBP)', symbol: '£' },
  { code: 'JPY', name: '日元 (JPY)', symbol: '¥' },
  { code: 'HKD', name: '港币 (HKD)', symbol: 'HK$' },
];

export function PriceDisplay({ costPrice }: PriceDisplayProps) {
  const [selectedCurrency, setSelectedCurrency] = useState('USD');
  const [exchangeRate, setExchangeRate] = useState<number | null>(null);
  const [salesPrice, setSalesPrice] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 获取汇率
  const fetchExchangeRate = async (fromCurrency: string, toCurrency: string) => {
    if (fromCurrency === toCurrency) {
      return { rate: 1, loading: false, error: null };
    }

    // 只支持涉及CNY的货币转换
    if (fromCurrency !== 'CNY' && toCurrency !== 'CNY') {
      return { rate: null, loading: false, error: '只支持涉及人民币(CNY)的货币转换' };
    }

    try {
      setLoading(true);
      setError(null);
      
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
    } catch (err: any) {
      return { rate: null, loading: false, error: err.message || '网络错误' };
    } finally {
      setLoading(false);
    }
  };

  // 计算销售价（成本价基础上加30%利润）
  const calculateSalesPrice = (cost: number, rate: number) => {
    const priceWithProfit = cost * 1.3; // 30%利润
    return parseFloat((priceWithProfit * rate).toFixed(2));
  };

  // 当货币或成本价变化时，重新计算销售价
  useEffect(() => {
    const calculatePrice = async () => {
      if (costPrice <= 0) {
        setSalesPrice(null);
        setExchangeRate(null);
        return;
      }

      const { rate, error } = await fetchExchangeRate('CNY', selectedCurrency);
      if (error) {
        setError(error);
        return;
      }
      
      if (rate !== null) {
        setExchangeRate(rate);
        const price = calculateSalesPrice(costPrice, rate);
        setSalesPrice(price);
      }
    };

    calculatePrice();
  }, [costPrice, selectedCurrency]);

  const selectedCurrencyInfo = currencies.find(c => c.code === selectedCurrency) || currencies[1]; // 默认USD

  return (
    <Card>
      <CardHeader>
        <CardTitle>价格信息</CardTitle>
        <CardDescription>产品成本价和不同货币的销售价</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">成本价 (CNY)</label>
            <div className="text-lg font-semibold">
              ¥{costPrice.toFixed(2)}
            </div>
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">目标货币</label>
            <Select value={selectedCurrency} onValueChange={setSelectedCurrency}>
              <SelectTrigger>
                <SelectValue placeholder="选择货币" />
              </SelectTrigger>
              <SelectContent>
                {currencies.map((currency) => (
                  <SelectItem key={currency.code} value={currency.code}>
                    {currency.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">汇率 (CNY → {selectedCurrency})</label>
            <div className="text-lg font-semibold">
              {exchangeRate !== null ? exchangeRate.toFixed(6) : '-'}
            </div>
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">
              销售价 ({selectedCurrencyInfo.symbol})
            </label>
            <div className="text-lg font-semibold">
              {salesPrice !== null ? `${selectedCurrencyInfo.symbol}${salesPrice.toFixed(2)}` : '-'}
            </div>
          </div>
        </div>
        
        {error && (
          <div className="text-sm text-red-500">
            {error}
          </div>
        )}
        
        {loading && (
          <div className="text-sm text-muted-foreground">
            正在获取汇率...
          </div>
        )}
      </CardContent>
    </Card>
  );
}