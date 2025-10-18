"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calculator } from "lucide-react";

export function BulkPriceAdjustment({ 
  onAdjust, 
  defaultValue = 0 
}: { 
  onAdjust: (percentage: number) => void;
  defaultValue?: number;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [adjustmentPercentage, setAdjustmentPercentage] = useState(defaultValue);

  const handleApply = () => {
    onAdjust(adjustmentPercentage);
    setIsOpen(false);
  };

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    // 当对话框关闭时，重置为默认值
    if (!open) {
      setAdjustmentPercentage(defaultValue);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Calculator className="mr-2 h-4 w-4" />
          批量调价
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>批量价格调整</DialogTitle>
          <DialogDescription>
            调整所有产品的销售价格（基于成本价计算）
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="adjustment">调整幅度 (%)</Label>
            <div className="relative">
              <Input
                id="adjustment"
                type="number"
                value={adjustmentPercentage}
                onChange={(e) => setAdjustmentPercentage(parseFloat(e.target.value) || 0)}
                className="pl-8"
              />
              <span className="absolute left-2 top-2.5 text-muted-foreground">%</span>
            </div>
            <p className="text-sm text-muted-foreground">
              正数表示涨价，负数表示降价
            </p>
          </div>
          <div className="text-sm p-3 bg-muted rounded-md">
            <p className="font-medium mb-1">调整说明：</p>
            <p>销售价 = 成本价 × (1 + 调整幅度%)</p>
            <p className="mt-1">例如：成本价100，调整幅度15%，则销售价为115</p>
          </div>
        </div>
        <div className="flex justify-end space-x-2">
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            取消
          </Button>
          <Button onClick={handleApply}>
            应用调整
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}