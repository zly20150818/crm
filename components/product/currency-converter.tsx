"use client";

import { useState, useEffect } from "react";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface CurrencyConverterProps {
  costPrice: number; // CNY成本价
  onSalesPriceChange: (price: number, currency: string) => void;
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

export function CurrencyConverter({ costPrice, onSalesPriceChange }: CurrencyConverterProps) {
  const [selectedCurrency, setSelectedCurrency] = useState('USD');
  const [exchangeRate, setExchangeRate] = useState<number | null>(null);
  const [salesPrice, setSalesPrice] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 获取汇率
  const fetchExchangeRate = async (fromCurrency: string, toCurrency: string) => {
    if (fromCurrency === toCurrency) {
      return 1;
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
        return data.rate;
      } else {
        throw new Error(data.error || '获取汇率失败');
      }
    } catch (err: any) {
      setError(err.message || '获取汇率时出错');
      return null;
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

      const rate = await fetchExchangeRate('CNY', selectedCurrency);
      if (rate !== null) {
        setExchangeRate(rate);
        const price = calculateSalesPrice(costPrice, rate);
        setSalesPrice(price);
        onSalesPriceChange(price, selectedCurrency);
      }
    };

    calculatePrice();
  }, [costPrice, selectedCurrency, onSalesPriceChange]);

  const handleCurrencyChange = (currency: string) => {
    setSelectedCurrency(currency);
  };

  const selectedCurrencyInfo = currencies.find(c => c.code === selectedCurrency) || currencies[1]; // 默认USD

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="targetCurrency">目标货币</Label>
          <Select value={selectedCurrency} onValueChange={handleCurrencyChange}>
            <SelectTrigger id="targetCurrency">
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
        
        <div className="space-y-2">
          <Label htmlFor="exchangeRate">汇率 (CNY → {selectedCurrency})</Label>
          <Input
            id="exchangeRate"
            type="text"
            value={exchangeRate !== null ? exchangeRate.toFixed(6) : '-'}
            readOnly
            className="bg-muted"
          />
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="costPrice">成本价 (CNY)</Label>
          <Input
            id="costPrice"
            type="text"
            value={costPrice > 0 ? `¥${costPrice.toFixed(2)}` : '-'}
            readOnly
            className="bg-muted"
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="salesPrice">
            销售价 ({selectedCurrencyInfo.symbol})
          </Label>
          <Input
            id="salesPrice"
            type="text"
            value={salesPrice !== null ? `${selectedCurrencyInfo.symbol}${salesPrice.toFixed(2)}` : '-'}
            readOnly
            className="bg-muted"
          />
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
    </div>
  );
}