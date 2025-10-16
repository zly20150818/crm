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

export default function CountryPortTestPage() {
  const [countries, setCountries] = useState<any[]>([]);
  const [ports, setPorts] = useState<Port[]>([]);
  const [selectedCountry, setSelectedCountry] = useState<string>("");
  const [countryPorts, setCountryPorts] = useState<Port[]>([]);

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
  };

  return (
    <div className="container mx-auto py-6">
      <h1 className="text-3xl font-bold mb-6">国家和港口服务测试</h1>
      
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>国家列表</CardTitle>
            <CardDescription>从服务获取的国家数据</CardDescription>
          </CardHeader>
          <CardContent>
            <p>国家总数: {countries.length}</p>
            <div className="mt-4">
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
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>港口列表</CardTitle>
            <CardDescription>从服务获取的港口数据</CardDescription>
          </CardHeader>
          <CardContent>
            <p>港口总数: {ports.length}</p>
            {selectedCountry && (
              <div className="mt-4">
                <h3 className="text-lg font-medium mb-2">
                  {countries.find(c => c.code === selectedCountry)?.name} 的港口:
                </h3>
                <p>港口数量: {countryPorts.length}</p>
                <div className="max-h-40 overflow-y-auto mt-2">
                  <ul className="list-disc pl-5">
                    {countryPorts.slice(0, 10).map((port) => (
                      <li key={port.id}>
                        {port.name} {port.code && `(${port.code})`} - {port.city || 'N/A'}
                      </li>
                    ))}
                    {countryPorts.length > 10 && (
                      <li>... 还有 {countryPorts.length - 10} 个港口</li>
                    )}
                  </ul>
                </div>
              </div>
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