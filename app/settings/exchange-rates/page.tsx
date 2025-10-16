// app/settings/exchange-rates/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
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
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog";
import { 
  Form, 
  FormControl, 
  FormDescription, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from "@/components/ui/form";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft, 
  Plus, 
  Edit, 
  Trash2, 
  RefreshCw 
} from "lucide-react";
import { MainLayout } from "@/components/layout/main-layout";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

// 定义常用货币列表（只包含与CNY相关的货币）
const currencies = [
  { code: 'CNY', name: '人民币 (CNY)' },
  { code: 'USD', name: '美元 (USD)' },
  { code: 'EUR', name: '欧元 (EUR)' },
  { code: 'GBP', name: '英镑 (GBP)' },
  { code: 'JPY', name: '日元 (JPY)' },
  { code: 'HKD', name: '港币 (HKD)' },
  { code: 'AUD', name: '澳大利亚元 (AUD)' },
  { code: 'CAD', name: '加拿大元 (CAD)' },
  { code: 'CHF', name: '瑞士法郎 (CHF)' },
  { code: 'SGD', name: '新加坡元 (SGD)' },
];

// 汇率表单验证
const exchangeRateSchema = z.object({
  fromCurrency: z.string().min(1, "请选择源货币"),
  toCurrency: z.string().min(1, "请选择目标货币"),
  rate: z.preprocess(
    (val) => (val === "" || val === undefined ? undefined : Number(val)),
    z.number().positive("汇率必须是正数")
  ),
}).refine(
  (data) => data.fromCurrency === 'CNY' || data.toCurrency === 'CNY',
  {
    message: "只支持涉及人民币(CNY)的货币转换",
    path: ["fromCurrency"],
  }
);

type ExchangeRateFormValues = z.infer<typeof exchangeRateSchema>;

export default function ExchangeRateManagementPage() {
  const router = useRouter();
  const [exchangeRates, setExchangeRates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingRate, setEditingRate] = useState<any>(null);
  const [converting, setConverting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  // 货币转换测试状态
  const [convertAmount, setConvertAmount] = useState<string>("1000");
  const [convertFrom, setConvertFrom] = useState<string>("CNY");
  const [convertTo, setConvertTo] = useState<string>("USD");
  const [convertResult, setConvertResult] = useState<string>("-");

  const form = useForm<ExchangeRateFormValues>({
    resolver: zodResolver(exchangeRateSchema),
    defaultValues: {
      fromCurrency: "CNY",
      toCurrency: "USD",
      rate: 0,
    },
  });

  // 获取所有汇率
  const fetchExchangeRates = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/exchange-rates");
      const data = await response.json();
      // 只显示涉及CNY的汇率
      const cnyRates = data.rates?.filter((rate: any) => 
        rate.fromCurrency === 'CNY' || rate.toCurrency === 'CNY'
      ) || [];
      setExchangeRates(cnyRates);
    } catch (error) {
      console.error("获取汇率时出错:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExchangeRates();
  }, []);

  // 处理表单提交
  const onSubmit = async (data: ExchangeRateFormValues) => {
    try {
      const method = editingRate ? "PUT" : "POST";
      const url = editingRate 
        ? `/api/exchange-rates/${editingRate.id}` 
        : "/api/exchange-rates";
      
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        fetchExchangeRates();
        setIsDialogOpen(false);
        resetForm();
        alert(editingRate ? "汇率更新成功" : "汇率添加成功");
      } else {
        const errorData = await response.json();
        alert(`操作失败: ${errorData.error}`);
      }
    } catch (error) {
      console.error("操作失败:", error);
      alert("操作失败，请查看控制台了解详情");
    }
  };

  // 处理编辑
  const handleEdit = (rate: any) => {
    setEditingRate(rate);
    form.reset({
      fromCurrency: rate.fromCurrency,
      toCurrency: rate.toCurrency,
      rate: rate.rate,
    });
    setIsDialogOpen(true);
  };

  // 处理删除
  const handleDelete = async (id: string) => {
    if (!confirm("确定要删除这条汇率记录吗？")) {
      return;
    }

    try {
      const response = await fetch(`/api/exchange-rates/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        fetchExchangeRates();
        alert("汇率删除成功");
      } else {
        const errorData = await response.json();
        alert(`删除失败: ${errorData.error}`);
      }
    } catch (error) {
      console.error("删除失败:", error);
      alert("删除失败，请查看控制台了解详情");
    }
  };

  // 处理返回
  const handleBack = () => {
    router.push("/settings");
  };

  // 重置表单
  const resetForm = () => {
    form.reset({
      fromCurrency: "CNY",
      toCurrency: "USD",
      rate: 0,
    });
    setEditingRate(null);
  };

  // 从外部API同步单个汇率
  const handleSyncRate = async () => {
    const fromCurrency = prompt('请输入源货币代码 (如: USD):');
    if (!fromCurrency) return;
    
    const toCurrency = prompt('请输入目标货币代码 (如: CNY):');
    if (!toCurrency) return;

    // 检查是否涉及CNY
    if (fromCurrency !== 'CNY' && toCurrency !== 'CNY') {
      alert('只支持涉及人民币(CNY)的货币转换');
      return;
    }
    
    if (!confirm(`确定要从外部API同步 ${fromCurrency} 到 ${toCurrency} 的汇率吗？`)) {
      return;
    }
    
    try {
      setSyncing(true);
      const response = await fetch('/api/exchange-rates/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ fromCurrency, toCurrency }),
      });
      
      if (response.ok) {
        const data = await response.json();
        fetchExchangeRates();
        alert(data.message || '汇率同步成功');
      } else {
        const errorData = await response.json();
        alert(`同步失败: ${errorData.error}`);
      }
    } catch (error) {
      console.error("同步失败:", error);
      alert("同步失败，请查看控制台了解详情");
    } finally {
      setSyncing(false);
    }
  };

  // 批量同步常用汇率
  const handleBatchSync = async () => {
    if (!confirm('确定要批量同步常用汇率吗？这将从外部API获取最新的汇率数据。')) {
      return;
    }
    
    try {
      setSyncing(true);
      const response = await fetch('/api/exchange-rates/sync', {
        method: 'PUT',
      });
      
      if (response.ok) {
        const data = await response.json();
        fetchExchangeRates();
        alert(data.message || '批量同步完成');
      } else {
        const errorData = await response.json();
        alert(`同步失败: ${errorData.error}`);
      }
    } catch (error) {
      console.error("批量同步失败:", error);
      alert("批量同步失败，请查看控制台了解详情");
    } finally {
      setSyncing(false);
    }
  };

  // 测试货币转换
  const handleConvertTest = async () => {
    if (!convertAmount || !convertFrom || !convertTo) {
      alert('请填写完整的转换信息');
      return;
    }

    // 检查是否涉及CNY
    if (convertFrom !== 'CNY' && convertTo !== 'CNY') {
      alert('只支持涉及人民币(CNY)的货币转换');
      return;
    }
    
    try {
      setConverting(true);
      const response = await fetch('/api/exchange-rates/convert', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          amount: parseFloat(convertAmount),
          fromCurrency: convertFrom,
          toCurrency: convertTo
        }),
      });
      
      if (response.ok) {
        const data = await response.json();
        // 正确显示转换结果
        setConvertResult(`${convertAmount} ${convertFrom} = ${data.amount.toFixed(2)} ${convertTo}`);
      } else {
        const errorData = await response.json();
        alert(`转换失败: ${errorData.error}`);
      }
    } catch (error) {
      console.error("转换失败:", error);
      alert("转换失败，请查看控制台了解详情");
    } finally {
      setConverting(false);
    }
  };

  return (
    <MainLayout>
      <div className="container mx-auto py-10">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold">汇率管理</h1>
            <p className="text-gray-500">管理货币汇率，只支持涉及人民币(CNY)的货币转换</p>
          </div>
          <Button onClick={handleBack} variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" />
            返回设置
          </Button>
        </div>

        <div className="flex flex-col md:flex-row gap-6 mb-6">
          <div className="md:w-2/3">
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={resetForm}>
                  <Plus className="mr-2 h-4 w-4" />
                  添加汇率
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>{editingRate ? "编辑汇率" : "添加汇率"}</DialogTitle>
                  <DialogDescription>
                    {editingRate 
                      ? "编辑现有汇率信息" 
                      : "添加新的汇率信息，只支持涉及人民币(CNY)的货币转换"}
                  </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                      control={form.control}
                      name="fromCurrency"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>源货币</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="选择源货币" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {currencies.map((currency) => (
                                <SelectItem key={currency.code} value={currency.code}>
                                  {currency.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="toCurrency"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>目标货币</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="选择目标货币" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {currencies.map((currency) => (
                                <SelectItem key={currency.code} value={currency.code}>
                                  {currency.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="rate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>汇率</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              step="0.0001" 
                              placeholder="请输入汇率" 
                              {...field} 
                              onChange={(e) => field.onChange(e.target.valueAsNumber)}
                            />
                          </FormControl>
                          <FormDescription>
                            例如：1 CNY = 0.14 USD，则输入 0.14
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button type="submit" className="w-full">
                      {editingRate ? "更新汇率" : "添加汇率"}
                    </Button>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>
          <div className="md:w-1/3 flex flex-col gap-2">
            <Button 
              onClick={handleSyncRate} 
              disabled={syncing}
              variant="outline"
            >
              {syncing ? (
                <>
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  同步中...
                </>
              ) : (
                <>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  同步单个汇率
                </>
              )}
            </Button>
            <Button 
              onClick={handleBatchSync} 
              disabled={syncing}
              variant="outline"
            >
              {syncing ? (
                <>
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  批量同步中...
                </>
              ) : (
                <>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  批量同步常用汇率
                </>
              )}
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>汇率列表</CardTitle>
                <CardDescription>系统中所有涉及人民币(CNY)的活跃汇率</CardDescription>
              </div>
              <Button variant="outline" onClick={fetchExchangeRates} disabled={loading}>
                <RefreshCw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} />
                刷新
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center items-center h-32">
                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                加载中...
              </div>
            ) : exchangeRates.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                暂无汇率数据，请添加或同步汇率
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>源货币</TableHead>
                    <TableHead>目标货币</TableHead>
                    <TableHead>汇率</TableHead>
                    <TableHead>来源</TableHead>
                    <TableHead>日期</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {exchangeRates.map((rate) => (
                    <TableRow key={rate.id}>
                      <TableCell>
                        <Badge variant="outline">{rate.fromCurrency}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{rate.toCurrency}</Badge>
                      </TableCell>
                      <TableCell>{rate.rate.toFixed(4)}</TableCell>
                      <TableCell>
                        <Badge variant={rate.source === 'manual' ? 'default' : 'secondary'}>
                          {rate.source}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {new Date(rate.date).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => handleEdit(rate)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => handleDelete(rate.id)}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* 货币转换测试区域 */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>货币转换测试</CardTitle>
            <CardDescription>测试涉及人民币(CNY)的汇率转换功能</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="text-sm font-medium">金额</label>
                <Input 
                  id="convert-amount" 
                  type="number" 
                  placeholder="输入金额" 
                  value={convertAmount}
                  onChange={(e) => setConvertAmount(e.target.value)}
                />
              </div>
              <div>
                <label className="text-sm font-medium">从</label>
                <Select value={convertFrom} onValueChange={setConvertFrom}>
                  <SelectTrigger id="convert-from">
                    <SelectValue placeholder="源货币" />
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
              <div>
                <label className="text-sm font-medium">到</label>
                <Select value={convertTo} onValueChange={setConvertTo}>
                  <SelectTrigger id="convert-to">
                    <SelectValue placeholder="目标货币" />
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
              <div className="flex items-end">
                <Button 
                  onClick={handleConvertTest} 
                  disabled={converting}
                  className="w-full"
                >
                  {converting ? (
                    <>
                      <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                      转换中...
                    </>
                  ) : (
                    "转换"
                  )}
                </Button>
              </div>
            </div>
            <div className="mt-4 p-4 bg-gray-100 rounded-md">
              <p className="text-sm text-gray-600">转换结果:</p>
              <p id="convert-result" className="text-lg font-semibold">{convertResult}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}