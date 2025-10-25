"use client"

import { Bell, User, Moon, Sun, Settings, LogOut } from "lucide-react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/components/auth-provider"
import { useRouter } from "next/navigation"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { useState, useEffect } from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export function Header() {
  const { theme, setTheme } = useTheme()
  
  const { user, logout } = useAuth()
  const router = useRouter()
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [exporters, setExporters] = useState<any[]>([]);
  const [selectedExporter, setSelectedExporter] = useState<string>("");
  const [loading, setLoading] = useState(true);

  // 获取出口方信息
  useEffect(() => {
    const fetchExporters = async () => {
      try {
        const response = await fetch('/api/exporter-info');
        const data = await response.json();
        if (response.ok) {
          setExporters(data.exporters || []);
          // 设置默认选中的出口方（第一个激活的出口方）
          const activeExporter = data.exporters?.find((exp: any) => exp.isActive);
          if (activeExporter) {
            setSelectedExporter(activeExporter.id);
            // 保存到本地存储
            localStorage.setItem('selectedExporterId', activeExporter.id);
          }
        }
      } catch (error) {
        console.error('获取出口方信息时出错:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchExporters();
  }, []);

  // 处理出口方切换
  const handleExporterChange = (exporterId: string) => {
    setSelectedExporter(exporterId);
    // 保存到本地存储
    localStorage.setItem('selectedExporterId', exporterId);
    // 可以在这里添加其他需要的逻辑，比如刷新页面数据等
  };

  const handleLogout = () => {
    logout()
    router.push("/login")
  }

  const handleSettings = () => {
    router.push("/settings")
  }

  const handleProfile = () => {
    router.push("/profile")
  }

  return (
    <header className="flex items-center justify-between px-6 py-4 bg-card border-b">
      {/* 出口方选择下拉列表 */}
      <div className="flex items-center space-x-4 flex-1 max-w-md">
        <div className="w-80">
          <Select value={selectedExporter} onValueChange={handleExporterChange} disabled={loading}>
            <SelectTrigger>
              <SelectValue placeholder="选择出口方公司">
                {exporters.find(exp => exp.id === selectedExporter)?.companyName || "选择出口方公司"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {exporters
                .filter(exp => exp.isActive) // 只显示激活的出口方
                .map((exporter) => (
                  <SelectItem key={exporter.id} value={exporter.id}>
                    {exporter.companyName}
                    {exporter.companyNameEn && ` (${exporter.companyNameEn})`}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center space-x-4">
        {/* Theme Switcher */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setTheme("light")}>浅色</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTheme("dark")}>深色</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTheme("system")}>系统</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-4 w-4" />
              <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs">3</Badge>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuLabel>通知</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium">新线索分配</p>
                <p className="text-xs text-muted-foreground">
                  优先级客户
                </p>
              </div>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium">风险警报</p>
                <p className="text-xs text-muted-foreground">投资组合敞口超出限制</p>
              </div>
            </DropdownMenuItem>
            <DropdownMenuItem>
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium">合规审查</p>
                <p className="text-xs text-muted-foreground">月度报告明天到期</p>
              </div>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* User Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-8 w-8 rounded-full">
              <Avatar className="h-8 w-8">
                <AvatarImage src="https://flowmix.turntip.cn/home-ai-logo.ea0d9a19.png" alt="头像" />
                <AvatarFallback>
                  {user?.firstName?.[0]}
                  {user?.lastName?.[0]}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end" forceMount>
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-xs leading-none text-muted-foreground">{user?.email}</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleProfile}>
              <User className="mr-2 h-4 w-4" />
              <span>个人资料</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleSettings}>
              <Settings className="mr-2 h-4 w-4" />
              <span>系统设置</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              <span>退出登录</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}