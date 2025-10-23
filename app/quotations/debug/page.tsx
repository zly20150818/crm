"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CustomerSelector } from "@/components/quotation/customer-selector";
import { MainLayout } from "@/components/layout/main-layout";

export default function QuotationDebugPage() {
  const searchParams = useSearchParams();
  const editId = searchParams.get('editId');
  
  const [customers, setCustomers] = useState<any[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
  const [quotationData, setQuotationData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [debugInfo, setDebugInfo] = useState<any>({});

  useEffect(() => {
    const fetchData = async () => {
      try {
        console.log('=== 开始调试 ===');
        console.log('editId:', editId);

        // 1. 加载客户数据
        const customerResponse = await fetch('/api/quotations/data?type=customers');
        const customerData = await customerResponse.json();
        const loadedCustomers = customerData.customers || [];
        setCustomers(loadedCustomers);
        
        console.log('✅ 客户数据加载完成');
        console.log('客户总数:', loadedCustomers.length);
        console.log('客户列表:', loadedCustomers);

        // 2. 如果有 editId，加载报价数据
        if (editId) {
          const quotationResponse = await fetch(`/api/quotations/${editId}`);
          if (quotationResponse.ok) {
            const quotation = await quotationResponse.json();
            setQuotationData(quotation);
            
            console.log('✅ 报价数据加载完成');
            console.log('报价数据:', quotation);
            
            // API返回的是 customer 对象，而不是 customerId
            const customerId = quotation.customer?.id || quotation.customerId;
            console.log('客户ID:', customerId);

            // 3. 查找对应的客户
            const customer = loadedCustomers.find((c: any) => c.id === customerId);
            
            console.log('客户查找结果:', customer);
            
            if (customer) {
              console.log('✅ 找到客户:', customer.name);
              setSelectedCustomer(customer);
            } else {
              console.error('❌ 未找到客户！');
              console.error('要查找的ID:', customerId);
              console.error('可用的客户ID列表:', loadedCustomers.map((c: any) => c.id));
            }

            // 设置调试信息
            setDebugInfo({
              quotationId: quotation.id,
              quotationNumber: quotation.quotationNumber,
              customerId: customerId,
              customerObject: quotation.customer,
              customerFound: !!customer,
              customerName: customer?.name || '未找到',
              totalCustomers: loadedCustomers.length,
              customerIds: loadedCustomers.map((c: any) => ({ id: c.id, name: c.name })),
            });
          } else {
            console.error('❌ 加载报价失败');
            setDebugInfo({ error: '加载报价失败' });
          }
        } else {
          console.log('ℹ️ 没有提供 editId');
          setDebugInfo({
            totalCustomers: loadedCustomers.length,
            customerIds: loadedCustomers.map((c: any) => ({ id: c.id, name: c.name })),
          });
        }

        console.log('=== 调试完成 ===');
      } catch (error) {
        console.error('❌ 错误:', error);
        setDebugInfo({ error: String(error) });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [editId]);

  if (loading) {
    return (
      <MainLayout>
        <div className="p-8">
          <div className="text-center">加载中...</div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="p-8 space-y-6">
        <div>
          <h1 className="text-3xl font-bold">报价客户选择 - 调试页面</h1>
          <p className="text-muted-foreground mt-2">
            editId: {editId || '未提供'}
          </p>
        </div>

        {/* 客户选择器 */}
        <Card>
          <CardHeader>
            <CardTitle>客户选择器</CardTitle>
            <CardDescription>测试 CustomerSelector 组件</CardDescription>
          </CardHeader>
          <CardContent>
            <CustomerSelector
              customers={customers}
              selectedCustomer={selectedCustomer}
              onCustomerSelect={(customer) => {
                console.log('选择客户:', customer);
                setSelectedCustomer(customer);
              }}
            />
          </CardContent>
        </Card>

        {/* 选中的客户信息 */}
        <Card>
          <CardHeader>
            <CardTitle>选中的客户</CardTitle>
            <CardDescription>当前选中的客户信息</CardDescription>
          </CardHeader>
          <CardContent>
            {selectedCustomer ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-lg">{selectedCustomer.name}</span>
                  {selectedCustomer.creditLevel && (
                    <Badge variant="secondary">{selectedCustomer.creditLevel}</Badge>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-muted-foreground">ID:</span>
                    <div className="font-mono text-xs">{selectedCustomer.id}</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">公司:</span>
                    <div>{selectedCustomer.company_cn || selectedCustomer.company_en || 'N/A'}</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">国家:</span>
                    <div>{selectedCustomer.country || 'N/A'}</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">信用等级:</span>
                    <div>{selectedCustomer.creditLevel || 'N/A'}</div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center text-muted-foreground py-8">
                未选择客户
              </div>
            )}
          </CardContent>
        </Card>

        {/* 调试信息 */}
        <Card>
          <CardHeader>
            <CardTitle>调试信息</CardTitle>
            <CardDescription>数据加载状态和详细信息</CardDescription>
          </CardHeader>
          <CardContent>
            <pre className="bg-muted p-4 rounded-lg overflow-auto text-xs">
              {JSON.stringify(debugInfo, null, 2)}
            </pre>
          </CardContent>
        </Card>

        {/* 报价数据 */}
        {quotationData && (
          <Card>
            <CardHeader>
              <CardTitle>报价数据</CardTitle>
              <CardDescription>从 API 加载的完整报价数据</CardDescription>
            </CardHeader>
            <CardContent>
              <pre className="bg-muted p-4 rounded-lg overflow-auto text-xs">
                {JSON.stringify(quotationData, null, 2)}
              </pre>
            </CardContent>
          </Card>
        )}

        {/* 所有客户列表 */}
        <Card>
          <CardHeader>
            <CardTitle>所有客户列表</CardTitle>
            <CardDescription>共 {customers.length} 个客户</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {customers.map((customer) => (
                <div
                  key={customer.id}
                  className="flex items-center justify-between p-2 border rounded hover:bg-muted cursor-pointer"
                  onClick={() => setSelectedCustomer(customer)}
                >
                  <div>
                    <div className="font-medium">{customer.name}</div>
                    <div className="text-xs text-muted-foreground font-mono">{customer.id}</div>
                  </div>
                  {customer.creditLevel && (
                    <Badge variant="secondary">{customer.creditLevel}</Badge>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
