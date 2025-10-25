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
  DialogTrigger,
  DialogFooter,
  DialogClose
} from "@/components/ui/dialog";
import { 
  Input 
} from "@/components/ui/input";
import { 
  Textarea
} from "@/components/ui/textarea";
import { 
  Switch
} from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { MainLayout } from "@/components/layout/main-layout";
import { Plus, Edit, Trash2, ArrowLeft } from "lucide-react";

type ShippingMethod = {
  id: string;
  name: string;
  name_en: string | null;
  description: string;
  description_en: string | null;
  isActive: boolean;
};

export default function ShippingMethodsManagementPage() {
  const router = useRouter();
  const [shippingMethods, setShippingMethods] = useState<ShippingMethod[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [currentShippingMethod, setCurrentShippingMethod] = useState<ShippingMethod | null>(null);
  const [loading, setLoading] = useState(true);

  // Form state
  const [name, setName] = useState("");
  const [name_en, setNameEn] = useState("");
  const [description, setDescription] = useState("");
  const [description_en, setDescriptionEn] = useState("");
  const [isActive, setIsActive] = useState(true);

  // Fetch shipping methods from API
  useEffect(() => {
    const fetchShippingMethods = async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/shipping-methods");
        const data = await response.json();
        setShippingMethods(data.shippingMethods || []);
      } catch (error) {
        console.error("获取运输方式时出错:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchShippingMethods();
  }, []);

  const handleCreateShippingMethod = () => {
    setCurrentShippingMethod(null);
    setName("");
    setNameEn("");
    setDescription("");
    setDescriptionEn("");
    setIsActive(true);
    setIsDialogOpen(true);
  };

  const handleEditShippingMethod = (shippingMethod: ShippingMethod) => {
    setCurrentShippingMethod(shippingMethod);
    setName(shippingMethod.name);
    setNameEn(shippingMethod.name_en || "");
    setDescription(shippingMethod.description);
    setDescriptionEn(shippingMethod.description_en || "");
    setIsActive(shippingMethod.isActive);
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const method = currentShippingMethod ? "PUT" : "POST";
      const url = currentShippingMethod 
        ? `/api/shipping-methods?id=${currentShippingMethod.id}` 
        : "/api/shipping-methods";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          name_en,
          description,
          description_en,
          isActive,
        }),
      });

      if (response.ok) {
        const updatedShippingMethod = await response.json();
        
        if (currentShippingMethod) {
          // Update existing
          setShippingMethods(shippingMethods.map(method => 
            method.id === currentShippingMethod.id ? updatedShippingMethod : method
          ));
        } else {
          // Add new
          setShippingMethods([...shippingMethods, updatedShippingMethod]);
        }
        
        setIsDialogOpen(false);
      } else {
        console.error("保存运输方式失败");
      }
    } catch (error) {
      console.error("保存运输方式时出错:", error);
    }
  };

  const handleDeleteShippingMethod = async (id: string) => {
    if (!confirm("确定要删除这个运输方式吗？")) return;

    try {
      const response = await fetch(`/api/shipping-methods?id=${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setShippingMethods(shippingMethods.filter(method => method.id !== id));
      } else {
        const errorData = await response.json();
        alert(errorData.error || "删除运输方式失败");
      }
    } catch (error) {
      console.error("删除运输方式时出错:", error);
    }
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="container mx-auto py-6">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            <div className="h-96 bg-gray-200 rounded"></div>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="container mx-auto py-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <Button variant="outline" onClick={() => router.back()}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              返回
            </Button>
            <div>
              <h1 className="text-3xl font-bold">运输方式管理</h1>
              <p className="text-muted-foreground">
                管理报价和订单中使用的运输方式
              </p>
            </div>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={handleCreateShippingMethod}>
                <Plus className="mr-2 h-4 w-4" />
                添加运输方式
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>
                  {currentShippingMethod ? "编辑运输方式" : "添加运输方式"}
                </DialogTitle>
                <DialogDescription>
                  {currentShippingMethod 
                    ? "修改现有运输方式的信息" 
                    : "创建一个新的运输方式"}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit}>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">
                      名称 *
                    </Label>
                    <div className="col-span-3">
                      <Input
                        id="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="例如: 海运"
                        className="w-full"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name_en" className="text-right">
                      英文名称
                    </Label>
                    <div className="col-span-3">
                      <Input
                        id="name_en"
                        value={name_en}
                        onChange={(e) => setNameEn(e.target.value)}
                        placeholder="例如: Sea Freight"
                        className="w-full"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="description" className="text-right">
                      描述
                    </Label>
                    <div className="col-span-3">
                      <Textarea
                        id="description"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="详细描述运输方式..."
                        className="w-full"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="description_en" className="text-right">
                      英文描述
                    </Label>
                    <div className="col-span-3">
                      <Textarea
                        id="description_en"
                        value={description_en}
                        onChange={(e) => setDescriptionEn(e.target.value)}
                        placeholder="Description in English..."
                        className="w-full"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="isActive" className="text-right">
                      启用
                    </Label>
                    <div className="col-span-3">
                      <Switch
                        id="isActive"
                        checked={isActive}
                        onCheckedChange={setIsActive}
                      />
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button type="button" variant="outline">
                      取消
                    </Button>
                  </DialogClose>
                  <Button type="submit">
                    {currentShippingMethod ? "更新" : "创建"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>运输方式列表</CardTitle>
            <CardDescription>
              {shippingMethods.length} 个运输方式
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>名称</TableHead>
                  <TableHead>英文名称</TableHead>
                  <TableHead>描述</TableHead>
                  <TableHead>英文描述</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {shippingMethods.map((method) => (
                  <TableRow key={method.id}>
                    <TableCell className="font-medium">{method.name}</TableCell>
                    <TableCell>{method.name_en || '-'}</TableCell>
                    <TableCell>{method.description}</TableCell>
                    <TableCell>{method.description_en || '-'}</TableCell>
                    <TableCell>
                      {method.isActive ? (
                        <span className="text-green-600">启用</span>
                      ) : (
                        <span className="text-red-600">禁用</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditShippingMethod(method)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteShippingMethod(method.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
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