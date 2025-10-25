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

type PaymentTerm = {
  id: string;
  name: string;
  name_en: string | null;
  description: string;
  description_en: string | null;
  abbreviation: string | null;
  isActive: boolean;
};

export default function PaymentTermsManagementPage() {
  const router = useRouter();
  const [paymentTerms, setPaymentTerms] = useState<PaymentTerm[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [currentPaymentTerm, setCurrentPaymentTerm] = useState<PaymentTerm | null>(null);
  const [loading, setLoading] = useState(true);

  // Form state
  const [name, setName] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [description, setDescription] = useState("");
  const [descriptionEn, setDescriptionEn] = useState("");
  const [abbreviation, setAbbreviation] = useState("");
  const [isActive, setIsActive] = useState(true);

  // Fetch payment terms from API
  useEffect(() => {
    const fetchPaymentTerms = async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/payment-terms");
        const data = await response.json();
        setPaymentTerms(data.paymentTerms || []);
      } catch (error) {
        console.error("获取付款条件时出错:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPaymentTerms();
  }, []);

  const handleCreatePaymentTerm = () => {
    setCurrentPaymentTerm(null);
    setName("");
    setNameEn("");
    setDescription("");
    setDescriptionEn("");
    setAbbreviation("");
    setIsActive(true);
    setIsDialogOpen(true);
  };

  const handleEditPaymentTerm = (paymentTerm: PaymentTerm) => {
    setCurrentPaymentTerm(paymentTerm);
    setName(paymentTerm.name);
    setNameEn(paymentTerm.name_en || "");
    setDescription(paymentTerm.description);
    setDescriptionEn(paymentTerm.description_en || "");
    setAbbreviation(paymentTerm.abbreviation || "");
    setIsActive(paymentTerm.isActive);
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const method = currentPaymentTerm ? "PUT" : "POST";
      const url = currentPaymentTerm 
        ? `/api/payment-terms?id=${currentPaymentTerm.id}` 
        : "/api/payment-terms";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          name_en: nameEn,
          description,
          description_en: descriptionEn,
          abbreviation,
          isActive,
        }),
      });

      if (response.ok) {
        const updatedPaymentTerm = await response.json();
        
        if (currentPaymentTerm) {
          // Update existing
          setPaymentTerms(paymentTerms.map(term => 
            term.id === currentPaymentTerm.id ? updatedPaymentTerm : term
          ));
        } else {
          // Add new
          setPaymentTerms([...paymentTerms, updatedPaymentTerm]);
        }
        
        setIsDialogOpen(false);
      } else {
        console.error("保存付款条件失败");
      }
    } catch (error) {
      console.error("保存付款条件时出错:", error);
    }
  };

  const handleDeletePaymentTerm = async (id: string) => {
    if (!confirm("确定要删除这个付款条件吗？")) return;

    try {
      const response = await fetch(`/api/payment-terms?id=${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setPaymentTerms(paymentTerms.filter(term => term.id !== id));
      } else {
        console.error("删除付款条件失败");
      }
    } catch (error) {
      console.error("删除付款条件时出错:", error);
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
              <h1 className="text-3xl font-bold">付款条件管理</h1>
              <p className="text-muted-foreground">
                管理报价和订单中使用的付款条件
              </p>
            </div>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={handleCreatePaymentTerm}>
                <Plus className="mr-2 h-4 w-4" />
                添加付款条件
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>
                  {currentPaymentTerm ? "编辑付款条件" : "添加付款条件"}
                </DialogTitle>
                <DialogDescription>
                  {currentPaymentTerm 
                    ? "修改现有付款条件的信息" 
                    : "创建一个新的付款条件"}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit}>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">
                      名称
                    </Label>
                    <div className="col-span-3">
                      <Input
                        id="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="例如: 30%预付，70%见提单副本"
                        className="w-full"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="abbreviation" className="text-right">
                      简写
                    </Label>
                    <div className="col-span-3">
                      <Input
                        id="abbreviation"
                        value={abbreviation}
                        onChange={(e) => setAbbreviation(e.target.value)}
                        placeholder="例如: T/T, L/C, D/P"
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
                        value={nameEn}
                        onChange={(e) => setNameEn(e.target.value)}
                        placeholder="例如: 30% Advance, 70% against copy of B/L"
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
                        placeholder="详细描述付款条件..."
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
                        value={descriptionEn}
                        onChange={(e) => setDescriptionEn(e.target.value)}
                        placeholder="Detailed description of payment terms..."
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
                    {currentPaymentTerm ? "更新" : "创建"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>付款条件列表</CardTitle>
            <CardDescription>
              {paymentTerms.length} 个付款条件
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>简写</TableHead>
                  <TableHead>名称</TableHead>
                  <TableHead>英文名称</TableHead>
                  <TableHead>描述</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paymentTerms.map((term) => (
                  <TableRow key={term.id}>
                    <TableCell className="font-medium">{term.abbreviation || 'N/A'}</TableCell>
                    <TableCell className="font-medium">{term.name}</TableCell>
                    <TableCell>{term.name_en || 'N/A'}</TableCell>
                    <TableCell>{term.description}</TableCell>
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
                          onClick={() => handleEditPaymentTerm(term)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeletePaymentTerm(term.id)}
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