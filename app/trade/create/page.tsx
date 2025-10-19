"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { 
  Input 
} from "@/components/ui/input";
import { 
  Label 
} from "@/components/ui/label";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Textarea 
} from "@/components/ui/textarea";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { 
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import { ProductSelectorDialog } from "@/components/quotation/product-selector-dialog";
import { Badge } from "@/components/ui/badge";
import { MainLayout } from "@/components/layout/main-layout";
import {
  ArrowLeft,
  Plus,
  Search,
  Package,
  Trash2,
  Calendar,
  MapPin,
  Calculator,
  DollarSign,
  Settings,
  AlertTriangle,
} from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { TradeTerms, CostType } from "@/types/trade";
import { quotationCalculationService } from "@/services/trade/QuotationCalculationService";
import { countryPortService } from "@/services/trade/CountryPortService";
import { paypalService } from "@/services/trade/PaypalService";
import { geolocationService } from "@/services/trade/GeolocationService";
import { shippingCostService } from "@/services/trade/ShippingCostService";
import type { Country, Port } from "@/services/trade/CountryPortService";

import { Suspense } from 'react';
import CreateTradeContent from './create-trade-content';

export default function CreateTradePage() {
  return (
    <Suspense fallback={<div className="container mx-auto py-6">加载中...</div>}>
      <CreateTradeContent />
    </Suspense>
  );
}
