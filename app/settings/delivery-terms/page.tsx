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

type DeliveryTerm = {
  id: string;
  name: string;
  name_en: string | null;
  description: string;
  description_en: string | null;
  isActive: boolean;
};

export default function DeliveryTermsManagementPage() {
  const router = useRouter();
  const [deliveryTerms, setDeliveryTerms] = useState<DeliveryTerm[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [currentDeliveryTerm, setCurrentDeliveryTerm] = useState<DeliveryTerm | null>(null);
  const [loading, setLoading] = useState(true);

  // Form state
  const [name, setName] = useState("");
  const [name_en, setNameEn] = useState("");
  const [description, setDescription] = useState("");
  const [description_en, setDescriptionEn] = useState("");
  const [isActive, setIsActive] = useState(true);

  // Fetch delivery terms from API
  useEffect(() => {
    const fetchDeliveryTerms = async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/delivery-terms");
        const data = await response.json();
        setDeliveryTerms(data.deliveryTerms || []);
      } catch (error) {
        console.error("获取交货条件时出错:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDeliveryTerms();
  }, []);

  const handleCreateDeliveryTerm = () => {
    setCurrentDeliveryTerm(null);
    setName("");
    setNameEn("");
    setDescription("");
    setDescriptionEn("");
    setIsActive(true);
    setIsDialogOpen(true);
  };

  const handleEditDeliveryTerm = (deliveryTerm: DeliveryTerm) => {
    setCurrentDeliveryTerm(deliveryTerm);
    setName(deliveryTerm.name);
    setNameEn(deliveryTerm.name_en || "");
    setDescription(deliveryTerm.description);
    setDescriptionEn(deliveryTerm.description_en || "");
    setIsActive(deliveryTerm.isActive);
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const method = currentDeliveryTerm ? "PUT" : "POST";
      const url = currentDeliveryTerm 
        ? `/api/delivery-terms?id=${currentDeliveryTerm.id}` 
        : "/api/delivery-terms";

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
        const updatedDeliveryTerm = await response.json();
        
        if (currentDeliveryTerm) {
          // Update existing
          setDeliveryTerms(deliveryTerms.map(term => 
            term.id === currentDeliveryTerm.id ? updatedDeliveryTerm : term
          ));
        } else {
          // Add new
          setDeliveryTerms([...deliveryTerms, updatedDeliveryTerm]);
        }
        
        setIsDialogOpen(false);
      } else {
        console.error("保存交货条件失败");
      }
    } catch (error) {
      console.error("保存交货条件时出错:", error);
    }
  };

  const handleDeleteDeliveryTerm = async (id: string) => {
    if (!confirm("确定要删除这个交货条件吗？")) return;

    try {
      const response = await fetch(`/api/delivery-terms?id=${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setDeliveryTerms(deliveryTerms.filter(term => term.id !== id));
      } else {
        const errorData = await response.json();
        alert(errorData.error || "删除交货条件失败");
      }
    } catch (error) {
      console.error("删除交货条件时出错:", error);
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
              <h1 className="text-3xl font-bold">交货条件管理</h1>
              <p className="text-muted-foreground">
                管理报价和订单中使用的交货条件
              </p>
            </div>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={handleCreateDeliveryTerm}>
                <Plus className="mr-2 h-4 w-4" />
                添加交货条件
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>
                  {currentDeliveryTerm ? "编辑交货条件" : "添加交货条件"}
                </DialogTitle>
                <DialogDescription>
                  {currentDeliveryTerm 
                    ? "修改现有交货条件的信息" 
                    : "创建一个新的交货条件"}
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
                        placeholder="例如: 30天内交货"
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
                        placeholder="例如: Delivery within 30 days"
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
                        placeholder="详细描述交货条件..."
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
                    {currentDeliveryTerm ? "更新" : "创建"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>交货条件列表</CardTitle>
            <CardDescription>
              {deliveryTerms.length} 个交货条件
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
                {deliveryTerms.map((term) => (
                  <TableRow key={term.id}>
                    <TableCell className="font-medium">{term.name}</TableCell>
                    <TableCell>{term.name_en || '-'}</TableCell>
                    <TableCell>{term.description}</TableCell>
                    <TableCell>{term.description_en || '-'}</TableCell>
                    <TableCell>
                      {term.isActive ? (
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
                          onClick={() => handleEditDeliveryTerm(term)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteDeliveryTerm(term.id)}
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