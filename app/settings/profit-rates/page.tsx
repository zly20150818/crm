"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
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
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Switch 
} from "@/components/ui/switch";
import { MainLayout } from "@/components/layout/main-layout";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Save,
} from "lucide-react";
import { TradeTerms } from "@/types/trade";

// 利润率配置接口定义
interface ProfitRateConfig {
  id: string;
  tradeTerms: TradeTerms;
  rate: number;
  description: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function ProfitRateSettingsPage() {
  const router = useRouter();
  const [profitRates, setProfitRates] = useState<ProfitRateConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<ProfitRateConfig>>({});

  // 获取利润率配置
  const fetchProfitRates = async () => {
    try {
      const response = await fetch('/api/profit-rates');
      const data = await response.json();
      setProfitRates(data.profitRates || []);
    } catch (error) {
      console.error('获取利润率配置时出错:', error);
    } finally {
      setLoading(false);
    }
  };

  // 初始化数据
  useEffect(() => {
    fetchProfitRates();
  }, []);

  // 处理编辑
  const handleEdit = (config: ProfitRateConfig) => {
    setEditingId(config.id);
    setEditForm(config);
  };

  // 处理取消编辑
  const handleCancelEdit = () => {
    setEditingId(null);
    setEditForm({});
  };

  // 处理表单变更
  const handleFormChange = (field: string, value: string | number | boolean) => {
    setEditForm(prev => ({ ...prev, [field]: value }));
  };

  // 保存编辑
  const handleSave = async () => {
    if (!editingId) return;

    try {
      const response = await fetch(`/api/profit-rates?id=${editingId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editForm),
      });

      if (response.ok) {
        await fetchProfitRates();
        setEditingId(null);
        setEditForm({});
      } else {
        const error = await response.json();
        alert(`保存失败: ${error.error}`);
      }
    } catch (error) {
      console.error('保存时出错:', error);
      alert('保存失败，请查看控制台了解详情');
    }
  };

  // 添加新配置
  const handleAddNew = async () => {
    try {
      const newConfig = {
        tradeTerms: "FOB" as TradeTerms,
        rate: 15,
        description: "新贸易术语利润率",
        isActive: true,
      };

      const response = await fetch('/api/profit-rates', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newConfig),
      });

      if (response.ok) {
        await fetchProfitRates();
      } else {
        const error = await response.json();
        alert(`添加失败: ${error.error}`);
      }
    } catch (error) {
      console.error('添加时出错:', error);
      alert('添加失败，请查看控制台了解详情');
    }
  };

  // 删除配置
  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除这个利润率配置吗？')) return;

    try {
      const response = await fetch(`/api/profit-rates?id=${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        await fetchProfitRates();
      } else {
        const error = await response.json();
        alert(`删除失败: ${error.error}`);
      }
    } catch (error) {
      console.error('删除时出错:', error);
      alert('删除失败，请查看控制台了解详情');
    }
  };

  // 获取贸易术语显示名称
  const getTradeTermLabel = (term: TradeTerms) => {
    const labels: Record<TradeTerms, string> = {
      FOB: "FOB (装运港船上交货)",
      CIF: "CIF (成本加保险费、运费)",
      EXW: "EXW (工厂交货)",
      DDP: "DDP (完税后交货)",
    };
    return labels[term] || term;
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
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <Button variant="outline" onClick={() => router.push('/settings/config')}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              返回
            </Button>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">利润率配置</h1>
              <p className="text-muted-foreground">管理不同贸易术语的默认利润率</p>
            </div>
          </div>
          <Button onClick={handleAddNew}>
            <Plus className="mr-2 h-4 w-4" />
            添加配置
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>利润率配置列表</CardTitle>
            <CardDescription>为不同贸易术语设置默认利润率</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>贸易术语</TableHead>
                  <TableHead>利润率 (%)</TableHead>
                  <TableHead>描述</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead>操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {profitRates.map((config) => (
                  <TableRow key={config.id}>
                    {editingId === config.id ? (
                      <>
                        <TableCell>
                          <Select
                            value={editForm.tradeTerms}
                            onValueChange={(value) => handleFormChange('tradeTerms', value as TradeTerms)}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="FOB">FOB</SelectItem>
                              <SelectItem value="CIF">CIF</SelectItem>
                              <SelectItem value="EXW">EXW</SelectItem>
                              <SelectItem value="DDP">DDP</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            value={editForm.rate}
                            onChange={(e) => handleFormChange('rate', parseFloat(e.target.value) || 0)}
                            step={0.1}
                            min={0}
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            value={editForm.description}
                            onChange={(e) => handleFormChange('description', e.target.value)}
                          />
                        </TableCell>
                        <TableCell>
                          <Switch
                            checked={editForm.isActive}
                            onCheckedChange={(checked) => handleFormChange('isActive', checked)}
                          />
                        </TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            <Button size="sm" onClick={handleSave}>
                              <Save className="h-4 w-4" />
                            </Button>
                            <Button size="sm" variant="outline" onClick={handleCancelEdit}>
                              取消
                            </Button>
                          </div>
                        </TableCell>
                      </>
                    ) : (
                      <>
                        <TableCell>{getTradeTermLabel(config.tradeTerms)}</TableCell>
                        <TableCell>{config.rate}%</TableCell>
                        <TableCell>{config.description}</TableCell>
                        <TableCell>
                          <Switch checked={config.isActive} disabled />
                        </TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            <Button size="sm" onClick={() => handleEdit(config)}>
                              编辑
                            </Button>
                            <Button size="sm" variant="destructive" onClick={() => handleDelete(config.id)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}