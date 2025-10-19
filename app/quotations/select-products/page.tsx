"use client";

import { Suspense } from 'react';
import SelectProductsContent from './select-products-content';

export default function SelectProductsPage() {
  return (
    <Suspense fallback={<div className="container mx-auto py-6">加载中...</div>}>
      <SelectProductsContent />
    </Suspense>
  );
}
