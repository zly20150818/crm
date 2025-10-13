"use client";

import { useState, useEffect, use, useRef } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Edit, ArrowLeft, Save, Mail, Phone, Upload, X } from "lucide-react";
import { MainLayout } from "@/components/layout/main-layout";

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

// 定义货币符号映射
const currencySymbols: Record<string, string> = {
  'USD': '$',
  'EUR': '€',
  'GBP': '£',
  'JPY': '¥',
  'CNY': '¥',
  'HKD': 'HK$',
  'SGD': 'S$',
  'CAD': 'CA$',
  'AUD': 'A$',
  'CHF': 'CHF',
  'NZD': 'NZ$',
  'KRW': '₩',
  'INR': '₹',
  'BRL': 'R$',
  'RUB': '₽',
};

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
  avatar?: string; // 新增字段
  companyLogo?: string; // 新增字段
};

const creditLevelColors = {
  AA: "bg-emerald-100 text-emerald-800",
  A: "bg-green-100 text-green-800",
  B: "bg-yellow-100 text-yellow-800",
  C: "bg-red-100 text-red-800",
  default: "bg-gray-100 text-gray-800",
};

export default function CustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const router = useRouter();
  const companyLogoInputRef = useRef<HTMLInputElement>(null);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editedCustomer, setEditedCustomer] = useState<Partial<Customer> | null>(null);

  // 获取客户详情
  useEffect(() => {
    const fetchCustomer = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/customers/${resolvedParams.id}`);
        const data = await response.json();
        
        if (response.ok) {
          setCustomer(data);
          setEditedCustomer(data);
        } else {
          console.error("获取客户详情失败:", data.error);
        }
      } catch (error) {
        console.error("获取客户详情时出错:", error);
      } finally {
        setLoading(false);
      }
    };

    if (resolvedParams.id) {
      fetchCustomer();
    }
  }, [resolvedParams.id]);

  // 处理表单输入变化
  const handleInputChange = (field: keyof Customer, value: string) => {
    setEditedCustomer(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // 保存客户信息
  const handleSave = async () => {
    if (!editedCustomer) return;

    try {
      const response = await fetch(`/api/customers/${resolvedParams.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editedCustomer),
      });

      const data = await response.json();

      if (response.ok) {
        setCustomer(data);
        setIsEditing(false);
      } else {
        console.error("更新客户失败:", data.error);
      }
    } catch (error) {
      console.error("更新客户时出错:", error);
    }
  };

  // 处理图片上传
  const handleImageUpload = async (file: File, imageType: 'companyLogo') => {
    if (!isEditing) return; // 只有在编辑状态下才能上传图片

    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('type', imageType);

      const response = await fetch(`/api/customers/${resolvedParams.id}/images`, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        // 更新本地状态
        setCustomer(prev => prev ? { ...prev, [imageType]: data.imageUrl } : null);
        setEditedCustomer(prev => prev ? { ...prev, [imageType]: data.imageUrl } : null);
      } else {
        console.error("上传图片失败:", data.error);
      }
    } catch (error) {
      console.error("上传图片时出错:", error);
    }
  };

  // 处理文件选择
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, imageType: 'companyLogo') => {
    const file = e.target.files?.[0];
    if (file) {
      handleImageUpload(file, imageType);
    }
    // 重置文件输入
    e.target.value = '';
  };

  // 删除图片
  const handleDeleteImage = async (imageType: 'companyLogo') => {
    if (!isEditing) return; // 只有在编辑状态下才能删除图片

    try {
      const response = await fetch(`/api/customers/${resolvedParams.id}/images`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ imageType }),
      });

      const data = await response.json();

      if (response.ok) {
        // 更新本地状态
        setCustomer(prev => prev ? { ...prev, [imageType]: undefined } : null);
        setEditedCustomer(prev => prev ? { ...prev, [imageType]: undefined } : null);
      } else {
        console.error("删除图片失败:", data.error);
      }
    } catch (error) {
      console.error("删除图片时出错:", error);
    }
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
        </div>
      </MainLayout>
    );
  }

  if (!customer) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-64">
          <p>未找到客户</p>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="outline" size="icon" onClick={() => router.back()}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold">{customer.name}</h1>
              <p className="text-muted-foreground">{customer.company_cn} / {customer.company_en}</p>
            </div>
          </div>
          <div className="flex space-x-2">
            {isEditing ? (
              <>
                <Button variant="outline" onClick={() => setIsEditing(false)}>
                  取消
                </Button>
                <Button onClick={handleSave}>
                  <Save className="h-4 w-4 mr-2" />
                  保存
                </Button>
              </>
            ) : (
              <Button onClick={() => setIsEditing(true)}>
                <Edit className="h-4 w-4 mr-2" />
                编辑
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 左侧：客户基本信息 */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>客户信息</CardTitle>
                <CardDescription>客户的基本信息</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* 只保留公司Logo */}
                <div className="flex flex-col items-center space-y-2">
                  <div className="relative">
                    {customer.companyLogo ? (
                      <img 
                        src={customer.companyLogo} 
                        alt="公司Logo" 
                        className="w-32 h-32 object-contain border-2 border-gray-200 bg-white p-2"
                      />
                    ) : (
                      <div className="bg-gray-200 border-2 border-dashed rounded-xl w-32 h-32 flex items-center justify-center">
                        <span className="text-gray-500 text-center px-2">公司Logo</span>
                      </div>
                    )}
                    {isEditing && (
                      <div className="absolute inset-0 bg-black bg-opacity-50 rounded-xl flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                        <Button 
                          size="sm" 
                          variant="secondary" 
                          onClick={() => companyLogoInputRef.current?.click()}
                        >
                          <Upload className="h-4 w-4" />
                        </Button>
                        {customer.companyLogo && (
                          <Button 
                            size="sm" 
                            variant="destructive" 
                            className="ml-2"
                            onClick={() => handleDeleteImage('companyLogo')}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                  <input
                    ref={companyLogoInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleFileChange(e, 'companyLogo')}
                  />
                  <p className="text-sm text-muted-foreground">公司Logo</p>
                </div>
                
                <div className="space-y-2">
                  <Label className="text-muted-foreground">信用等级</Label>
                  <Badge className={creditLevelColors[customer.creditLevel as keyof typeof creditLevelColors] || creditLevelColors.default}>
                    {customer.creditLevel}
                  </Badge>
                </div>
                
                <div className="space-y-2">
                  <Label className="text-muted-foreground">订单数</Label>
                  <p className="font-medium">{customer.orderCount}</p>
                </div>
                
                <div className="space-y-2">
                  <Label className="text-muted-foreground">创建时间</Label>
                  <p className="font-medium">
                    {new Date(customer.createdAt).toLocaleString('zh-CN')}
                  </p>
                </div>
                
                <div className="space-y-2">
                  <Label className="text-muted-foreground">更新时间</Label>
                  <p className="font-medium">
                    {new Date(customer.updatedAt).toLocaleString('zh-CN')}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* 右侧：详细信息 */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>联系信息</CardTitle>
                <CardDescription>客户的联系信息</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {isEditing ? (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="name">客户姓名 *</Label>
                        <Input
                          id="name"
                          value={editedCustomer?.name || ''}
                          onChange={(e) => handleInputChange('name', e.target.value)}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">邮箱 *</Label>
                        <Input
                          id="email"
                          type="email"
                          value={editedCustomer?.email || ''}
                          onChange={(e) => handleInputChange('email', e.target.value)}
                          required
                        />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="company_en">公司名称 (English)</Label>
                        <Input
                          id="company_en"
                          value={editedCustomer?.company_en || ''}
                          onChange={(e) => handleInputChange('company_en', e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="company_cn">公司名称 (中文)</Label>
                        <Input
                          id="company_cn"
                          value={editedCustomer?.company_cn || ''}
                          onChange={(e) => handleInputChange('company_cn', e.target.value)}
                        />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="phone">电话</Label>
                        <Input
                          id="phone"
                          value={editedCustomer?.phone || ''}
                          onChange={(e) => handleInputChange('phone', e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="country">国家</Label>
                        <Input
                          id="country"
                          value={editedCustomer?.country || ''}
                          onChange={(e) => handleInputChange('country', e.target.value)}
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="address">地址</Label>
                      <Textarea
                        id="address"
                        value={editedCustomer?.address || ''}
                        onChange={(e) => handleInputChange('address', e.target.value)}
                        rows={3}
                      />
                    </div>
                  </>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-muted-foreground">客户姓名</Label>
                      <p className="font-medium">{customer.name}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">邮箱</Label>
                      <p className="font-medium">{customer.email}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">公司名称 (English)</Label>
                      <p className="font-medium">{customer.company_en || '-'}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">公司名称 (中文)</Label>
                      <p className="font-medium">{customer.company_cn || '-'}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">电话</Label>
                      <p className="font-medium">{customer.phone || '-'}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">国家</Label>
                      <p className="font-medium">{customer.country || '-'}</p>
                    </div>
                    <div className="md:col-span-2">
                      <Label className="text-muted-foreground">地址</Label>
                      <p className="font-medium">{customer.address || '-'}</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>业务信息</CardTitle>
                <CardDescription>客户的业务相关信息</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {isEditing ? (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="creditLevel">信用等级</Label>
                        <Select 
                          value={editedCustomer?.creditLevel || 'C'} 
                          onValueChange={(value) => handleInputChange('creditLevel', value)}
                        >
                          <SelectTrigger id="creditLevel">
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
                      <div className="space-y-2">
                        <Label htmlFor="currency">货币</Label>
                        <Select
                          value={editedCustomer?.currency || 'USD'}
                          onValueChange={(value) => handleInputChange('currency', value)}
                        >
                          <SelectTrigger id="currency">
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
                        <Label htmlFor="taxId">税号</Label>
                        <Input
                          id="taxId"
                          value={editedCustomer?.taxId || ''}
                          onChange={(e) => handleInputChange('taxId', e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="language">语言</Label>
                        <Input
                          id="language"
                          value={editedCustomer?.language || 'en'}
                          onChange={(e) => handleInputChange('language', e.target.value)}
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="notes">备注</Label>
                      <Textarea
                        id="notes"
                        value={editedCustomer?.notes || ''}
                        onChange={(e) => handleInputChange('notes', e.target.value)}
                        rows={4}
                      />
                    </div>
                  </>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-muted-foreground">信用等级</Label>
                      <Badge className={creditLevelColors[customer.creditLevel as keyof typeof creditLevelColors] || creditLevelColors.default}>
                        {customer.creditLevel}
                      </Badge>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">货币</Label>
                      <p className="font-medium">
                        {currencySymbols[customer.currency] ? `${currencySymbols[customer.currency]} ${customer.currency}` : customer.currency}
                        {currencies.find(c => c.code === customer.currency)?.name ? ` - ${currencies.find(c => c.code === customer.currency)?.name}` : ''}
                      </p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">税号</Label>
                      <p className="font-medium">{customer.taxId || '-'}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">语言</Label>
                      <p className="font-medium">{customer.language}</p>
                    </div>
                    <div className="md:col-span-2">
                      <Label className="text-muted-foreground">备注</Label>
                      <p className="font-medium">{customer.notes || '-'}</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}