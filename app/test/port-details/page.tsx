"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { countryPortService, Port } from "@/services/trade/CountryPortService";

export default function PortDetailsTestPage() {
  const [countries, setCountries] = useState<any[]>([]);
  const [ports, setPorts] = useState<Port[]>([]);
  const [selectedCountry, setSelectedCountry] = useState<string>("");
  const [countryPorts, setCountryPorts] = useState<Port[]>([]);
  const [selectedPort, setSelectedPort] = useState<Port | null>(null);

  useEffect(() => {
    // 获取国家列表
    const countryList = countryPortService.getCountries();
    setCountries(countryList);
    
    // 获取所有港口列表
    const portList = countryPortService.getPorts();
    setPorts(portList);
  }, []);

  const handleCountryChange = (countryCode: string) => {
    setSelectedCountry(countryCode);
    // 获取特定国家的港口
    const ports = countryPortService.getPortsByCountry(countryCode);
    setCountryPorts(ports);
    setSelectedPort(null);
  };

  const handlePortChange = (portId: string) => {
    const port = countryPortService.getPortById(portId);
    setSelectedPort(port || null);
  };

  return (
    <div className="container mx-auto py-6">
      <h1 className="text-3xl font-bold mb-6">港口详细信息测试</h1>
      
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>国家和港口选择</CardTitle>
            <CardDescription>选择国家和港口查看详细信息</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">选择国家</label>
              <Select onValueChange={handleCountryChange}>
                <SelectTrigger>
                  <SelectValue placeholder="选择国家" />
                </SelectTrigger>
                <SelectContent>
                  {countries.map((country, index) => (
                    <SelectItem key={`${country.code}-${index}`} value={country.code}>
                      {country.name} ({country.code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            {selectedCountry && (
              <div>
                <label className="block text-sm font-medium mb-2">选择港口</label>
                <Select onValueChange={handlePortChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="选择港口" />
                  </SelectTrigger>
                  <SelectContent>
                    {countryPorts.map((port) => (
                      <SelectItem key={port.id} value={port.id}>
                        {port.name} {port.code && `(${port.code})`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>港口详细信息</CardTitle>
            <CardDescription>港口的完整信息</CardDescription>
          </CardHeader>
          <CardContent>
            {selectedPort ? (
              <div className="space-y-3">
                <div>
                  <h3 className="text-lg font-medium">{selectedPort.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    {countries.find(c => c.code === selectedPort.country)?.name}
                  </p>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">港口代码</label>
                    <p className="text-sm">{selectedPort.code || 'N/A'}</p>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium">所在城市</label>
                    <p className="text-sm">{selectedPort.city || 'N/A'}</p>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium">港口类型</label>
                    <p className="text-sm">{selectedPort.type}</p>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium">国家代码</label>
                    <p className="text-sm">{selectedPort.country}</p>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-muted-foreground">请选择一个港口查看详细信息</p>
            )}
          </CardContent>
        </Card>
      </div>
      
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>港口数据结构</CardTitle>
          <CardDescription>当前港口接口定义</CardDescription>
        </CardHeader>
        <CardContent>
          <pre className="bg-muted p-4 rounded-md text-sm overflow-x-auto">
{`export interface Port {
  id: string;
  name: string;
  code?: string; // 港口代码
  country: string; // 国家代码
  city?: string; // 所在城市
  type: 'SEAPORT' | 'AIRPORT' | 'LAND'; // 港口类型
}`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}