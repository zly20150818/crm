"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { MainLayout } from "@/components/layout/main-layout"
import { Save, ArrowLeft } from "lucide-react"
import { toast } from "sonner"
import { useRouter } from "next/navigation"

interface PayPalConfig {
  id: string
  email: string
  isActive: boolean
  clientId: string
  clientSecret: string
}

export default function PayPalSettings() {
  const [config, setConfig] = useState<PayPalConfig>({
    id: '',
    email: '',
    isActive: false,
    clientId: '',
    clientSecret: ''
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const router = useRouter()

  // Fetch PayPal configuration
  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const response = await fetch('/api/paypal-config')
        const data = await response.json()
        
        if (data.config) {
          setConfig(data.config)
        } else {
          // Initialize with empty config
          setConfig({
            id: '',
            email: '',
            isActive: false,
            clientId: '',
            clientSecret: ''
          })
        }
        
        setLoading(false)
      } catch (error) {
        console.error('Error fetching PayPal config:', error)
        toast.error('获取PayPal配置失败')
        setLoading(false)
      }
    }

    fetchConfig()
  }, [])

  // Save configuration
  const handleSave = async () => {
    if (!config.email.trim()) {
      toast.error('PayPal邮箱不能为空')
      return
    }

    setSaving(true)
    
    try {
      // 首先检查是否已存在配置
      const existingResponse = await fetch('/api/paypal-config')
      const existingData = await existingResponse.json()
      
      let response
      if (existingData.config && existingData.config.id) {
        // 如果配置已存在，使用PUT方法更新
        response = await fetch(`/api/paypal-config/${existingData.config.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...config,
            id: existingData.config.id // 确保使用现有的ID
          })
        })
      } else {
        // 如果配置不存在，使用POST方法创建
        response = await fetch('/api/paypal-config', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(config)
        })
      }

      if (response.ok) {
        const result = await response.json()
        setConfig(result.config)
        toast.success('PayPal配置保存成功')
      } else {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to save config')
      }
    } catch (error: any) {
      console.error('Error saving PayPal config:', error)
      toast.error('保存PayPal配置失败: ' + (error.message || '未知错误'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="outline" onClick={() => router.back()}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              返回
            </Button>
            <div>
              <h1 className="text-3xl font-bold">PayPal配置</h1>
              <p className="text-muted-foreground">配置PayPal支付相关信息</p>
            </div>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>PayPal账户设置</CardTitle>
            <CardDescription>配置用于接收付款的PayPal账户信息</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {loading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>启用PayPal支付</Label>
                    <p className="text-sm text-muted-foreground">开启后可在报价和订单中使用PayPal支付</p>
                  </div>
                  <Switch
                    checked={config.isActive}
                    onCheckedChange={(checked) => setConfig({ ...config, isActive: checked })}
                  />
                </div>
                
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="paypal-email">PayPal邮箱</Label>
                    <Input
                      id="paypal-email"
                      type="email"
                      value={config.email}
                      onChange={(e) => setConfig({ ...config, email: e.target.value })}
                      placeholder="请输入PayPal账户邮箱"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="client-id">Client ID</Label>
                    <Input
                      id="client-id"
                      value={config.clientId}
                      onChange={(e) => setConfig({ ...config, clientId: e.target.value })}
                      placeholder="请输入PayPal Client ID"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="client-secret">Client Secret</Label>
                    <Input
                      id="client-secret"
                      type="password"
                      value={config.clientSecret}
                      onChange={(e) => setConfig({ ...config, clientSecret: e.target.value })}
                      placeholder="请输入PayPal Client Secret"
                    />
                  </div>
                </div>
                
                <div className="flex justify-end">
                  <Button onClick={handleSave} disabled={saving}>
                    <Save className="h-4 w-4 mr-2" />
                    {saving ? '保存中...' : '保存配置'}
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  )
}