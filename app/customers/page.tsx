"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MainLayout } from "@/components/layout/main-layout"
import { Search, Plus, Users, Globe, Phone, Mail, MapPin, Building, Upload, Download, MoreHorizontal, Eye, Edit, Trash2, AlertTriangle } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { toast } from "@/components/ui/use-toast"
import * as XLSX from "xlsx"

// 定义客户类型
type Customer = {
  id: string;
  name: string;
  company_en: string;
  company_cn: string;
  phone: string;
  email: string;
  country: string;
  address: string;
  creditLevel: string;
  taxId: string;
  currency: string;
  language: string;
  notes: string;
  orderCount: number;
  createdAt: Date;
  updatedAt: Date;
};

const creditLevelColors = {
  AA: "bg-emerald-100 text-emerald-800",
  A: "bg-green-100 text-green-800",
  B: "bg-yellow-100 text-yellow-800",
  C: "bg-red-100 text-red-800",
  default: "bg-gray-100 text-gray-800",
};

// 定义常用货币列表
const currencies = [
  { code: 'USD', name: '美元 (USD)' },
  { code: 'EUR', name: '欧元 (EUR)' },
  { code: 'GBP', name: '英镑 (GBP)' },
  { code: 'JPY', name: '日元 (JPY)' },
  { code: 'CAD', name: '加拿大元 (CAD)' },
  { code: 'AUD', name: '澳大利亚元 (AUD)' },
  { code: 'CHF', name: '瑞士法郎 (CHF)' },
  { code: 'CNY', name: '人民币 (CNY)' },
  { code: 'HKD', name: '港币 (HKD)' },
  { code: 'SGD', name: '新加坡元 (SGD)' },
  { code: 'NZD', name: '新西兰元 (NZD)' },
  { code: 'KRW', name: '韩元 (KRW)' },
  { code: 'INR', name: '印度卢比 (INR)' },
  { code: 'BRL', name: '巴西雷亚尔 (BRL)' },
  { code: 'RUB', name: '俄罗斯卢布 (RUB)' },
];

export default function CustomersPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [allCustomers, setAllCustomers] = useState<Customer[]>([]); // 存储所有客户数据
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [duplicateGroups, setDuplicateGroups] = useState<Customer[][]>([]); // 存储重复客户组

  // 获取客户数据
  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/customers');
      const data = await response.json();
      
      if (response.ok) {
        setAllCustomers(data.customers);
        setCustomers(data.customers);
      } else {
        console.error("获取客户列表失败:", data.error);
        toast({
          title: "错误",
          description: "获取客户列表失败",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error("获取客户列表时出错:", error);
      toast({
        title: "错误",
        description: "获取客户列表时发生错误",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  }, []);

  // 检测重复客户
  const findDuplicateCustomers = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/customers/duplicates');
      const data = await response.json();
      
      if (response.ok) {
        setDuplicateGroups(data.duplicates);
        if (data.duplicates.length > 0) {
          toast({
            title: "发现重复客户",
            description: `检测到 ${data.duplicates.length} 组可能重复的客户，请检查并处理`,
            variant: "destructive"
          });
        } else {
          toast({
            title: "未发现重复客户",
            description: "客户数据整洁，没有发现重复项"
          });
        }
      } else {
        console.error("检测重复客户失败:", data.error);
        toast({
          title: "检测失败",
          description: "检测重复客户时发生错误",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error("检测重复客户时出错:", error);
      toast({
        title: "检测失败",
        description: "检测重复客户时发生错误",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  // 过滤客户数据
  useEffect(() => {
    if (!searchTerm) {
      setCustomers(allCustomers);
    } else {
      const filtered = allCustomers.filter(customer => 
        customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.company_en.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.company_cn.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.phone.includes(searchTerm)
      );
      setCustomers(filtered);
    }
  }, [searchTerm, allCustomers]);

  // 导出Excel文件
  const handleExport = async () => {
    try {
      // 获取所有客户数据
      const response = await fetch('/api/customers/export');
      const exportData = await response.json();
      
      if (!response.ok) {
        throw new Error(exportData.error || '导出失败');
      }

      // 创建工作簿
      const wb = XLSX.utils.book_new();
      
      // 使用明确的列顺序创建表头
      const headers = [
        "ID", "客户姓名", "公司名称_EN", "公司名称_CN", "电话", "邮箱", 
        "国家", "地址", "信用等级", "税号", "货币", "语言", "备注", 
        "创建时间", "更新时间"
      ];
      const worksheetData = [headers];
      
      // 添加数据行
      exportData.forEach((customer: any) => {
        worksheetData.push([
          customer.ID,
          customer.客户姓名,
          customer.公司名称_EN,
          customer.公司名称_CN,
          customer.电话,
          customer.邮箱,
          customer.国家,
          customer.地址,
          customer.信用等级,
          customer.税号,
          customer.货币,
          customer.语言,
          customer.备注,
          customer.创建时间,
          customer.更新时间
        ]);
      });
      
      // 创建工作表
      const ws = XLSX.utils.aoa_to_sheet(worksheetData);
      
      // 设置列宽
      const colWidths = [
        { wch: 25 }, // ID
        { wch: 15 }, // 客户姓名
        { wch: 25 }, // 公司名称_EN
        { wch: 25 }, // 公司名称_CN
        { wch: 15 }, // 电话
        { wch: 25 }, // 邮箱
        { wch: 15 }, // 国家
        { wch: 30 }, // 地址
        { wch: 10 }, // 信用等级
        { wch: 15 }, // 税号
        { wch: 10 }, // 货币
        { wch: 10 }, // 语言
        { wch: 30 }, // 备注
        { wch: 20 }, // 创建时间
        { wch: 20 }  // 更新时间
      ];
      ws["!cols"] = colWidths;

      // 将工作表添加到工作簿
      XLSX.utils.book_append_sheet(wb, ws, "客户数据");

      // 导出文件
      XLSX.writeFile(wb, "客户数据.xlsx");
      
      toast({
        title: "导出成功",
        description: `客户数据已导出为Excel文件，共${exportData.length}条记录`
      });
    } catch (error) {
      console.error("导出客户数据时出错:", error);
      toast({
        title: "导出失败",
        description: "导出客户数据时发生错误",
        variant: "destructive"
      });
    }
  };

  // 处理文件上传
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 重置文件输入
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    // 检查文件类型
    if (!file.name.endsWith(".xlsx") && !file.name.endsWith(".xls")) {
      toast({
        title: "错误",
        description: "请上传Excel文件 (.xlsx 或 .xls)",
        variant: "destructive"
      });
      return;
    }

    try {
      // 读取Excel文件
      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const data = new Uint8Array(event.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: "array" });
          
          // 获取第一个工作表
          const worksheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[worksheetName];
          
          // 转换为JSON
          const jsonData: any[] = XLSX.utils.sheet_to_json(worksheet);
          
          // 发送到服务器导入
          const response = await fetch("/api/customers/import", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ customers: jsonData }),
          });

          const result = await response.json();

          if (response.ok) {
            toast({
              title: "导入成功",
              description: `成功导入 ${result.importedCount} 个客户`
            });
            fetchCustomers(); // 刷新数据
          } else {
            toast({
              title: "导入失败",
              description: result.error || "导入过程中发生错误",
              variant: "destructive"
            });
          }
        } catch (error) {
          console.error("解析Excel文件时出错:", error);
          toast({
            title: "错误",
            description: "解析Excel文件时发生错误",
            variant: "destructive"
          });
        }
      };
      reader.readAsArrayBuffer(file);
    } catch (error) {
      console.error("处理文件时出错:", error);
      toast({
        title: "错误",
        description: "处理文件时发生错误",
        variant: "destructive"
      });
    }
  };

  if (loading && customers.length === 0) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">客户管理</h1>
            <p className="text-muted-foreground">管理外贸客户信息</p>
          </div>
          <div className="flex space-x-2">
            {/* 添加重复客户检测按钮 */}
            <Button 
              variant="outline" 
              onClick={findDuplicateCustomers}
              disabled={loading}
            >
              <AlertTriangle className="h-4 w-4 mr-2" />
              检测重复
            </Button>
            <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
              <Upload className="h-4 w-4 mr-2" />
              导入
            </Button>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept=".xlsx,.xls" 
              onChange={(e) => handleFileUpload(e)}
            />
            <Button variant="outline" onClick={handleExport}>
              <Download className="h-4 w-4 mr-2" />
              导出
            </Button>
            <Dialog>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  新增客户
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                  <DialogTitle>新增客户</DialogTitle>
                  <DialogDescription>添加新的外贸客户信息</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="customer-name">客户姓名</Label>
                    <Input id="customer-name" placeholder="输入客户姓名" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="company-en">公司名称 (English)</Label>
                    <Input id="company-en" placeholder="输入公司英文名称" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="company-cn">公司名称 (中文)</Label>
                    <Input id="company-cn" placeholder="输入公司中文名称" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="customer-phone">电话</Label>
                      <Input id="customer-phone" placeholder="输入电话号码" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="customer-email">邮箱</Label>
                      <Input id="customer-email" placeholder="输入邮箱地址" type="email" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="customer-country">国家</Label>
                      <Input id="customer-country" placeholder="输入国家" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="customer-credit">信用等级</Label>
                      <Select>
                        <SelectTrigger id="customer-credit">
                          <SelectValue placeholder="选择信用等级" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="AA">AA (最高)</SelectItem>
                          <SelectItem value="A">A (高)</SelectItem>
                          <SelectItem value="B">B (中)</SelectItem>
                          <SelectItem value="C">C (低)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="customer-currency">货币</Label>
                      <Select>
                        <SelectTrigger id="customer-currency">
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
                      <Label htmlFor="customer-language">语言</Label>
                      <Input id="customer-language" placeholder="输入语言代码" defaultValue="en" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="customer-address">地址</Label>
                    <Textarea id="customer-address" placeholder="输入详细地址" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="customer-notes">备注</Label>
                    <Textarea id="customer-notes" placeholder="输入备注信息" />
                  </div>
                </div>
                <DialogFooter>
                  <Button 
                    type="submit" 
                    onClick={async () => {
                      // 获取表单数据
                      const name = (document.getElementById('customer-name') as HTMLInputElement)?.value;
                      const company_en = (document.getElementById('company-en') as HTMLInputElement)?.value;
                      const company_cn = (document.getElementById('company-cn') as HTMLInputElement)?.value;
                      const phone = (document.getElementById('customer-phone') as HTMLInputElement)?.value;
                      const email = (document.getElementById('customer-email') as HTMLInputElement)?.value;
                      const country = (document.getElementById('customer-country') as HTMLInputElement)?.value;
                      const credit = (document.getElementById('customer-credit') as HTMLSelectElement)?.value;
                      const currency = (document.getElementById('customer-currency') as HTMLSelectElement)?.value;
                      const language = (document.getElementById('customer-language') as HTMLInputElement)?.value;
                      const address = (document.getElementById('customer-address') as HTMLTextAreaElement)?.value;
                      const notes = (document.getElementById('customer-notes') as HTMLTextAreaElement)?.value;

                      // 创建客户API调用
                      try {
                        const response = await fetch('/api/customers', {
                          method: 'POST',
                          headers: {
                            'Content-Type': 'application/json',
                          },
                          body: JSON.stringify({
                            name,
                            company_en,
                            company_cn,
                            phone,
                            email,
                            country,
                            creditLevel: credit,
                            currency,
                            language,
                            address,
                            notes,
                          }),
                        });

                        if (response.ok) {
                          const newCustomer = await response.json();
                          // 重新加载客户列表
                          setCustomers([newCustomer, ...customers]);
                          setAllCustomers([newCustomer, ...allCustomers]);
                          // 重置表单
                          if (document.getElementById('customer-name')) (document.getElementById('customer-name') as HTMLInputElement).value = '';
                          if (document.getElementById('company-en')) (document.getElementById('company-en') as HTMLInputElement).value = '';
                          if (document.getElementById('company-cn')) (document.getElementById('company-cn') as HTMLInputElement).value = '';
                          if (document.getElementById('customer-phone')) (document.getElementById('customer-phone') as HTMLInputElement).value = '';
                          if (document.getElementById('customer-email')) (document.getElementById('customer-email') as HTMLInputElement).value = '';
                          if (document.getElementById('customer-country')) (document.getElementById('customer-country') as HTMLInputElement).value = '';
                          if (document.getElementById('customer-address')) (document.getElementById('customer-address') as HTMLTextAreaElement).value = '';
                          if (document.getElementById('customer-notes')) (document.getElementById('customer-notes') as HTMLTextAreaElement).value = '';
                        } else {
                          console.error('创建客户失败');
                        }
                      } catch (error) {
                        console.error('创建客户时出错:', error);
                      }
                    }}
                  >
                    创建客户
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Customer Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">客户总数</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{allCustomers.length}</div>
              <p className="text-xs text-muted-foreground">已注册客户</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">高信用客户</CardTitle>
              <Globe className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{allCustomers.filter(c => c.creditLevel === 'AA' || c.creditLevel === 'A').length}</div>
              <p className="text-xs text-muted-foreground">AA/A 级别</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">订单总数</CardTitle>
              <Building className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{allCustomers.reduce((sum, c) => sum + c.orderCount, 0)}</div>
              <p className="text-xs text-muted-foreground">客户相关订单</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">待跟进</CardTitle>
              <Phone className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{allCustomers.filter(c => c.creditLevel === 'C').length}</div>
              <p className="text-xs text-muted-foreground">信用等级待提升</p>
            </CardContent>
          </Card>
        </div>

        {/* Customers Management */}
        <Card>
          <CardHeader>
            <CardTitle>客户列表</CardTitle>
            <CardDescription>管理外贸客户信息</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-4 mb-6">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="搜索客户..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              {loading && (
                <div className="flex items-center text-sm text-muted-foreground">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-muted-foreground mr-2" />
                  加载中...
                </div>
              )}
            </div>

            {/* Customers Table */}
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>客户</TableHead>
                  <TableHead>公司 (EN)</TableHead>
                  <TableHead>公司 (CN)</TableHead>
                  <TableHead>联系方式</TableHead>
                  <TableHead>国家</TableHead>
                  <TableHead>信用等级</TableHead>
                  <TableHead>订单数</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customers.map((customer) => (
                  <TableRow key={customer.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{customer.name}</p>
                        <p className="text-sm text-muted-foreground">{customer.email}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="font-medium">{customer.company_en}</p>
                    </TableCell>
                    <TableCell>
                      <p className="font-medium">{customer.company_cn}</p>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="flex items-center text-sm">
                          <Phone className="h-3 w-3 mr-1" />
                          {customer.phone}
                        </span>
                        <span className="flex items-center text-sm">
                          <Mail className="h-3 w-3 mr-1" />
                          {customer.email}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        <Globe className="h-3 w-3 mr-1" />
                        {customer.country}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={creditLevelColors[customer.creditLevel as keyof typeof creditLevelColors] || creditLevelColors.default}>
                        {customer.creditLevel}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{customer.orderCount}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">打开菜单</span>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => router.push(`/customers/${customer.id}`)}>
                            <Eye className="mr-2 h-4 w-4" />
                            查看详情
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => router.push(`/customers/${customer.id}`)}>
                            <Edit className="mr-2 h-4 w-4" />
                            编辑客户
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Mail className="mr-2 h-4 w-4" />
                            发送邮件
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Phone className="mr-2 h-4 w-4" />
                            拨打电话
                          </DropdownMenuItem>
                          <DropdownMenuItem>查看订单</DropdownMenuItem>
                          <DropdownMenuItem 
                            onClick={async () => {
                              if (confirm(`确定要删除客户 "${customer.name}" 吗？此操作不可撤销。`)) {
                                try {
                                  const response = await fetch(`/api/customers/${customer.id}`, {
                                    method: 'DELETE',
                                  });
                                  
                                  if (response.ok) {
                                    // 从列表中移除已删除的客户
                                    const updatedCustomers = customers.filter(c => c.id !== customer.id);
                                    const updatedAllCustomers = allCustomers.filter(c => c.id !== customer.id);
                                    setCustomers(updatedCustomers);
                                    setAllCustomers(updatedAllCustomers);
                                    
                                    toast({
                                      title: "删除成功",
                                      description: `客户 "${customer.name}" 已被删除`
                                    });
                                  } else {
                                    const errorData = await response.json();
                                    toast({
                                      title: "删除失败",
                                      description: errorData.error || "删除客户时发生错误",
                                      variant: "destructive"
                                    });
                                  }
                                } catch (error) {
                                  console.error('删除客户时出错:', error);
                                  toast({
                                    title: "删除失败",
                                    description: "删除客户时发生错误",
                                    variant: "destructive"
                                  });
                                }
                              }
                            }}
                            className="text-red-600 focus:text-red-600"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            删除客户
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>

                  </TableRow>
                ))}
                {customers.length === 0 && !loading && (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center text-muted-foreground">
                      暂无数据
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}