"use client";

import { useState, useEffect, use, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  AlertDialog, 
  AlertDialogAction, 
  AlertDialogCancel, 
  AlertDialogContent, 
  AlertDialogDescription, 
  AlertDialogFooter, 
  AlertDialogHeader, 
  AlertDialogTitle 
} from "@/components/ui/alert-dialog";
import { 
  Carousel, 
  CarouselContent, 
  CarouselItem, 
  CarouselNext, 
  CarouselPrevious 
} from "@/components/ui/carousel";
import { 
  Edit, 
  Upload, 
  Trash2, 
  Star, 
  StarOff, 
  ArrowLeft,
  Save,
  Image as ImageIcon
} from "lucide-react";
import { MainLayout } from "@/components/layout/main-layout";
import { CurrencyConverter } from "@/components/product/currency-converter";
import { PriceDisplay } from "@/components/product/price-display";
import { CostPriceType } from "@/types/trade";

// 定义产品类型
type Product = {
  id: string;
  name_en: string;
  name: string;
  category: string;
  categoryId: string | null;
  description_en: string;
  description: string;
  price: number; // CNY成本价
  costPriceType: CostPriceType; // 成本价类型
  unit: string;
  sku: string;
  images: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  weight?: number | null;
  volume?: number | null;
  hsCode?: string | null;
  specifications?: string | null;
  packagingInfo?: string | null;
  certifications: string[];
};

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editedProduct, setEditedProduct] = useState<Partial<Product> | null>(null);
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<FileList | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [imageToDelete, setImageToDelete] = useState<number | null>(null);
  const [categories, setCategories] = useState<{ id: string; name: string; name_en?: string | null }[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);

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

  // 获取产品详情
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/products/${resolvedParams.id}`);
        const data = await response.json();
        
        if (response.ok) {
          setProduct(data);
          setEditedProduct(data);
        } else {
          console.error("获取产品详情失败:", data.error);
        }
      } catch (error) {
        console.error("获取产品详情时出错:", error);
      } finally {
        setLoading(false);
      }
    };

    if (resolvedParams.id) {
      fetchProduct();
    }
  }, [resolvedParams.id]);

  // 处理表单输入变化
  const handleInputChange = (field: keyof Product, value: string | number | boolean | number[] | string[] | null) => {
    setEditedProduct(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // 保存产品信息
  const handleSave = async () => {
    if (!editedProduct) return;

    try {
      const response = await fetch(`/api/products/${resolvedParams.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...editedProduct,
          unitPrice: editedProduct.price !== undefined ? editedProduct.price : product?.price, // 成本价始终以CNY存储
          costPriceType: editedProduct.costPriceType !== undefined ? editedProduct.costPriceType : product?.costPriceType
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setProduct(data);
        setIsEditing(false);
      } else {
        console.error("更新产品失败:", data.error);
      }
    } catch (error) {
      console.error("更新产品时出错:", error);
    }
  };

  // 处理文件选择
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setSelectedFiles(e.target.files);
      // 直接上传文件，无需弹窗
      uploadFiles(e.target.files);
    }
  };

  // 上传图片
  const uploadFiles = async (files: FileList) => {
    if (!files || !product) return;

    try {
      const formData = new FormData();
      for (let i = 0; i < files.length; i++) {
        formData.append('images', files[i]);
      }

      const response = await fetch(`/api/products/${resolvedParams.id}/images`, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        setProduct(prev => prev ? { ...prev, images: data.images } : null);
        setEditedProduct(prev => prev ? { ...prev, images: data.images } : null);
        setSelectedFiles(null);
      } else {
        console.error("上传图片失败:", data.error);
      }
    } catch (error) {
      console.error("上传图片时出错:", error);
    }
  };

  // 删除产品
  const handleDelete = async () => {
    try {
      const response = await fetch(`/api/products/${resolvedParams.id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        router.push('/products');
      } else {
        const data = await response.json();
        console.error("删除产品失败:", data.error);
      }
    } catch (error) {
      console.error("删除产品时出错:", error);
    }
  };

  // 删除图片
  const handleDeleteImage = async (index: number) => {
    if (!product) return;

    try {
      const response = await fetch(`/api/products/${resolvedParams.id}/images?index=${index}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (response.ok) {
        setProduct(prev => prev ? { ...prev, images: data.images } : null);
        setEditedProduct(prev => prev ? { ...prev, images: data.images } : null);
        setImageToDelete(null);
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
        <div className="container mx-auto py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
            <div className="h-64 bg-gray-200 rounded"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="h-96 bg-gray-200 rounded"></div>
              <div className="h-96 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!product) {
    return (
      <MainLayout>
        <div className="container mx-auto py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900">产品未找到</h1>
            <p className="mt-2 text-gray-600">抱歉，找不到您要查看的产品。</p>
            <Button 
              className="mt-4" 
              onClick={() => router.push('/products')}
            >
              返回产品列表
            </Button>
          </div>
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
              <h1 className="text-3xl font-bold">
                {isEditing ? "编辑产品" : "产品详情"}
              </h1>
              <p className="text-muted-foreground">
                {isEditing ? "修改产品信息" : "查看和管理产品详情"}
              </p>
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
              <>
                <Button variant="outline" onClick={() => router.push(`/products`)}>
                  返回列表
                </Button>
                <Button onClick={() => setIsEditing(true)}>
                  <Edit className="h-4 w-4 mr-2" />
                  编辑
                </Button>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 左侧：产品图片 */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>产品图片</CardTitle>
                <CardDescription>产品展示图片</CardDescription>
              </CardHeader>
              <CardContent>
                {product.images && product.images.length > 0 ? (
                  <div className="space-y-4">
                    <Carousel className="w-full">
                      <CarouselContent>
                        {product.images.map((image, index) => (
                          <CarouselItem key={index}>
                            <div className="relative group">
                              <img 
                                src={image} 
                                alt={`产品图片 ${index + 1}`} 
                                className="w-full h-64 object-contain rounded-lg border"
                              />
                              {isEditing && (
                                <Button
                                  variant="destructive"
                                  size="icon"
                                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                                  onClick={() => setImageToDelete(index)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              )}
                            </div>
                          </CarouselItem>
                        ))}
                      </CarouselContent>
                      <CarouselPrevious />
                      <CarouselNext />
                    </Carousel>
                    <div className="text-sm text-muted-foreground text-center">
                      {product.images.length} 张图片
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-64 border-2 border-dashed rounded-lg">
                    <ImageIcon className="h-12 w-12 text-muted-foreground mb-2" />
                    <p className="text-muted-foreground">暂无产品图片</p>
                  </div>
                )}
                
                {isEditing && (
                  <Button 
                    className="w-full mt-4" 
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    上传图片
                  </Button>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handleFileChange}
                />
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
                {isEditing ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">中文名称 *</Label>
                      <Input
                        id="name"
                        value={editedProduct?.name || ""}
                        onChange={(e) => handleInputChange("name", e.target.value)}
                        placeholder="输入产品中文名称"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="name_en">英文名称</Label>
                      <Input
                        id="name_en"
                        value={editedProduct?.name_en || ""}
                        onChange={(e) => handleInputChange("name_en", e.target.value)}
                        placeholder="输入产品英文名称"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>中文名称</Label>
                      <div className="text-lg font-medium">{product.name}</div>
                    </div>
                    <div className="space-y-2">
                      <Label>英文名称</Label>
                      <div className="text-lg font-medium">{product.name_en}</div>
                    </div>
                  </div>
                )}
                
                {isEditing ? (
                  <div className="space-y-2">
                    <Label htmlFor="sku">SKU *</Label>
                    <Input
                      id="sku"
                      value={editedProduct?.sku || ""}
                      onChange={(e) => handleInputChange("sku", e.target.value)}
                      placeholder="输入产品SKU（唯一标识符）"
                      readOnly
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
                ) : (
                  <div className="space-y-2">
                    <Label>SKU</Label>
                    <div className="text-lg font-medium">{product.sku}</div>
                  </div>
                )}
                
                {isEditing ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="category">类别</Label>
                      <Select 
                        value={editedProduct?.categoryId || ""} 
                        onValueChange={(value) => handleInputChange("categoryId", value)}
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
                        value={editedProduct?.unit || "PCS"} 
                        onValueChange={(value) => handleInputChange("unit", value)}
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
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>类别</Label>
                      <div className="text-lg font-medium">{product.category}</div>
                    </div>
                    <div className="space-y-2">
                      <Label>单位</Label>
                      <div className="text-lg font-medium">{product.unit}</div>
                    </div>
                  </div>
                )}
                
                {isEditing ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="price">成本价 (CNY)</Label>
                      <Input
                        id="price"
                        type="number"
                        step="1"
                        min="0"
                        value={editedProduct?.price !== undefined ? editedProduct.price : product.price}
                        onChange={(e) => {
                          const value = e.target.value;
                          // 允许空值
                          if (value === '') {
                            handleInputChange("price", 0);
                          } else {
                            // 检查是否为有效数字且非负
                            const numValue = parseFloat(value);
                            if (!isNaN(numValue) && numValue >= 0) {
                              handleInputChange("price", numValue);
                            }
                          }
                        }}
                        onBlur={(e) => {
                          // 失去焦点时格式化数值
                          const value = e.target.value;
                          if (value !== '') {
                            const numValue = parseFloat(value);
                            if (!isNaN(numValue) && numValue >= 0) {
                              handleInputChange("price", parseFloat(numValue.toFixed(2)));
                            } else {
                              handleInputChange("price", 0);
                            }
                          }
                        }}
                        placeholder="输入成本价"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="costPriceType">价格类型</Label>
                      <Select 
                        value={editedProduct?.costPriceType || product.costPriceType || CostPriceType.EXCLUDE_TAX} 
                        onValueChange={(value) => handleInputChange("costPriceType", value as CostPriceType)}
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
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label>成本价</Label>
                      <div className="text-lg font-medium">
                        ¥{product.price?.toFixed(2) || '0.00'}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>价格类型</Label>
                      <div className="text-lg font-medium">
                        {product.costPriceType === CostPriceType.INCLUDE_TAX ? '含税价' : '不含税价'}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>货币</Label>
                      <div className="text-lg font-medium">CNY</div>
                    </div>
                  </div>
                )}
                
                {isEditing ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="weight">重量 (kg)</Label>
                      <Input
                        id="weight"
                        type="number"
                        step="0.001"
                        min="0"
                        value={editedProduct?.weight !== undefined ? (editedProduct.weight || '') : (product.weight || '')}
                        onChange={(e) => {
                          const value = e.target.value;
                          // 允许空值
                          if (value === '') {
                            handleInputChange("weight", null);
                          } else {
                            // 检查是否为有效数字且非负
                            const numValue = parseFloat(value);
                            if (!isNaN(numValue) && numValue >= 0) {
                              handleInputChange("weight", numValue);
                            }
                          }
                        }}
                        onBlur={(e) => {
                          // 失去焦点时格式化数值
                          const value = e.target.value;
                          if (value !== '') {
                            const numValue = parseFloat(value);
                            if (!isNaN(numValue) && numValue >= 0) {
                              handleInputChange("weight", parseFloat(numValue.toFixed(3)));
                            } else {
                              handleInputChange("weight", null);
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
                        value={editedProduct?.volume !== undefined ? (editedProduct.volume || '') : (product.volume || '')}
                        onChange={(e) => {
                          const value = e.target.value;
                          // 允许空值
                          if (value === '') {
                            handleInputChange("volume", null);
                          } else {
                            // 检查是否为有效数字且非负
                            const numValue = parseFloat(value);
                            if (!isNaN(numValue) && numValue >= 0) {
                              handleInputChange("volume", numValue);
                            }
                          }
                        }}
                        onBlur={(e) => {
                          // 失去焦点时格式化数值
                          const value = e.target.value;
                          if (value !== '') {
                            const numValue = parseFloat(value);
                            if (!isNaN(numValue) && numValue >= 0) {
                              handleInputChange("volume", parseFloat(numValue.toFixed(3)));
                            } else {
                              handleInputChange("volume", null);
                            }
                          }
                        }}
                        placeholder="输入产品体积"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>重量</Label>
                      <div className="text-lg font-medium">
                        {product.weight ? `${product.weight.toFixed(3)} kg` : '未设置'}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>体积</Label>
                      <div className="text-lg font-medium">
                        {product.volume ? `${product.volume.toFixed(3)} m³` : '未设置'}
                      </div>
                    </div>
                  </div>
                )}
                
                {isEditing ? (
                  <div className="space-y-2">
                    <Label htmlFor="hsCode">HS编码</Label>
                    <Input
                      id="hsCode"
                      value={editedProduct?.hsCode !== undefined ? (editedProduct.hsCode || '') : (product.hsCode || '')}
                      onChange={(e) => handleInputChange("hsCode", e.target.value || null)}
                      placeholder="输入HS编码"
                    />
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Label>HS编码</Label>
                    <div className="text-lg font-medium">
                      {product.hsCode || '未设置'}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>价格信息</CardTitle>
                <CardDescription>查看不同货币的销售价</CardDescription>
              </CardHeader>
              <CardContent>
                <CurrencyConverter 
                  costPrice={editedProduct?.price !== undefined ? editedProduct.price : product.price || 0} 
                  onSalesPriceChange={() => {}} 
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>详细信息</CardTitle>
                <CardDescription>产品的详细规格和包装信息</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {isEditing ? (
                  <div className="space-y-2">
                    <Label htmlFor="specifications">规格</Label>
                    <Textarea
                      id="specifications"
                      value={editedProduct?.specifications !== undefined ? (editedProduct.specifications || '') : (product.specifications || '')}
                      onChange={(e) => handleInputChange("specifications", e.target.value || null)}
                      placeholder="输入产品规格信息"
                      rows={3}
                    />
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Label>规格</Label>
                    <div className="text-lg font-medium whitespace-pre-wrap">
                      {product.specifications || '未设置'}
                    </div>
                  </div>
                )}
                
                {isEditing ? (
                  <div className="space-y-2">
                    <Label htmlFor="packagingInfo">包装信息</Label>
                    <Textarea
                      id="packagingInfo"
                      value={editedProduct?.packagingInfo !== undefined ? (editedProduct.packagingInfo || '') : (product.packagingInfo || '')}
                      onChange={(e) => handleInputChange("packagingInfo", e.target.value || null)}
                      placeholder="输入产品包装信息"
                      rows={3}
                    />
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Label>包装信息</Label>
                    <div className="text-lg font-medium whitespace-pre-wrap">
                      {product.packagingInfo || '未设置'}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>详细描述</CardTitle>
                <CardDescription>产品的详细信息</CardDescription>
              </CardHeader>
              <CardContent>
                {isEditing ? (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="description">中文描述</Label>
                      <Textarea
                        id="description"
                        value={editedProduct?.description || ""}
                        onChange={(e) => handleInputChange("description", e.target.value)}
                        placeholder="输入产品中文描述"
                        rows={3}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="description_en">英文描述</Label>
                      <Textarea
                        id="description_en"
                        value={editedProduct?.description_en || ""}
                        onChange={(e) => handleInputChange("description_en", e.target.value)}
                        placeholder="输入产品英文描述"
                        rows={4}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>中文描述</Label>
                      <div className="text-lg font-medium whitespace-pre-wrap">
                        {product.description || '未设置'}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>英文描述</Label>
                      <div className="text-lg font-medium whitespace-pre-wrap">
                        {product.description_en || '未设置'}
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* 删除确认对话框 */}
        <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>确认删除产品</AlertDialogTitle>
              <AlertDialogDescription>
                您确定要删除这个产品吗？此操作不可撤销。
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>取消</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">
                确认删除
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* 删除图片确认对话框 */}
        <AlertDialog open={imageToDelete !== null} onOpenChange={(open) => !open && setImageToDelete(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>确认删除图片</AlertDialogTitle>
              <AlertDialogDescription>
                您确定要删除这张图片吗？此操作不可撤销。
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>取消</AlertDialogCancel>
              <AlertDialogAction 
                onClick={() => imageToDelete !== null && handleDeleteImage(imageToDelete)} 
                className="bg-destructive hover:bg-destructive/90"
              >
                确认删除
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </MainLayout>
  );
}