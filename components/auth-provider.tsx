"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  company?: string
  role: string
}

interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<boolean>
  register: (userData: {
    firstName: string
    lastName: string
    email: string
    company?: string
    password: string
  }) => Promise<boolean>
  logout: () => void
  isLoading: boolean
  isAuthenticated: boolean
}

interface RegisterData {
  email: string
  password: string
  firstName: string
  lastName: string
  company?: string
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Mock user data for demo
const mockUsers = [
  {
    id: "1",
    email: "admin@fincrm.com",
    password: "admin123",
    firstName: "Admin",
    lastName: "User",
    company: "FinCRM Inc.",
    role: "Administrator",
  },
  {
    id: "2",
    email: "skyloma80@gmail.com",
    password: "123456",
    firstName: "Sky",
    lastName: "Loma",
    company: "FinCRM Inc.",
    role: "User",
  },
]

// 开发模式默认工作用户
const DEV_WORK_USER: User = {
  id: "dev-work-user",
  email: "work@dev.local",
  firstName: "开发",
  lastName: "用户",
  company: "开发测试公司",
  role: "Developer",
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  
  // 检查是否开启开发模式
  const isDevMode = process.env.NEXT_PUBLIC_DEV_MODE === "true"

  useEffect(() => {
    // 开发模式：自动使用工作用户登录
    if (isDevMode) {
      console.log("🔧 开发模式：自动使用工作用户登录")
      setUser(DEV_WORK_USER)
      localStorage.setItem("fincrm_user", JSON.stringify(DEV_WORK_USER))
      return
    }
    
    // 生产模式：检查存储的用户会话
    const storedUser = localStorage.getItem("fincrm_user")
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser))
      } catch (error) {
        localStorage.removeItem("fincrm_user")
      }
    }
  }, [isDevMode])

  const login = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true)

    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 1000))

    const foundUser = mockUsers.find((u) => u.email === email && u.password === password)

    if (foundUser) {
      const userData = {
        id: foundUser.id,
        email: foundUser.email,
        firstName: foundUser.firstName,
        lastName: foundUser.lastName,
        company: foundUser.company,
        role: foundUser.role,
      }
      setUser(userData)
      localStorage.setItem("fincrm_user", JSON.stringify(userData))
      setIsLoading(false)
      return true
    }

    setIsLoading(false)
    return false
  }

  const register = async (userData: {
    firstName: string
    lastName: string
    email: string
    company?: string
    password: string
  }): Promise<boolean> => {
    setIsLoading(true)

    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 1000))

    // Check if user already exists
    const existingUser = mockUsers.find((u) => u.email === userData.email)
    if (existingUser) {
      setIsLoading(false)
      return false
    }

    // Create new user
    const newUser = {
      id: Date.now().toString(),
      email: userData.email,
      firstName: userData.firstName,
      lastName: userData.lastName,
      company: userData.company || "",
      role: "User",
    }

    // Add to mock users (in real app, this would be an API call)
    mockUsers.push({
      ...newUser,
      password: userData.password,
    })

    setUser(newUser)
    localStorage.setItem("fincrm_user", JSON.stringify(newUser))
    setIsLoading(false)
    return true
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("fincrm_user")
  }

  const value = {
    user,
    login,
    register,
    logout,
    isLoading,
    isAuthenticated: !!user,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
