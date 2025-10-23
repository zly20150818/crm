"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth-provider"

export default function HomePage() {
  const { isAuthenticated } = useAuth()
  const router = useRouter()
  
  // 检查是否开启开发模式
  const isDevMode = process.env.NEXT_PUBLIC_DEV_MODE === "true"

  useEffect(() => {
    // 开发模式：直接跳转到dashboard
    if (isDevMode) {
      router.push("/dashboard")
      return
    }
    
    // 生产模式：根据认证状态跳转
    if (isAuthenticated) {
      router.push("/dashboard")
    } else {
      router.push("/login")
    }
  }, [isAuthenticated, router, isDevMode])

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
    </div>
  )
}
