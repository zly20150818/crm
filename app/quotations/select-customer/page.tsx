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
import { Suspense } from 'react';
import SelectCustomerContent from './select-customer-content';

export default function SelectCustomerPage() {
  return (
    <Suspense fallback={<div className="container mx-auto py-6">加载中...</div>}>
      <SelectCustomerContent />
    </Suspense>
  );
}

interface Customer {
  id: string;
  name: string;
  company_cn?: string;
  company_en?: string;
  country?: string;
  creditLevel?: string;
}
