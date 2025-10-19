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
          unitPrice: editedProduct.price !== undefined ? editedProduct.price : product?.price // 成本价始终以CNY存储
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

  // 触发文件选择
  const triggerFileSelect = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  // 设置主图
  const handleSetMainImage = async (index: number) => {
    if (!product || !editedProduct || !editedProduct.images) return;

    try {
      const newImages = [...editedProduct.images];
      const [mainImage] = newImages.splice(index, 1);
      newImages.unshift(mainImage);

      const response = await fetch(`/api/products/${resolvedParams.id}/images`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ images: newImages }),
      });

      const data = await response.json();

      if (response.ok) {
        setProduct(prev => prev ? { ...prev, images: data.images } : null);
        setEditedProduct(prev => prev ? { ...prev, images: data.images } : null);
      } else {
        console.error("设置主图失败:", data.error);
        // 显示错误信息给用户
        alert("设置主图失败: " + data.error);
      }
    } catch (error) {
      console.error("设置主图时出错:", error);
      // 显示错误信息给用户
      alert("设置主图时出错，请重试");
    }
  };

  // 删除图片
  const handleDeleteImage = async () => {
    if (imageToDelete === null || !product || !editedProduct) return;

    // 验证图片索引是否有效
    if (!editedProduct.images || imageToDelete < 0 || imageToDelete >= editedProduct.images.length) {
      console.error("无效的图片索引:", { imageToDelete, imagesLength: editedProduct.images?.length });
      alert("无效的图片索引，请刷新页面后重试");
      setIsDeleteDialogOpen(false);
      setImageToDelete(null);
      return;
    }

    try {
      console.log('删除图片请求:', { productId: resolvedParams.id, imageIndex: imageToDelete });
      
      const response = await fetch(`/api/products/${resolvedParams.id}/images/${imageToDelete}`, {
        method: 'DELETE',
      });

      const data = await response.json();
      console.log('删除图片响应:', { status: response.status, data });

      if (response.ok) {
        // 更新状态前再次验证
        setProduct(prev => prev ? { ...prev, images: data.images } : null);
        setEditedProduct(prev => prev ? { ...prev, images: data.images } : null);
        setIsDeleteDialogOpen(false);
        setImageToDelete(null);
      } else {
        console.error("删除图片失败:", data.error);
        // 根据错误类型给出不同的提示
        if (response.status === 404) {
          alert("产品或图片未找到，请刷新页面后重试");
        } else if (response.status === 400) {
          alert("图片索引无效，请刷新页面后重试");
        } else {
          alert("删除图片失败: " + data.error);
        }
        // 关闭对话框并重置状态
        setIsDeleteDialogOpen(false);
        setImageToDelete(null);
      }
    } catch (error) {
      console.error("删除图片时出错:", error);
      alert("删除图片时出错，请重试");
      // 关闭对话框并重置状态
      setIsDeleteDialogOpen(false);
      setImageToDelete(null);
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

  if (!product) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-64">
          <p>未找到产品</p>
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
              <h1 className="text-3xl font-bold">{product.name}</h1>
              <p className="text-muted-foreground">{product.name_en}</p>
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
          {/* 左侧：产品图片 */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>产品图片</CardTitle>
                <CardDescription>产品展示图片</CardDescription>
              </CardHeader>
              <CardContent>
                {/* 隐藏的文件输入框 */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileChange}
                  className="hidden"
                />
                
                {product.images && product.images.length > 0 ? (
                  <div className="space-y-4">
                    <Carousel className="w-full">
                      <CarouselContent>
                        {product.images.map((image, index) => (
                          <CarouselItem key={index}>
                            <div className="relative">
                              <img 
                                src={image} 
                                alt={`产品图片 ${index + 1}`} 
                                className="w-full h-64 object-cover rounded-lg"
                              />
                              {index === 0 && (
                                <Badge className="absolute top-2 left-2">主图</Badge>
                              )}
                            </div>
                          </CarouselItem>
                        ))}
                      </CarouselContent>
                      {product.images.length > 1 && (
                        <>
                          <CarouselPrevious />
                          <CarouselNext />
                        </>
                      )}
                    </Carousel>
                    
                    <div className="grid grid-cols-3 gap-2">
                      {product.images.map((image, index) => (
                        <div key={index} className="relative group">
                          <img 
                            src={image} 
                            alt={`缩略图 ${index + 1}`} 
                            className={`w-full h-20 object-cover rounded cursor-pointer border-2 ${
                              index === 0 ? 'border-primary' : 'border-transparent'
                            }`}
                            onClick={() => {
                              // 点击缩略图切换主图
                              if (isEditing) {
                                handleSetMainImage(index);
                              }
                            }}
                          />
                          {index === 0 && (
                            <div className="absolute top-1 left-1 bg-primary text-primary-foreground text-xs px-1 rounded">
                              主
                            </div>
                          )}
                          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-200 rounded flex items-center justify-center space-x-2 opacity-0 group-hover:opacity-100">
                            {index !== 0 && (
                              <Button 
                                size="icon" 
                                variant="secondary" 
                                className="h-6 w-6"
                                onClick={() => handleSetMainImage(index)}
                              >
                                <Star className="h-3 w-3" />
                              </Button>
                            )}
                            <Button 
                              size="icon" 
                              variant="destructive" 
                              className="h-6 w-6"
                              onClick={() => {
                                setImageToDelete(index);
                                setIsDeleteDialogOpen(true);
                              }}
                            >
                              <Trash2 className="h-3 w-3" />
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
                  onClick={triggerFileSelect}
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
                {isEditing ? (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="name">中文名称</Label>
                        <Input
                          id="name"
                          value={editedProduct?.name || ''}
                          onChange={(e) => handleInputChange('name', e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="name_en">英文名称</Label>
                        <Input
                          id="name_en"
                          value={editedProduct?.name_en || ''}
                          onChange={(e) => handleInputChange('name_en', e.target.value)}
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="sku">SKU</Label>
                      <Input
                        id="sku"
                        value={editedProduct?.sku || ''}
                        onChange={(e) => handleInputChange('sku', e.target.value)}
                      />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="category">类别</Label>
                        <Select 
                          value={editedProduct?.categoryId || ''} 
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
                          value={editedProduct?.unit || ''} 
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
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="price">成本价 (CNY)</Label>
                        <Input
                          id="price"
                          type="number"
                          step="0.01"
                          min="0"
                          value={editedProduct?.price !== undefined ? editedProduct.price : ''}
                          onChange={(e) => {
                            const value = e.target.value;
                            // 允许空值
                            if (value === '') {
                              handleInputChange('price', null);
                            } else {
                              // 检查是否为有效数字且非负
                              const numValue = parseFloat(value);
                              if (!isNaN(numValue) && numValue >= 0) {
                                handleInputChange('price', numValue);
                              }
                            }
                          }}
                          onBlur={(e) => {
                            // 失去焦点时格式化数值
                            const value = e.target.value;
                            if (value !== '') {
                              const numValue = parseFloat(value);
                              if (!isNaN(numValue) && numValue >= 0) {
                                handleInputChange('price', parseFloat(numValue.toFixed(2)));
                              } else {
                                handleInputChange('price', null);
                              }
                            }
                          }}
                        />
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
                        <Label htmlFor="isActive">是否活跃</Label>
                        <Select 
                          value={editedProduct?.isActive !== undefined ? (editedProduct?.isActive ? "true" : "false") : "true"} 
                          onValueChange={(value) => handleInputChange('isActive', value === "true")}
                        >
                          <SelectTrigger id="isActive">
                            <SelectValue placeholder="选择状态" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="true">活跃</SelectItem>
                            <SelectItem value="false">不活跃</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    
                    {/* 新增字段 */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="weight">重量 (kg)</Label>
                        <Input
                          id="weight"
                          type="number"
                          step="0.001"
                          min="0"
                          value={editedProduct?.weight ?? ''}
                          onChange={(e) => {
                            const value = e.target.value;
                            // 允许空值
                            if (value === '') {
                              handleInputChange('weight', null);
                            } else {
                              // 检查是否为有效数字且非负
                              const numValue = parseFloat(value);
                              if (!isNaN(numValue) && numValue >= 0) {
                                handleInputChange('weight', numValue);
                              }
                            }
                          }}
                          onBlur={(e) => {
                            // 失去焦点时格式化数值
                            const value = e.target.value;
                            if (value !== '') {
                              const numValue = parseFloat(value);
                              if (!isNaN(numValue) && numValue >= 0) {
                                handleInputChange('weight', parseFloat(numValue.toFixed(3)));
                              } else {
                                handleInputChange('weight', null);
                              }
                            }
                          }}
                          placeholder="请输入产品重量"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="volume">体积 (m³)</Label>
                        <Input
                          id="volume"
                          type="number"
                          step="0.001"
                          min="0"
                          value={editedProduct?.volume ?? ''}
                          onChange={(e) => {
                            const value = e.target.value;
                            // 允许空值
                            if (value === '') {
                              handleInputChange('volume', null);
                            } else {
                              // 检查是否为有效数字且非负
                              const numValue = parseFloat(value);
                              if (!isNaN(numValue) && numValue >= 0) {
                                handleInputChange('volume', numValue);
                              }
                            }
                          }}
                          onBlur={(e) => {
                            // 失去焦点时格式化数值
                            const value = e.target.value;
                            if (value !== '') {
                              const numValue = parseFloat(value);
                              if (!isNaN(numValue) && numValue >= 0) {
                                handleInputChange('volume', parseFloat(numValue.toFixed(3)));
                              } else {
                                handleInputChange('volume', null);
                              }
                            }
                          }}
                          placeholder="请输入产品体积"
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="hsCode">HS编码</Label>
                      <Input
                        id="hsCode"
                        value={editedProduct?.hsCode ?? ''}
                        onChange={(e) => handleInputChange('hsCode', e.target.value)}
                        placeholder="请输入HS编码"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="specifications">规格</Label>
                      <Textarea
                        id="specifications"
                        value={editedProduct?.specifications ?? ''}
                        onChange={(e) => handleInputChange('specifications', e.target.value)}
                        rows={3}
                        placeholder="请输入产品规格信息"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="packagingInfo">包装信息</Label>
                      <Textarea
                        id="packagingInfo"
                        value={editedProduct?.packagingInfo ?? ''}
                        onChange={(e) => handleInputChange('packagingInfo', e.target.value)}
                        rows={3}
                        placeholder="请输入产品包装信息"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="certifications">认证信息</Label>
                      <Input
                        id="certifications"
                        value={editedProduct?.certifications?.join(', ') ?? ''}
                        onChange={(e) => handleInputChange('certifications', e.target.value.split(',').map(item => item.trim()).filter(item => item))}
                        placeholder="请输入认证信息，多个认证用逗号分隔"
                      />
                    </div>
                  </>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-muted-foreground">中文名称</Label>
                      <p className="font-medium">{product.name}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">英文名称</Label>
                      <p className="font-medium">{product.name_en}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">SKU</Label>
                      <p className="font-medium">{product.sku}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">类别</Label>
                      <p className="font-medium">{product.category}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">单位</Label>
                      <p className="font-medium">{product.unit}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">成本价</Label>
                      <p className="font-medium">¥{product.price?.toFixed(2)}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">货币</Label>
                      <p className="font-medium">CNY</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">状态</Label>
                      <p className="font-medium">{product.isActive ? '活跃' : '不活跃'}</p>
                    </div>
                    {/* 新增字段显示 */}
                    {product.weight !== null && product.weight !== undefined && (
                      <div>
                        <Label className="text-muted-foreground">重量</Label>
                        <p className="font-medium">{product.weight} kg</p>
                      </div>
                    )}
                    {product.volume !== null && product.volume !== undefined && (
                      <div>
                        <Label className="text-muted-foreground">体积</Label>
                        <p className="font-medium">{product.volume} m³</p>
                      </div>
                    )}
                    {product.hsCode && (
                      <div>
                        <Label className="text-muted-foreground">HS编码</Label>
                        <p className="font-medium">{product.hsCode}</p>
                      </div>
                    )}
                    {product.specifications && (
                      <div>
                        <Label className="text-muted-foreground">规格</Label>
                        <p className="font-medium">{product.specifications}</p>
                      </div>
                    )}
                    {product.packagingInfo && (
                      <div>
                        <Label className="text-muted-foreground">包装信息</Label>
                        <p className="font-medium">{product.packagingInfo}</p>
                      </div>
                    )}
                    {product.certifications && product.certifications.length > 0 && (
                      <div>
                        <Label className="text-muted-foreground">认证信息</Label>
                        <p className="font-medium">{product.certifications.join(', ')}</p>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>价格信息</CardTitle>
                <CardDescription>产品成本价和不同货币的销售价</CardDescription>
              </CardHeader>
              <CardContent>
                {isEditing ? (
                  <PriceDisplay costPrice={editedProduct?.price || 0} />
                ) : (
                  <PriceDisplay costPrice={product?.price || 0} />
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
                        value={editedProduct?.description || ''}
                        onChange={(e) => handleInputChange('description', e.target.value)}
                        rows={4}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="description_en">英文描述</Label>
                      <Textarea
                        id="description_en"
                        value={editedProduct?.description_en || ''}
                        onChange={(e) => handleInputChange('description_en', e.target.value)}
                        rows={4}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <Label className="text-muted-foreground">中文描述</Label>
                      <p className="mt-1">{product.description || '暂无描述'}</p>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">英文描述</Label>
                      <p className="mt-1">{product.description_en || '暂无描述'}</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* 删除图片确认对话框 */}
        <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>确认删除图片</AlertDialogTitle>
              <AlertDialogDescription>
                确定要删除这张图片吗？此操作无法撤销。
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>取消</AlertDialogCancel>
              <AlertDialogAction onClick={handleDeleteImage} className="bg-destructive hover:bg-destructive/90">
                删除
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </MainLayout>
  );
}