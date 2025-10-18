"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function TestPage() {
  return (
    <div className="container mx-auto py-6">
      <Card>
        <CardHeader>
          <CardTitle>样式测试页面</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-4">这是一个测试页面，用于验证全局样式是否正确加载。</p>
          <Button>测试按钮</Button>
        </CardContent>
      </Card>
    </div>
  );
}