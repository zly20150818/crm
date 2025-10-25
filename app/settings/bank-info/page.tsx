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

type BankInfo = {
  id: string;
  name: string;
  name_en: string | null;
  address: string;
  address_en: string | null;
  swiftCode: string;
  beneficiaryName: string;
  beneficiaryName_en: string | null;
  accountNumber: string;
  phoneNumber: string;
  beneficiaryAddress: string;
  beneficiaryAddress_en: string | null;
  isActive: boolean;
};

export default function BankInfoManagementPage() {
  const router = useRouter();
  const [bankInfoList, setBankInfoList] = useState<BankInfo[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [currentBankInfo, setCurrentBankInfo] = useState<BankInfo | null>(null);
  const [loading, setLoading] = useState(true);

  // Form state
  const [name, setName] = useState("");
  const [name_en, setNameEn] = useState("");
  const [address, setAddress] = useState("");
  const [address_en, setAddressEn] = useState("");
  const [swiftCode, setSwiftCode] = useState("");
  const [beneficiaryName, setBeneficiaryName] = useState("");
  const [beneficiaryName_en, setBeneficiaryNameEn] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [beneficiaryAddress, setBeneficiaryAddress] = useState("");
  const [beneficiaryAddress_en, setBeneficiaryAddressEn] = useState("");
  const [isActive, setIsActive] = useState(true);

  // Fetch bank info from API
  useEffect(() => {
    const fetchBankInfo = async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/bank-info");
        const data = await response.json();
        setBankInfoList(data.bankInfoList || []);
      } catch (error) {
        console.error("获取银行信息时出错:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBankInfo();
  }, []);

  const handleCreateBankInfo = () => {
    setCurrentBankInfo(null);
    setName("");
    setNameEn("");
    setAddress("");
    setAddressEn("");
    setSwiftCode("");
    setBeneficiaryName("");
    setBeneficiaryNameEn("");
    setAccountNumber("");
    setPhoneNumber("");
    setBeneficiaryAddress("");
    setBeneficiaryAddressEn("");
    setIsActive(true);
    setIsDialogOpen(true);
  };

  const handleEditBankInfo = (bankInfo: BankInfo) => {
    setCurrentBankInfo(bankInfo);
    setName(bankInfo.name);
    setNameEn(bankInfo.name_en || "");
    setAddress(bankInfo.address);
    setAddressEn(bankInfo.address_en || "");
    setSwiftCode(bankInfo.swiftCode);
    setBeneficiaryName(bankInfo.beneficiaryName);
    setBeneficiaryNameEn(bankInfo.beneficiaryName_en || "");
    setAccountNumber(bankInfo.accountNumber);
    setPhoneNumber(bankInfo.phoneNumber);
    setBeneficiaryAddress(bankInfo.beneficiaryAddress);
    setBeneficiaryAddressEn(bankInfo.beneficiaryAddress_en || "");
    setIsActive(bankInfo.isActive);
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // 验证必填字段
    if (!name || !address || !swiftCode || !beneficiaryName || !accountNumber) {
      alert("银行名称、地址、SWIFT代码、受益人姓名和账户号码是必填项");
      return;
    }

    try {
      const method = currentBankInfo ? "PUT" : "POST";
      const url = currentBankInfo 
        ? `/api/bank-info?id=${currentBankInfo.id}` 
        : "/api/bank-info";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          name_en,
          address,
          address_en,
          swiftCode,
          beneficiaryName,
          beneficiaryName_en,
          accountNumber,
          phoneNumber,
          beneficiaryAddress,
          beneficiaryAddress_en,
          isActive,
        }),
      });

      if (response.ok) {
        const updatedBankInfo = await response.json();
        
        if (currentBankInfo) {
          // Update existing
          setBankInfoList(bankInfoList.map(info => 
            info.id === currentBankInfo.id ? updatedBankInfo : info
          ));
        } else {
          // Add new
          setBankInfoList([...bankInfoList, updatedBankInfo]);
        }
        
        setIsDialogOpen(false);
      } else {
        console.error("保存银行信息失败");
      }
    } catch (error) {
      console.error("保存银行信息时出错:", error);
    }
  };

  const handleDeleteBankInfo = async (id: string) => {
    if (!confirm("确定要删除这个银行信息吗？")) return;

    try {
      const response = await fetch(`/api/bank-info?id=${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setBankInfoList(bankInfoList.filter(info => info.id !== id));
      } else {
        const errorData = await response.json();
        alert(errorData.error || "删除银行信息失败");
      }
    } catch (error) {
      console.error("删除银行信息时出错:", error);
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
              <h1 className="text-3xl font-bold">银行信息管理</h1>
              <p className="text-muted-foreground">
                管理报价和订单中使用的银行信息
              </p>
            </div>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={handleCreateBankInfo}>
                <Plus className="mr-2 h-4 w-4" />
                添加银行信息
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>
                  {currentBankInfo ? "编辑银行信息" : "添加银行信息"}
                </DialogTitle>
                <DialogDescription>
                  {currentBankInfo 
                    ? "修改现有银行信息" 
                    : "创建一个新的银行信息"}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit}>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">
                      银行名称 *
                    </Label>
                    <div className="col-span-3">
                      <Input
                        id="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="例如: 中国银行重庆江北支行"
                        className="w-full"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name_en" className="text-right">
                      银行英文名称
                    </Label>
                    <div className="col-span-3">
                      <Input
                        id="name_en"
                        value={name_en}
                        onChange={(e) => setNameEn(e.target.value)}
                        placeholder="例如: Bank of China Chongqing Jiangbei Branch"
                        className="w-full"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="address" className="text-right">
                      银行地址 *
                    </Label>
                    <div className="col-span-3">
                      <Textarea
                        id="address"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="例如: 重庆市江北区建新北路18号"
                        className="w-full"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="address_en" className="text-right">
                      银行英文地址
                    </Label>
                    <div className="col-span-3">
                      <Textarea
                        id="address_en"
                        value={address_en}
                        onChange={(e) => setAddressEn(e.target.value)}
                        placeholder="例如: No. 18 Xinbei Road, Jiangbei District, Chongqing"
                        className="w-full"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="swiftCode" className="text-right">
                      SWIFT代码 *
                    </Label>
                    <div className="col-span-3">
                      <Input
                        id="swiftCode"
                        value={swiftCode}
                        onChange={(e) => setSwiftCode(e.target.value)}
                        placeholder="例如: BKCHCNBJ59A"
                        className="w-full"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="beneficiaryName" className="text-right">
                      受益人姓名 *
                    </Label>
                    <div className="col-span-3">
                      <Input
                        id="beneficiaryName"
                        value={beneficiaryName}
                        onChange={(e) => setBeneficiaryName(e.target.value)}
                        placeholder="例如: 张金梅"
                        className="w-full"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="beneficiaryName_en" className="text-right">
                      受益人英文姓名
                    </Label>
                    <div className="col-span-3">
                      <Input
                        id="beneficiaryName_en"
                        value={beneficiaryName_en}
                        onChange={(e) => setBeneficiaryNameEn(e.target.value)}
                        placeholder="例如: Zhang Jinmei"
                        className="w-full"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="accountNumber" className="text-right">
                      账户号码 *
                    </Label>
                    <div className="col-span-3">
                      <Input
                        id="accountNumber"
                        value={accountNumber}
                        onChange={(e) => setAccountNumber(e.target.value)}
                        placeholder="例如: 6217853200010324935"
                        className="w-full"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="phoneNumber" className="text-right">
                      电话
                    </Label>
                    <div className="col-span-3">
                      <Input
                        id="phoneNumber"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        placeholder="例如: 15923354664"
                        className="w-full"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="beneficiaryAddress" className="text-right">
                      受益人地址
                    </Label>
                    <div className="col-span-3">
                      <Textarea
                        id="beneficiaryAddress"
                        value={beneficiaryAddress}
                        onChange={(e) => setBeneficiaryAddress(e.target.value)}
                        placeholder="例如: 重庆市江北区五里店阳光100 R4-14-7"
                        className="w-full"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="beneficiaryAddress_en" className="text-right">
                      受益人英文地址
                    </Label>
                    <div className="col-span-3">
                      <Textarea
                        id="beneficiaryAddress_en"
                        value={beneficiaryAddress_en}
                        onChange={(e) => setBeneficiaryAddressEn(e.target.value)}
                        placeholder="例如: R4-14-7 Sunshine 100, Wulidian, Jiangbei District, Chongqing"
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
                    {currentBankInfo ? "更新" : "创建"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>银行信息列表</CardTitle>
            <CardDescription>
              {bankInfoList.length} 个银行信息
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>银行名称</TableHead>
                  <TableHead>银行英文名称</TableHead>
                  <TableHead>SWIFT代码</TableHead>
                  <TableHead>受益人</TableHead>
                  <TableHead>受益人英文</TableHead>
                  <TableHead>账户号码</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bankInfoList.map((info) => (
                  <TableRow key={info.id}>
                    <TableCell className="font-medium">{info.name}</TableCell>
                    <TableCell>{info.name_en || '-'}</TableCell>
                    <TableCell>{info.swiftCode}</TableCell>
                    <TableCell>{info.beneficiaryName}</TableCell>
                    <TableCell>{info.beneficiaryName_en || '-'}</TableCell>
                    <TableCell>{info.accountNumber}</TableCell>
                    <TableCell>
                      {info.isActive ? (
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
                          onClick={() => handleEditBankInfo(info)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteBankInfo(info.id)}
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