import { useState, useEffect } from 'react';

interface ExchangeRateResult {
  rate: number | null;
  loading: boolean;
  error: string | null;
}

export function useExchangeRate(fromCurrency: string, toCurrency: string) {
  const [result, setResult] = useState<ExchangeRateResult>({
    rate: null,
    loading: false,
    error: null
  });

  useEffect(() => {
    const fetchExchangeRate = async () => {
      // 如果货币相同，汇率为1
      if (fromCurrency === toCurrency) {
        setResult({
          rate: 1,
          loading: false,
          error: null
        });
        return;
      }

      // 只支持涉及CNY的货币转换
      if (fromCurrency !== 'CNY' && toCurrency !== 'CNY') {
        setResult({
          rate: null,
          loading: false,
          error: '只支持涉及人民币(CNY)的货币转换'
        });
        return;
      }

      try {
        setResult(prev => ({ ...prev, loading: true, error: null }));
        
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
          setResult({
            rate: data.rate,
            loading: false,
            error: null
          });
        } else {
          setResult({
            rate: null,
            loading: false,
            error: data.error || '获取汇率失败'
          });
        }
      } catch (error: any) {
        setResult({
          rate: null,
          loading: false,
          error: error.message || '网络错误'
        });
      }
    };

    if (fromCurrency && toCurrency) {
      fetchExchangeRate();
    }
  }, [fromCurrency, toCurrency]);

  return result;
}