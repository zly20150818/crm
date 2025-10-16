"use client";

import { useState } from "react";
import { 
  Button 
} from "@/components/ui/button";
import { 
  Input 
} from "@/components/ui/input";
import { 
  Label 
} from "@/components/ui/label";
import { 
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import { 
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { 
  Badge 
} from "@/components/ui/badge";
import {
  Search,
  MapPin,
} from "lucide-react";

interface Customer {
  id: string;
  name: string;
  company_cn?: string;
  company_en?: string;
  country?: string;
  creditLevel?: string;
}

interface CustomerSelectorProps {
  customers: Customer[];
  selectedCustomer: Customer | null;
  onCustomerSelect: (customer: Customer) => void;
}

export function CustomerSelector({
  customers,
  selectedCustomer,
  onCustomerSelect,
}: CustomerSelectorProps) {
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // Filter customers based on search term
  const filteredCustomers = customers.filter(customer =>
    customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.company_cn?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.company_en?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.country?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Handle customer selection
  const handleCustomerSelect = (customer: Customer) => {
    onCustomerSelect(customer);
    // 保存客户信息到localStorage
    localStorage.setItem('selectedCustomer', JSON.stringify(customer));
    setOpen(false);
    setSearchTerm("");
  };

  return (
    <div className="space-y-4">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button 
            variant="outline" 
            className="w-full justify-start h-12 hover:bg-secondary/50 transition-colors"
          >
            {selectedCustomer ? (
              <div className="flex justify-between w-full items-center">
                <div className="flex items-center space-x-2">
                  <div className="bg-primary/10 p-2 rounded-full">
                    <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                    </svg>
                  </div>
                  <span className="font-medium">{selectedCustomer.name}</span>
                </div>
                <Badge variant={selectedCustomer.creditLevel === 'AA' ? 'success' : selectedCustomer.creditLevel === 'A' ? 'default' : selectedCustomer.creditLevel === 'B' ? 'warning' : 'destructive'}>
                  {selectedCustomer.creditLevel || 'N/A'}
                </Badge>
              </div>
            ) : (
              <>
                <Search className="mr-2 h-4 w-4" />
                选择客户...
              </>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="p-0 w-[400px]" align="start">
          <Command>
            <CommandInput 
              placeholder="搜索客户..." 
              value={searchTerm}
              onValueChange={setSearchTerm}
            />
            <CommandEmpty>未找到客户</CommandEmpty>
            <CommandGroup className="max-h-60 overflow-y-auto">
              {filteredCustomers.map((customer) => (
                <CommandItem
                  key={customer.id}
                  value={`${customer.name} ${customer.company_cn || ''} ${customer.company_en || ''}`}
                  onSelect={() => handleCustomerSelect(customer)}
                  className="flex flex-col items-start"
                >
                  <div className="flex justify-between w-full">
                    <div className="font-medium">{customer.name}</div>
                    <Badge variant={customer.creditLevel === 'AA' ? 'success' : customer.creditLevel === 'A' ? 'default' : customer.creditLevel === 'B' ? 'warning' : 'destructive'}>
                      {customer.creditLevel || 'N/A'}
                    </Badge>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {customer.company_cn || customer.company_en || 'N/A'}
                  </div>
                  <div className="flex items-center text-xs text-muted-foreground mt-1">
                    <MapPin className="w-3 h-3 mr-1" />
                    {customer.country || 'N/A'}
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          </Command>
        </PopoverContent>
      </Popover>
      
      {selectedCustomer && (
        <div className="mt-4 p-4 bg-secondary/30 rounded-lg border border-secondary/50">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="text-xs text-muted-foreground uppercase">公司</Label>
              <div className="font-medium">{selectedCustomer.company_cn || selectedCustomer.company_en}</div>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground uppercase">国家</Label>
              <div className="font-medium">{selectedCustomer.country}</div>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground uppercase">信用等级</Label>
              <div className="font-medium">
                <Badge variant={selectedCustomer.creditLevel === 'AA' ? 'success' : selectedCustomer.creditLevel === 'A' ? 'default' : selectedCustomer.creditLevel === 'B' ? 'warning' : 'destructive'}>
                  {selectedCustomer.creditLevel || 'N/A'}
                </Badge>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}