"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle 
} from "@/components/ui/dialog";
import { MainLayout } from "@/components/layout/main-layout";
import { ArrowLeft, Save, Upload, Image as ImageIcon } from "lucide-react";
import { CurrencyConverter } from "@/components/product/currency-converter";
import { CostPriceType } from "@/types/trade";

export default function CreateProductPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [categories, setCategories] = useState<{ id: string; name: string; name_en?: string | null }[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<FileList | null>(null);
  const [previewImages, setPreviewImages] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    name_en: "",
    name: "",
    sku: "",
    categoryId: "",
    description_en: "",
    description: "",
    unitPrice: "", // CNY成本价
    costPriceType: CostPriceType.EXCLUDE_TAX, // 新增：成本价类型
    unit: "PCS",
    isActive: "true",
    weight: "",        // 新增：重量
    volume: "",        // 新增：体积
    hsCode: "",        // 新增：HS编码
    specifications: "", // 新增：规格
    packagingInfo: "",  // 新增：包装信息
  });
  const [salesPrice, setSalesPrice] = useState<number | null>(null);

  // 获取产品类别数据
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoadingCategories(true);
        const response = await fetch('/api/products/categories');
        const data = await response.json();
        
        if (response.ok) {
          setCategories(data);
        } else {
          console.error("获取产品类别失败:", data.error);
        }
      } catch (error) {
        console.error("获取产品类别时出错:", error);
      } finally {
        setLoadingCategories(false);
      }
    };

    fetchCategories();
  }, []);

  // 处理表单输入变化
  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // 处理销售价变化
  const handleSalesPriceChange = (price: number, currency: string) => {
    setSalesPrice(price);
  };

  // 处理文件选择
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setSelectedFiles(e.target.files);
      
      // 生成预览图片
      const previews: string[] = [];
      for (let i = 0; i < e.target.files.length; i++) {
        previews.push(URL.createObjectURL(e.target.files[i]));
      }
      setPreviewImages(previews);
    }
  };

  // 移除预览图片
  const handleRemovePreview = (index: number) => {
    if (selectedFiles) {
      const newFiles = Array.from(selectedFiles);
      newFiles.splice(index, 1);
      
      const newDataTransfer = new DataTransfer();
      newFiles.forEach(file => newDataTransfer.items.add(file));
      
      if (fileInputRef.current) {
        fileInputRef.current.files = newDataTransfer.files;
        setSelectedFiles(newDataTransfer.files);
      }
      
      const newPreviews = [...previewImages];
      newPreviews.splice(index, 1);
      setPreviewImages(newPreviews);
    }
  };

  // 上传图片（在产品创建后调用）
  const uploadImages = async (productId: string) => {
    if (!selectedFiles) return;

    try {
      const formData = new FormData();
      for (let i = 0; i < selectedFiles.length; i++) {
        formData.append('images', selectedFiles[i]);
      }

      const response = await fetch(`/api/products/${productId}/images`, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        console.error("上传图片失败:", data.error);
      }
    } catch (error) {
      console.error("上传图片时出错:", error);
    }
  };

  // 提交表单
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name_en: formData.name_en,
          name: formData.name,
          sku: formData.sku,
          description_en: formData.description_en,
          description: formData.description,
          unitPrice: parseFloat(formData.unitPrice) || 0, // 成本价始终以CNY存储
          costPriceType: formData.costPriceType,
          unit: formData.unit,
          isActive: formData.isActive === "true",
          categoryId: formData.categoryId || undefined,
          weight: parseFloat(formData.weight) || undefined,
          volume: parseFloat(formData.volume) || undefined,
          hsCode: formData.hsCode || undefined,
          specifications: formData.specifications || undefined,
          packagingInfo: formData.packagingInfo || undefined,
        }),
      });

      if (response.ok) {
        const product = await response.json();
        
        // 如果有图片，上传图片
        if (selectedFiles && selectedFiles.length > 0) {
          await uploadImages(product.id);
        }
        
        // 创建成功后返回产品列表页面
        router.push('/products');
      } else {
        const errorData = await response.json();
        console.error('创建产品失败:', errorData.error);
      }
    } catch (error) {
      console.error('创建产品时出错:', error);
    }
  };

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
              <h1 className="text-3xl font-bold">新增产品</h1>
              <p className="text-muted-foreground">添加新的外贸产品</p>
            </div>
          </div>
          <Button onClick={handleSubmit}>
            <Save className="h-4 w-4 mr-2" />
            保存产品
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 左侧：产品图片 */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>产品图片</CardTitle>
                <CardDescription>上传产品展示图片</CardDescription>
              </CardHeader>
              <CardContent>
                {previewImages.length > 0 ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-3 gap-2">
                      {previewImages.map((preview, index) => (
                        <div key={index} className="relative group">
                          <img 
                            src={preview} 
                            alt={`预览图片 ${index + 1}`} 
                            className="w-full h-20 object-cover rounded cursor-pointer border-2 border-transparent"
                          />
                          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-200 rounded flex items-center justify-center space-x-2 opacity-0 group-hover:opacity-100">
                            <Button 
                              size="icon" 
                              variant="destructive" 
                              className="h-6 w-6"
                              onClick={() => handleRemovePreview(index)}
                            >
                              ×
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-64 border-2 border-dashed rounded-lg">
                    <ImageIcon className="h-12 w-12 text-muted-foreground mb-2" />
                    <p className="text-muted-foreground">暂无产品图片</p>
                  </div>
                )}
                
                <Button 
                  className="w-full mt-4" 
                  onClick={() => setIsUploadDialogOpen(true)}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  上传图片
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* 右侧：产品信息 */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>基本信息</CardTitle>
                <CardDescription>产品的基本属性</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">中文名称 *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      placeholder="输入产品中文名称"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="name_en">英文名称</Label>
                    <Input
                      id="name_en"
                      value={formData.name_en}
                      onChange={(e) => handleInputChange('name_en', e.target.value)}
                      placeholder="输入产品英文名称"
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="sku">SKU *</Label>
                  <Input
                    id="sku"
                    value={formData.sku}
                    onChange={(e) => handleInputChange('sku', e.target.value)}
                    placeholder="输入产品SKU（唯一标识符）"
                  />
                  <div className="text-sm text-muted-foreground space-y-1">
                    <p>SKU是产品的唯一标识符，用于库存管理和订单处理。</p>
                    <p className="font-medium">SKU必须唯一且不能为空：</p>
                    <ul className="list-disc list-inside ml-2 space-y-1">
                      <li>每个产品必须有唯一的SKU</li>
                      <li>SKU通常由字母、数字和短横线组成</li>
                      <li>例如：T-SHIRT-BLK-L、IPH14-RED-128G</li>
                    </ul>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="category">类别</Label>
                    <Select 
                      value={formData.categoryId} 
                      onValueChange={(value) => handleInputChange('categoryId', value)}
                      disabled={loadingCategories}
                    >
                      <SelectTrigger id="category">
                        <SelectValue placeholder={loadingCategories ? "加载类别中..." : "选择类别"} />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem key={category.id} value={category.id}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="unit">单位</Label>
                    <Select 
                      value={formData.unit} 
                      onValueChange={(value) => handleInputChange('unit', value)}
                    >
                      <SelectTrigger id="unit">
                        <SelectValue placeholder="选择单位" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="PCS">个 (PCS)</SelectItem>
                        <SelectItem value="SET">套 (SET)</SelectItem>
                        <SelectItem value="PAIR">对 (PAIR)</SelectItem>
                        <SelectItem value="DOZEN">打 (DOZEN)</SelectItem>
                        <SelectItem value="BOX">盒 (BOX)</SelectItem>
                        <SelectItem value="CARTON">箱 (CARTON)</SelectItem>
                        <SelectItem value="PACKAGE">包 (PACKAGE)</SelectItem>
                        <SelectItem value="ROLL">卷 (ROLL)</SelectItem>
                        <SelectItem value="METER">米 (METER)</SelectItem>
                        <SelectItem value="KILOGRAM">千克 (KILOGRAM)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="price">成本价 (CNY)</Label>
                    <Input
                      id="price"
                      type="number"
                      step="1"
                      min="0"
                      value={formData.unitPrice}
                      onChange={(e) => {
                        const value = e.target.value;
                        // 允许空值
                        if (value === '') {
                          handleInputChange('unitPrice', value);
                        } else {
                          // 检查是否为有效数字且非负
                          const numValue = parseFloat(value);
                          if (!isNaN(numValue) && numValue >= 0) {
                            handleInputChange('unitPrice', value);
                          }
                        }
                      }}
                      onBlur={(e) => {
                        // 失去焦点时格式化数值
                        const value = e.target.value;
                        if (value !== '') {
                          const numValue = parseFloat(value);
                          if (!isNaN(numValue) && numValue >= 0) {
                            handleInputChange('unitPrice', parseFloat(numValue.toFixed(2)).toString());
                          } else {
                            handleInputChange('unitPrice', '');
                          }
                        }
                      }}
                      placeholder="输入成本价"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="costPriceType">价格类型</Label>
                    <Select 
                      value={formData.costPriceType} 
                      onValueChange={(value) => handleInputChange('costPriceType', value)}
                    >
                      <SelectTrigger id="costPriceType">
                        <SelectValue placeholder="选择价格类型" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={CostPriceType.INCLUDE_TAX}>含税价</SelectItem>
                        <SelectItem value={CostPriceType.EXCLUDE_TAX}>不含税价</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="currency">货币</Label>
                    <Select 
                      value="CNY"
                      disabled
                    >
                      <SelectTrigger id="currency">
                        <SelectValue placeholder="CNY" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="CNY">人民币 (CNY)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="weight">重量 (kg)</Label>
                    <Input
                      id="weight"
                      type="number"
                      step="0.001"
                      min="0"
                      value={formData.weight}
                      onChange={(e) => {
                        const value = e.target.value;
                        // 允许空值
                        if (value === '') {
                          handleInputChange('weight', value);
                        } else {
                          // 检查是否为有效数字且非负
                          const numValue = parseFloat(value);
                          if (!isNaN(numValue) && numValue >= 0) {
                            handleInputChange('weight', value);
                          }
                        }
                      }}
                      onBlur={(e) => {
                        // 失去焦点时格式化数值
                        const value = e.target.value;
                        if (value !== '') {
                          const numValue = parseFloat(value);
                          if (!isNaN(numValue) && numValue >= 0) {
                            handleInputChange('weight', parseFloat(numValue.toFixed(3)).toString());
                          } else {
                            handleInputChange('weight', '');
                          }
                        }
                      }}
                      placeholder="输入产品重量"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="volume">体积 (m³)</Label>
                    <Input
                      id="volume"
                      type="number"
                      step="0.001"
                      min="0"
                      value={formData.volume}
                      onChange={(e) => {
                        const value = e.target.value;
                        // 允许空值
                        if (value === '') {
                          handleInputChange('volume', value);
                        } else {
                          // 检查是否为有效数字且非负
                          const numValue = parseFloat(value);
                          if (!isNaN(numValue) && numValue >= 0) {
                            handleInputChange('volume', value);
                          }
                        }
                      }}
                      onBlur={(e) => {
                        // 失去焦点时格式化数值
                        const value = e.target.value;
                        if (value !== '') {
                          const numValue = parseFloat(value);
                          if (!isNaN(numValue) && numValue >= 0) {
                            handleInputChange('volume', parseFloat(numValue.toFixed(3)).toString());
                          } else {
                            handleInputChange('volume', '');
                          }
                        }
                      }}
                      placeholder="输入产品体积"
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="hsCode">HS编码</Label>
                  <Input
                    id="hsCode"
                    value={formData.hsCode}
                    onChange={(e) => handleInputChange('hsCode', e.target.value)}
                    placeholder="输入HS编码"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>价格信息</CardTitle>
                <CardDescription>查看不同货币的销售价</CardDescription>
              </CardHeader>
              <CardContent>
                <CurrencyConverter 
                  costPrice={parseFloat(formData.unitPrice) || 0} 
                  onSalesPriceChange={handleSalesPriceChange} 
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>详细信息</CardTitle>
                <CardDescription>产品的详细规格和包装信息</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="specifications">规格</Label>
                  <Textarea
                    id="specifications"
                    value={formData.specifications}
                    onChange={(e) => handleInputChange('specifications', e.target.value)}
                    placeholder="输入产品规格信息"
                    rows={3}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="packagingInfo">包装信息</Label>
                  <Textarea
                    id="packagingInfo"
                    value={formData.packagingInfo}
                    onChange={(e) => handleInputChange('packagingInfo', e.target.value)}
                    placeholder="输入产品包装信息"
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>详细描述</CardTitle>
                <CardDescription>产品的详细信息</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="description">中文描述</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => handleInputChange('description', e.target.value)}
                      placeholder="输入产品中文描述"
                      rows={3}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description_en">英文描述</Label>
                    <Textarea
                      id="description_en"
                      value={formData.description_en}
                      onChange={(e) => handleInputChange('description_en', e.target.value)}
                      placeholder="输入产品英文描述"
                      rows={4}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* 上传图片对话框 */}
        <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>上传产品图片</DialogTitle>
              <DialogDescription>
                选择要上传的产品图片，支持多张图片上传
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="images">选择图片</Label>
                <Input
                  ref={fileInputRef}
                  id="images"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileChange}
                />
              </div>
              {selectedFiles && (
                <div className="text-sm text-muted-foreground">
                  已选择 {selectedFiles.length} 张图片
                </div>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsUploadDialogOpen(false)}>
                取消
              </Button>
              <Button onClick={() => setIsUploadDialogOpen(false)} disabled={!selectedFiles}>
                确定
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}