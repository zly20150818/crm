"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Search, ArrowLeft, Check } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

interface Customer {
  id: string;
  name: string;
  company_cn?: string;
  company_en?: string;
  country?: string;
  creditLevel?: string;
}

export default function SelectCustomerContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [filteredCustomers, setFilteredCustomers] = useState<Customer[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  // 获取回调URL
  const callbackUrl = searchParams.get('callback') || '/quotations/create';

  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/quotations/data?type=customers');
      const data = await response.json();
      setCustomers(data.customers || []);
      setFilteredCustomers(data.customers || []);
    } catch (error) {
      console.error('获取客户数据时出错:', error);
      toast({
        title: "错误",
        description: "获取客户数据失败",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  useEffect(() => {
    const filtered = customers.filter(customer =>
      customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.company_cn?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.company_en?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredCustomers(filtered);
  }, [searchTerm, customers]);

  const handleSelectCustomer = (customer: Customer) => {
    setSelectedCustomer(customer);
  };

  const handleConfirm = () => {
    if (selectedCustomer) {
      // 通过postMessage发送给父页面
      if (window.opener) {
        window.opener.postMessage({
          type: 'CUSTOMER_SELECTED',
          customer: selectedCustomer
        }, window.location.origin);
        window.close();
      } else {
        // 如果没有父页面，跳转回回调URL
        localStorage.setItem('selectedCustomer', JSON.stringify(selectedCustomer));
        router.push(callbackUrl);
      }
    }
  };

  const handleBack = () => {
    if (window.opener) {
      window.close();
    } else {
      router.push(callbackUrl);
    }
  };

  return (
    <div className="container mx-auto py-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <Button variant="outline" size="icon" onClick={handleBack}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-2xl font-bold">选择客户</h1>
        </div>
        <Button 
          onClick={handleConfirm} 
          disabled={!selectedCustomer}
          className="flex items-center space-x-2"
        >
          <Check className="h-4 w-4" />
          <span>确认选择</span>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>客户列表</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="搜索客户名称、公司..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>客户名称</TableHead>
                  <TableHead>公司</TableHead>
                  <TableHead>国家</TableHead>
                  <TableHead>信用等级</TableHead>
                  <TableHead>操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCustomers.map((customer) => (
                  <TableRow 
                    key={customer.id} 
                    className={selectedCustomer?.id === customer.id ? "bg-muted" : ""}
                  >
                    <TableCell>
                      <div className="font-medium">{customer.name}</div>
                    </TableCell>
                    <TableCell>
                      {customer.company_cn || customer.company_en || 'N/A'}
                    </TableCell>
                    <TableCell>
                      {customer.country || 'N/A'}
                    </TableCell>
                    <TableCell>
                      <Badge variant={customer.creditLevel === 'A' ? 'default' : customer.creditLevel === 'B' ? 'secondary' : 'outline'}>
                        {customer.creditLevel || 'N/A'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant={selectedCustomer?.id === customer.id ? "default" : "outline"}
                        size="sm"
                        onClick={() => handleSelectCustomer(customer)}
                      >
                        {selectedCustomer?.id === customer.id ? "已选择" : "选择"}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          {!loading && filteredCustomers.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              未找到匹配的客户
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}